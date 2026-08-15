import { Worker } from "bullmq";
import { redisConnection } from "@/lib/queue";
import { provisionAgent, teardownAgent } from "@/lib/provisioner";
import type { ProvisionJobData } from "@/lib/queue";

const worker = new Worker<ProvisionJobData>(
  "agent-provision",
  async (job) => {
    const { userId, action } = job.data;
    console.log(`Processing ${action} for user ${userId}`);

    switch (action) {
      case "provision":
        await provisionAgent(userId);
        break;
      case "teardown":
        await teardownAgent(userId);
        break;
      case "restart":
        await teardownAgent(userId);
        await provisionAgent(userId);
        break;
    }
  },
  { connection: redisConnection }
);

worker.on("completed", (job) => {
  console.log(`Job ${job.id} completed`);
});

worker.on("failed", (job, err) => {
  console.error(`Job ${job?.id} failed:`, err);
});

console.log("Provisioner worker started");
