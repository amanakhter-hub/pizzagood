import { Queue } from "bullmq";
import IORedis from "ioredis";

const connection = new IORedis(process.env.REDIS_URL || "redis://localhost:6379", {
  maxRetriesPerRequest: null,
});

export const provisionQueue = new Queue("agent-provision", { connection });

export type ProvisionJobData = {
  userId: string;
  action: "provision" | "teardown" | "restart";
};

export async function enqueueProvisionJob(data: ProvisionJobData) {
  await provisionQueue.add(`${data.action}-${data.userId}`, data, {
    attempts: 3,
    backoff: { type: "exponential", delay: 5000 },
    removeOnComplete: 100,
    removeOnFail: 50,
  });
}

export { connection as redisConnection };
