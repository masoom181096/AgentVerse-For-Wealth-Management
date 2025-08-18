import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import sampleData from "../attached_assets/sample-data.json";

export async function registerRoutes(app: Express): Promise<Server> {
  // Agent data endpoints
  app.get("/api/agents", async (req, res) => {
    try {
      // In a real application, this would fetch from a database
      // For now, return the sample data
      res.json(sampleData);
    } catch (error) {
      console.error("Error fetching agents:", error);
      res.status(500).json({ error: "Failed to fetch agent data" });
    }
  });

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  const httpServer = createServer(app);

  return httpServer;
}
