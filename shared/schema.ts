import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

// Agent Flow Data Schema
export const agentNodeSchema = z.object({
  id: z.string(),
  label: z.string(),
  type: z.enum(['group', 'agent']),
  level: z.number(),
  data: z.object({
    flow: z.string().optional(),
    phase: z.string().optional(),
    workflow: z.string().optional(),
    class: z.string().optional(),
    category: z.string().optional(),
    reasoning: z.string().optional(),
    description: z.string().optional(),
    role: z.string().optional(),
    underlying_data: z.string().optional(),
    impact: z.string().optional(),
  }),
});

export const agentGraphSchema = z.object({
  nodes: z.array(agentNodeSchema),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type AgentNode = z.infer<typeof agentNodeSchema>;
export type AgentGraph = z.infer<typeof agentGraphSchema>;
