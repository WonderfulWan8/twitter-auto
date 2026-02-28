import express from "express";
import cors from "cors";
import { ZodError } from "zod";
import { createDb } from "./core/db.js";
import { env } from "./core/env.js";
import { createRoutes } from "./api/routes.js";
import { startScheduler } from "./services/scheduler.service.js";

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

const db = await createDb();
await db.read();

app.use("/api", createRoutes(db));

app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (error instanceof ZodError) {
    res.status(400).json({ error: "Invalid request", details: error.flatten() });
    return;
  }

  const message = error instanceof Error ? error.message : "Internal error";
  res.status(500).json({ error: message });
});

startScheduler(db);

app.listen(env.PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Backend running on :${env.PORT}`);
});
