import { prisma } from "@/lib/prisma";
import { decrypt, encrypt, generateApiKey } from "@/lib/encryption";
import { Client } from "ssh2";
import fs from "fs";

const HERMES_IMAGE = process.env.HERMES_DOCKER_IMAGE || "nousresearch/hermes-agent:latest";
const PLATFORM_URL = process.env.PLATFORM_URL || "http://localhost:3000";
const MOCK_PROVISIONING = process.env.MOCK_PROVISIONING === "true";

function getSshPrivateKey(): string {
  if (process.env.VPS_SSH_PRIVATE_KEY) {
    return Buffer.from(process.env.VPS_SSH_PRIVATE_KEY, "base64").toString("utf8");
  }
  const keyPath = process.env.VPS_SSH_PRIVATE_KEY_PATH;
  if (keyPath && fs.existsSync(keyPath)) {
    return fs.readFileSync(keyPath, "utf8");
  }
  throw new Error("VPS SSH private key not configured");
}

async function sshExec(
  host: { ipAddress: string; sshPort: number; sshUser: string },
  command: string
): Promise<string> {
  return new Promise((resolve, reject) => {
    const conn = new Client();
    let output = "";

    conn
      .on("ready", () => {
        conn.exec(command, (err, stream) => {
          if (err) {
            conn.end();
            return reject(err);
          }
          stream
            .on("close", () => {
              conn.end();
              resolve(output);
            })
            .on("data", (data: Buffer) => {
              output += data.toString();
            })
            .stderr.on("data", (data: Buffer) => {
              output += data.toString();
            });
        });
      })
      .on("error", reject)
      .connect({
        host: host.ipAddress,
        port: host.sshPort,
        username: host.sshUser,
        privateKey: getSshPrivateKey(),
      });
  });
}

async function pickVpsHost() {
  const hosts = await prisma.vpsHost.findMany({
    where: { isActive: true },
    orderBy: { currentLoad: "asc" },
  });
  const host = hosts.find((h) => h.currentLoad < h.capacity);
  if (!host) {
    throw new Error("No available VPS hosts with capacity");
  }
  return host;
}

async function allocatePort(hostId: string): Promise<number> {
  const host = await prisma.vpsHost.findUniqueOrThrow({ where: { id: hostId } });
  const usedPorts = await prisma.agentInstance.findMany({
    where: { vpsHostId: hostId, apiPort: { not: null } },
    select: { apiPort: true },
  });
  const used = new Set(usedPorts.map((p) => p.apiPort));

  for (let port = host.portRangeStart; port <= host.portRangeEnd; port++) {
    if (!used.has(port)) return port;
  }
  throw new Error("No available ports on VPS host");
}

export async function provisionAgent(userId: string) {
  const existing = await prisma.agentInstance.findUnique({ where: { userId } });
  if (existing?.status === "RUNNING") return existing;

  await prisma.agentInstance.upsert({
    where: { userId },
    create: { userId, status: "PROVISIONING" },
    update: { status: "PROVISIONING", errorMessage: null },
  });

  const apiKey = generateApiKey();
  const encryptedApiKey = encrypt(apiKey);

  if (MOCK_PROVISIONING) {
    const mockUrl = process.env.MOCK_AGENT_URL || "http://localhost:8642";
    const agent = await prisma.agentInstance.update({
      where: { userId },
      data: {
        status: "RUNNING",
        internalUrl: mockUrl,
        encryptedApiKey,
        containerName: `hermes-${userId}`,
        apiPort: 8642,
        provisionedAt: new Date(),
      },
    });
    return agent;
  }

  const host = await pickVpsHost();
  const port = await allocatePort(host.id);
  const containerName = `hermes-${userId}`;

  const userApiKey = await prisma.userApiKey.findFirst({ where: { userId } });
  const llmEnv = userApiKey
    ? `-e OPENAI_API_KEY=${decrypt(userApiKey.encryptedKey)} `
    : "";

  const dockerCmd = `docker run -d \
    --name ${containerName} \
    --restart unless-stopped \
    --memory 2g \
    --cpus 1 \
    -p ${port}:8642 \
    -v /data/hermes/${userId}:/opt/data \
    -e API_SERVER_ENABLED=true \
    -e API_SERVER_HOST=0.0.0.0 \
    -e API_SERVER_KEY=${apiKey} \
    -e API_SERVER_CORS_ORIGINS=${PLATFORM_URL} \
    ${llmEnv} \
    ${HERMES_IMAGE} gateway run`;

  try {
    await sshExec(host, `mkdir -p /data/hermes/${userId}`);
    await sshExec(host, dockerCmd);

    // Wait for health check
    let healthy = false;
    for (let i = 0; i < 30; i++) {
      try {
        const healthUrl = `http://${host.ipAddress}:${port}/health`;
        const res = await fetch(healthUrl, { signal: AbortSignal.timeout(3000) });
        if (res.ok) {
          healthy = true;
          break;
        }
      } catch {
        // retry
      }
      await new Promise((r) => setTimeout(r, 2000));
    }

    if (!healthy) {
      throw new Error("Agent failed health check after provisioning");
    }

    const internalUrl = `http://${host.ipAddress}:${port}`;

    const agent = await prisma.agentInstance.update({
      where: { userId },
      data: {
        vpsHostId: host.id,
        containerName,
        apiPort: port,
        internalUrl,
        encryptedApiKey,
        status: "RUNNING",
        provisionedAt: new Date(),
      },
    });

    await prisma.vpsHost.update({
      where: { id: host.id },
      data: { currentLoad: { increment: 1 } },
    });

    return agent;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown provisioning error";
    await prisma.agentInstance.update({
      where: { userId },
      data: { status: "FAILED", errorMessage: message },
    });
    throw error;
  }
}

export async function teardownAgent(userId: string) {
  const agent = await prisma.agentInstance.findUnique({
    where: { userId },
    include: { vpsHost: true },
  });

  if (!agent) return;

  if (!MOCK_PROVISIONING && agent.containerName && agent.vpsHost) {
    try {
      await sshExec(
        agent.vpsHost,
        `docker stop ${agent.containerName} && docker rm ${agent.containerName}`
      );
      await prisma.vpsHost.update({
        where: { id: agent.vpsHostId! },
        data: { currentLoad: { decrement: 1 } },
      });
    } catch (error) {
      console.error("Teardown error:", error);
    }
  }

  await prisma.agentInstance.update({
    where: { userId },
    data: {
      status: "STOPPED",
      containerName: null,
      apiPort: null,
      internalUrl: null,
    },
  });
}
