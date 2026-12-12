import { boolean, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export type Role = "user" | "admin";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").$type<Role>().notNull().default("user"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  url: text("url").notNull(),
  visible: boolean("visible").notNull().default(true),
  iconData: text("icon_data"), // base64 image bytes, max 256 KB (see lib/icon.ts)
  iconType: text("icon_type"),
  createdAt: timestamp("created_at").defaultNow(),
});

export type User = typeof users.$inferSelect;
export type Project = typeof projects.$inferSelect;
