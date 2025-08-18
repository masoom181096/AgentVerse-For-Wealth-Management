import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import agentsData from "../attached_assets/agents_graph_1755522437659.json";

export async function registerRoutes(app: Express): Promise<Server> {
  // Agent data endpoints
  app.get("/api/agents", async (req, res) => {
    try {
      // Return the attached agents graph data
      res.json(agentsData);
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
