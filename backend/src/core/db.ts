import { dirname } from "node:path";
import { mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { Low } from "lowdb";
import { JSONFile } from "lowdb/node";
import dayjs from "dayjs";
import { env } from "./env.js";
import type { AppDb } from "../types/index.js";

const defaultData: AppDb = {
  settings: {
    timezone: env.TIMEZONE,
    defaultPostStyle: "专业、简洁、偏实战",
    defaultLanguage: "zh-CN",
    targetAudience: "Web3 / AI / 独立开发者",
    avoidTopics: "政治争议、财务承诺、敏感攻击",
    enabled: true
  },
  schedules: [
    {
      id: "default-daily",
      name: "每日增长帖",
      dailyTime: "10:00",
      topic: "Web3 AI 产品与开发实践",
      promptHint: "带一个清晰观点和一个可执行建议",
      active: true,
      maxLength: 260,
      includeHashtags: true,
      createdAt: dayjs().toISOString(),
      updatedAt: dayjs().toISOString()
    }
  ],
  logs: []
};

export async function createDb() {
  const dir = dirname(env.DATA_FILE);
  await mkdir(dir, { recursive: true });

  const adapter = new JSONFile<AppDb>(env.DATA_FILE);
  const db = new Low<AppDb>(adapter, defaultData);

  if (existsSync(env.DATA_FILE)) {
    await db.read();
    db.data ||= defaultData;
  } else {
    db.data = defaultData;
    await db.write();
  }

  return db;
}
