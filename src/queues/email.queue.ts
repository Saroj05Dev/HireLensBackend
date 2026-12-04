import { Queue } from "bullmq";
import { getBullmqConnection } from "../config/bullmq.redis.js";
import type {
  EmailJobData,
  EmailJobName,
} from "./email.types.js";

export const EMAIL_QUEUE_NAME = "email";

let _emailQueue: Queue<EmailJobData, unknown, EmailJobName> | null = null;

export function getEmailQueue(): Queue<EmailJobData, unknown, EmailJobName> {
  if (!_emailQueue) {
    _emailQueue = new Queue<EmailJobData, unknown, EmailJobName>(
      EMAIL_QUEUE_NAME,
      {
        connection: getBullmqConnection(),
        defaultJobOptions: {
          attempts: 3,
          backoff: {
            type: "exponential",
            delay: 5000,
          },
          removeOnComplete: {
            age: 24 * 60 * 60,
            count: 1000,
          },
          removeOnFail: {
            age: 7 * 24 * 60 * 60,
          },
        },
      }
    );

    _emailQueue.on("error", (error) => {
      console.error("[Email Queue] Error:", error);
    });
  }
  return _emailQueue;
}

// Lazy proxy — existing `emailQueue.add(...)` calls keep working unchanged
export const emailQueue = new Proxy({} as Queue<EmailJobData, unknown, EmailJobName>, {
  get(_target, prop) {
    return (getEmailQueue() as any)[prop];
  },
});
