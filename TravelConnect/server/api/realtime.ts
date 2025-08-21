import { Request, Response } from "express";
import { generateRealtimeToken } from "../openai";

export async function handleRealtimeToken(req: Request, res: Response) {
  try {
    const token = generateRealtimeToken();
    
    res.json({
      token,
      expiresIn: 3600, // 1 hour
      endpoint: "wss://api.openai.com/v1/realtime",
      model: process.env.OPENAI_REALTIME_MODEL || "gpt-4o-realtime-preview"
    });
  } catch (error) {
    console.error("Realtime token error:", error);
    res.status(500).json({ 
      error: "Failed to generate realtime token" 
    });
  }
}