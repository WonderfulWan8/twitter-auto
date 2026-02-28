import { config } from "dotenv";
import { z } from "zod";

config();

const envSchema = z.object({
  PORT: z.coerce.number().default(8080),
  APP_BASE_URL: z.string().default("http://localhost:8080"),
  TIMEZONE: z.string().default("Asia/Shanghai"),
  DEFAULT_AI_MODEL: z.string().default("gemini-2.5-flash"),
  DATA_FILE: z.string().default("./data/db.json"),
  X_APP_KEY: z.string().min(1, "X_APP_KEY is required"),
  X_APP_SECRET: z.string().min(1, "X_APP_SECRET is required"),
  X_ACCESS_TOKEN: z.string().min(1, "X_ACCESS_TOKEN is required"),
  X_ACCESS_SECRET: z.string().min(1, "X_ACCESS_SECRET is required"),
  GOOGLE_API_KEY: z.string().min(1, "GOOGLE_API_KEY is required")
});

export const env = envSchema.parse(process.env);
