import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import { generateSitemap } from "../sitemap";
import { getDb } from "../db";
import { seedIfEmpty } from "../seed";
import { SCHEMA_STATEMENTS, SCHEMA_ALTERS } from "./schemaSql";
import { sql } from "drizzle-orm";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

/** Create missing tables and seed first-run content. Never destructive. */
async function bootstrapDatabase() {
  try {
    const db = await getDb();
    if (!db) {
      console.warn("[DB] DATABASE_URL not set — skipping schema bootstrap");
      return;
    }
    for (const statement of [...SCHEMA_STATEMENTS, ...SCHEMA_ALTERS]) {
      await db.execute(sql.raw(statement));
    }
    console.log("[DB] Schema ready");
    await seedIfEmpty();
  } catch (error) {
    console.error("[DB] Bootstrap failed:", error instanceof Error ? error.message : error);
  }
}

async function startServer() {
  await bootstrapDatabase();
  const app = express();
  const server = createServer(app);
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  // Uploaded media served from the persistent disk
  app.use(
    "/uploads",
    express.static(process.env.MEDIA_DIR || "/var/data/uploads", {
      maxAge: "30d",
      immutable: true,
      fallthrough: true,
    })
  );

  // Health check for Railway/deployment platforms
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // SEO: Dynamic sitemap.xml
  app.get("/sitemap.xml", generateSitemap);
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch(console.error);
