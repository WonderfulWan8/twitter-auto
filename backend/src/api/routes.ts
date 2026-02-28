import { Router } from "express";
import dayjs from "dayjs";
import { z } from "zod";
import type { Low } from "lowdb";
import type { AppDb } from "../types/index.js";
import { executeSchedule } from "../services/scheduler.service.js";

const scheduleSchema = z.object({
  name: z.string().min(1),
  dailyTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/),
  topic: z.string().min(1),
  promptHint: z.string().default(""),
  active: z.boolean().default(true),
  maxLength: z.number().int().min(50).max(280).default(260),
  includeHashtags: z.boolean().default(true)
});

const settingsSchema = z.object({
  timezone: z.string().min(1),
  defaultPostStyle: z.string().min(1),
  defaultLanguage: z.string().min(1),
  targetAudience: z.string().min(1),
  avoidTopics: z.string().min(1),
  enabled: z.boolean()
});

function id() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createRoutes(db: Low<AppDb>) {
  const router = Router();

  router.get("/health", (_req, res) => {
    res.json({ ok: true, now: dayjs().toISOString() });
  });

  router.get("/settings", (_req, res) => {
    res.json(db.data.settings);
  });

  router.put("/settings", async (req, res) => {
    const payload = settingsSchema.parse(req.body);
    db.data.settings = payload;
    await db.write();
    res.json(payload);
  });

  router.get("/schedules", (_req, res) => {
    res.json(db.data.schedules);
  });

  router.post("/schedules", async (req, res) => {
    const payload = scheduleSchema.parse(req.body);
    const now = dayjs().toISOString();
    const created = { id: id(), ...payload, createdAt: now, updatedAt: now };
    db.data.schedules.unshift(created);
    await db.write();
    res.status(201).json(created);
  });

  router.put("/schedules/:id", async (req, res) => {
    const payload = scheduleSchema.parse(req.body);
    const target = db.data.schedules.find((x) => x.id === req.params.id);

    if (!target) {
      res.status(404).json({ error: "Schedule not found" });
      return;
    }

    Object.assign(target, payload, { updatedAt: dayjs().toISOString() });
    await db.write();
    res.json(target);
  });

  router.delete("/schedules/:id", async (req, res) => {
    const before = db.data.schedules.length;
    db.data.schedules = db.data.schedules.filter((x) => x.id !== req.params.id);
    if (db.data.schedules.length === before) {
      res.status(404).json({ error: "Schedule not found" });
      return;
    }

    await db.write();
    res.status(204).send();
  });

  router.post("/schedules/:id/run-now", async (req, res) => {
    const schedule = db.data.schedules.find((x) => x.id === req.params.id);
    if (!schedule) {
      res.status(404).json({ error: "Schedule not found" });
      return;
    }

    const result = await executeSchedule(db, schedule, true);
    await db.read();
    res.json(result);
  });

  router.get("/logs", (req, res) => {
    const limit = Number(req.query.limit || 50);
    res.json(db.data.logs.slice(0, Math.max(1, Math.min(limit, 200))));
  });

  return router;
}
