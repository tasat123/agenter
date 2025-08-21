import { sql } from "drizzle-orm";
import { pgTable, text, varchar, real, integer, boolean, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name"),
  location: text("location"),
  preferences: json("preferences").$type<UserPreferences>(),
  settings: json("settings").$type<UserSettings>(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const places = pgTable("places", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  city: text("city").notNull(),
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
  category: text("category").notNull(),
  rating: real("rating"),
  price: text("price"),
  duration: text("duration"),
  imageUrl: text("image_url"),
  openingHours: json("opening_hours").$type<Record<string, string>>(),
  tips: json("tips").$type<string[]>(),
});

export const itineraries = pgTable("itineraries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  city: text("city").notNull(),
  title: text("title").notNull(),
  days: integer("days").notNull(),
  budget: text("budget").notNull(),
  pace: text("pace").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const stops = pgTable("stops", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  itineraryId: varchar("itinerary_id").references(() => itineraries.id),
  placeId: varchar("place_id").references(() => places.id),
  day: integer("day").notNull(),
  order: integer("order").notNull(),
  durationMins: integer("duration_mins").notNull(),
  time: text("time"),
});

export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  content: text("content").notNull(),
  isUser: boolean("is_user").notNull(),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const liaItineraries = pgTable("lia_itineraries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  city: text("city").notNull(),
  days: integer("days").notNull(),
  stops: json("stops").$type<LiaItineraryStop[]>().notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Type definitions
export type UserPreferences = {
  destination: string;
  interests: string[];
  budget: 'low' | 'medium' | 'high';
  pace: 'relaxed' | 'balanced' | 'intensive';
  walkingPreference?: 'love' | 'prefer_transport';
  language?: string;
  name?: string;
};

export type UserSettings = {
  language: string;
  voiceNarration: boolean;
  notifications: boolean;
};

export interface LiaItineraryStop {
  id: string;
  title: string;
  description: string;
  lat: number;
  lng: number;
  day: number;
  order: number;
  durationMins: number;
}

export interface LiaItinerary {
  city: string;
  days: number;
  stops: LiaItineraryStop[];
}

export interface LiaChatContext {
  city?: string;
  days?: number;
  budget?: "low" | "mid" | "high";
  pace?: "relaxed" | "balanced" | "intense";
  interests?: string[];
  language?: "ES" | "EN";
  name?: string;
}

// Zod schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertPlaceSchema = createInsertSchema(places).omit({
  id: true,
});

export const insertItinerarySchema = createInsertSchema(itineraries).omit({
  id: true,
  createdAt: true,
});

export const insertStopSchema = createInsertSchema(stops).omit({
  id: true,
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  timestamp: true,
});

// Inferred types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertPlace = z.infer<typeof insertPlaceSchema>;
export type Place = typeof places.$inferSelect;
export type InsertItinerary = z.infer<typeof insertItinerarySchema>;
export type Itinerary = typeof itineraries.$inferSelect;
export type InsertStop = z.infer<typeof insertStopSchema>;
export type Stop = typeof stops.$inferSelect;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;

// Composite types
export type StopWithPlace = Stop & { place: Place };
export type ItineraryWithStops = Itinerary & { stops: StopWithPlace[] };
