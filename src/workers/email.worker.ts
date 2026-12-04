import { Worker } from "bullmq";
import { getBullmqConnection } from "../config/bullmq.redis.js";
import {
  sendInterviewScheduledEmail,
  sendInviteEmail,
  sendOTPEmail,
  sendStageChangeEmail,
} from "../services/email.service.js";
import { EMAIL_QUEUE_NAME } from "../queues/email.queue.js";
import type {
  EmailJobData,
  EmailJobName,
  InterviewScheduledEmailJobData,
  InviteEmailJobData,
  OtpEmailJobData,
  StageChangeEmailJobData,
} from "../queues/email.types.js";

const requireSuccessfulEmail = async (
  send: () => Promise<{ success: boolean; error?: string }>
) => {
  const result = await send();

  if (!result.success) {
    throw new Error(result.error || "Email delivery failed");
  }

  return result;
};

let _worker: Worker<EmailJobData, unknown, EmailJobName> | null = null;

export function startEmailWorker(): Worker<EmailJobData, unknown, EmailJobName> {
  if (_worker) return _worker;

  _worker = new Worker<EmailJobData, unknown, EmailJobName>(
    EMAIL_QUEUE_NAME,
    async (job) => {
      switch (job.name) {
        case "otp":
          return requireSuccessfulEmail(() =>
            sendOTPEmail(job.data as OtpEmailJobData)
          );
        case "invite":
          return requireSuccessfulEmail(() =>
            sendInviteEmail(job.data as InviteEmailJobData)
          );
        case "interview-scheduled":
          return requireSuccessfulEmail(() =>
            sendInterviewScheduledEmail(job.data as InterviewScheduledEmailJobData)
          );
        case "stage-change":
          return requireSuccessfulEmail(() =>
            sendStageChangeEmail(job.data as StageChangeEmailJobData)
          );
        default:
          throw new Error(`Unsupported email job: ${job.name}`);
      }
    },
    {
      connection: getBullmqConnection(),
      concurrency: 5,
    }
  );

  _worker.on("ready", () => {
    console.log("[Email Worker] Ready");
  });

  _worker.on("failed", (job, error) => {
    console.error(
      `[Email Worker] Failed ${job?.name ?? "unknown"} job ${job?.id ?? "unknown"}:`,
      error
    );
  });

  _worker.on("error", (error) => {
    console.error("[Email Worker] Error:", error);
  });

  const shutdown = async (signal: string): Promise<void> => {
    console.log(`[Email Worker] Received ${signal}, shutting down...`);
    await _worker!.close();
    await getBullmqConnection().quit();
    process.exit(0);
  };

  process.on("SIGTERM", () => { void shutdown("SIGTERM"); });
  process.on("SIGINT", () => { void shutdown("SIGINT"); });

  return _worker;
}

// When this file is run directly as a standalone worker process
// (via `npm run worker:email`), start the worker immediately.
// When imported by index.ts, startEmailWorker() is called explicitly.
const isMain = process.argv[1]?.endsWith("email.worker.js") ||
               process.argv[1]?.endsWith("email.worker.ts");
if (isMain) {
  startEmailWorker();
}
