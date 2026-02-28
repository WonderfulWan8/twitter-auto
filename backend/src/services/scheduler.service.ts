import cron from "node-cron";
import dayjs from "dayjs";
import type { Low } from "lowdb";
import { generateTweet } from "./ai.service.js";
import { publishTweet } from "./twitter.service.js";
import type { AppDb, Schedule } from "../types/index.js";
import { dateKey, timeKey } from "../core/time.js";
import { env } from "../core/env.js";

function id() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function sanitizeForCurrentXPlan(text: string, maxLength: number) {
  // Current package may reject posts containing @mentions.
  const sanitized = text.replace(/(^|\\s)@[A-Za-z0-9_]{1,15}/g, "$1").replace(/\\s{2,}/g, " ").trim();
  return sanitized.slice(0, maxLength);
}

async function appendLog(db: Low<AppDb>, data: AppDb["logs"][number]) {
  db.data.logs.unshift(data);
  db.data.logs = db.data.logs.slice(0, 500);
  await db.write();
}

export async function executeSchedule(db: Low<AppDb>, schedule: Schedule, force = false) {
  const tz = db.data.settings.timezone || env.TIMEZONE;
  const today = dateKey(tz);

  if (!force) {
    const existed = db.data.logs.find((x) => x.scheduleId === schedule.id && x.dateKey === today && x.status === "posted");
    if (existed) {
      return { skipped: true, reason: "already-posted-today" };
    }
  }

  try {
    const rawContent = await generateTweet(db.data.settings, schedule, env.DEFAULT_AI_MODEL);
    const content = sanitizeForCurrentXPlan(rawContent, schedule.maxLength);
    const tweetId = await publishTweet(content);

    await appendLog(db, {
      id: id(),
      scheduleId: schedule.id,
      dateKey: today,
      status: "posted",
      content,
      tweetId,
      createdAt: dayjs().toISOString()
    });

    return { skipped: false, tweetId, content };
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : String(error);
    await appendLog(db, {
      id: id(),
      scheduleId: schedule.id,
      dateKey: today,
      status: "failed",
      content: "",
      error: errMsg,
      createdAt: dayjs().toISOString()
    });

    return { skipped: false, error: errMsg };
  }
}

export function startScheduler(db: Low<AppDb>) {
  const task = cron.schedule("* * * * *", async () => {
    const settings = db.data.settings;
    if (!settings.enabled) {
      return;
    }

    const tz = settings.timezone || env.TIMEZONE;
    const now = timeKey(tz);
    const dueSchedules = db.data.schedules.filter((x) => x.active && x.dailyTime === now);

    for (const schedule of dueSchedules) {
      await executeSchedule(db, schedule);
    }
  });

  task.start();
  return task;
}
