import { Request, Response } from "express";
import { chatWithLia } from "../openai";
import { LiaChatContext } from "@shared/schema";

export async function handleChatRequest(req: Request, res: Response) {
  try {
    const { message, context } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({ 
        error: "Message is required and must be a string" 
      });
    }

    const response = await chatWithLia(message, context as LiaChatContext);

    res.json(response);
  } catch (error) {
    console.error("Chat API error:", error);
    res.status(500).json({ 
      error: "Internal server error",
      reply: "I'm having trouble connecting right now. Please try again in a moment."
    });
  }
}