import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { insertItinerarySchema, insertStopSchema, insertChatMessageSchema } from "@shared/schema";
import { z } from "zod";
import { handleChatRequest } from "./api/chat";
import { handleItineraryUpdate } from "./api/itinerary";
import { handleRealtimeToken } from "./api/realtime";

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // Places endpoints
  app.get("/api/places/search", async (req, res) => {
    const { q, city } = req.query;
    if (!q || typeof q !== 'string') {
      return res.status(400).json({ message: "Query parameter 'q' is required" });
    }
    
    try {
      const places = await storage.searchPlaces(q, city as string);
      res.json(places);
    } catch (error) {
      res.status(500).json({ message: "Failed to search places" });
    }
  });

  app.get("/api/places/city/:city", async (req, res) => {
    const { city } = req.params;
    try {
      const places = await storage.getPlacesByCity(city);
      res.json(places);
    } catch (error) {
      res.status(500).json({ message: "Failed to get places" });
    }
  });

  app.get("/api/places/:id", async (req, res) => {
    const { id } = req.params;
    try {
      const place = await storage.getPlace(id);
      if (!place) {
        return res.status(404).json({ message: "Place not found" });
      }
      res.json(place);
    } catch (error) {
      res.status(500).json({ message: "Failed to get place" });
    }
  });

  // Itinerary endpoints
  app.post("/api/itinerary/generate", async (req, res) => {
    try {
      const data = req.body;
      const { city, days, interests, budget, pace } = data;
      
      // Get places for the city
      const places = await storage.getPlacesByCity(city);
      if (places.length === 0) {
        return res.status(404).json({ message: "No places found for this city" });
      }
      
      // Filter places based on interests
      let filteredPlaces = places;
      if (interests && interests.length > 0) {
        // Simple filtering based on keywords in description
        const interestKeywords: Record<string, string[]> = {
          'art': ['art', 'museum', 'gallery', 'culture'],
          'food': ['food', 'restaurant', 'tapas', 'cuisine'],
          'nature': ['park', 'garden', 'nature', 'outdoor'],
          'history': ['history', 'historic', 'medieval', 'cathedral'],
          'nightlife': ['bar', 'club', 'nightlife', 'entertainment'],
          'shopping': ['shop', 'market', 'boutique', 'mall']
        };
        
        filteredPlaces = places.filter(place => {
          return interests.some((interest: string) => {
            const keywords = interestKeywords[interest.toLowerCase()] || [interest.toLowerCase()];
            return keywords.some(keyword => 
              place.title.toLowerCase().includes(keyword) || 
              place.description.toLowerCase().includes(keyword) ||
              place.category.toLowerCase().includes(keyword)
            );
          });
        });
      }
      
      // Select places based on pace
      const maxPlacesPerDay = pace === 'relaxed' ? 3 : pace === 'balanced' ? 4 : 6;
      const totalPlaces = Math.min(filteredPlaces.length, maxPlacesPerDay * days);
      const selectedPlaces = filteredPlaces.slice(0, totalPlaces);
      
      // Create itinerary
      const itinerary = await storage.createItinerary({
        userId: 'demo-user', // In real app, get from session
        city,
        title: `${city} ${days}-Day Adventure`,
        days,
        budget,
        pace
      });
      
      // Create stops
      const placesPerDay = Math.ceil(selectedPlaces.length / days);
      for (let day = 1; day <= days; day++) {
        const dayPlaces = selectedPlaces.slice((day - 1) * placesPerDay, day * placesPerDay);
        
        for (let order = 0; order < dayPlaces.length; order++) {
          const place = dayPlaces[order];
          await storage.createStop({
            itineraryId: itinerary.id,
            placeId: place.id,
            day,
            order: order + 1,
            durationMins: 120, // Default 2 hours
            time: `${9 + order * 3}:00 AM` // Stagger times
          });
        }
      }
      
      // Return full itinerary with stops
      const fullItinerary = await storage.getItinerary(itinerary.id);
      res.json(fullItinerary);
    } catch (error) {
      console.error('Generate itinerary error:', error);
      res.status(500).json({ message: "Failed to generate itinerary" });
    }
  });

  app.get("/api/itinerary/:id", async (req, res) => {
    const { id } = req.params;
    try {
      const itinerary = await storage.getItinerary(id);
      if (!itinerary) {
        return res.status(404).json({ message: "Itinerary not found" });
      }
      res.json(itinerary);
    } catch (error) {
      res.status(500).json({ message: "Failed to get itinerary" });
    }
  });

  // Stop management
  app.post("/api/stops/:itineraryId/reorder", async (req, res) => {
    const { itineraryId } = req.params;
    const { day, stopIds } = req.body;
    
    if (!Array.isArray(stopIds)) {
      return res.status(400).json({ message: "stopIds must be an array" });
    }
    
    try {
      const success = await storage.reorderStops(itineraryId, day, stopIds);
      if (!success) {
        return res.status(404).json({ message: "Failed to reorder stops" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to reorder stops" });
    }
  });

  // Chat endpoints
  app.get("/api/chat/messages", async (req, res) => {
    const userId = 'demo-user'; // In real app, get from session
    try {
      const messages = await storage.getUserChatMessages(userId);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ message: "Failed to get messages" });
    }
  });

  app.post("/api/chat/message", async (req, res) => {
    try {
      const { content, isUser } = req.body;
      if (!content || typeof isUser !== 'boolean') {
        return res.status(400).json({ message: "Content and isUser are required" });
      }
      
      const message = await storage.createChatMessage({
        userId: 'demo-user', // In real app, get from session
        content,
        isUser
      });
      
      res.json(message);
      
      // If user message, generate AI response
      if (isUser) {
        setTimeout(async () => {
          const aiResponse = generateAIResponse(content);
          await storage.createChatMessage({
            userId: 'demo-user',
            content: aiResponse,
            isUser: false
          });
        }, 1000);
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to create message" });
    }
  });

  // ElevenLabs WebSocket proxy
  app.post("/api/convai/signed-url", async (req, res) => {
    const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY;
    const ELEVENLABS_AGENT_ID = process.env.ELEVENLABS_AGENT_ID || 'agent_4401k2f8e8xyfja8t7ezweevx5dq';
    
    if (!ELEVENLABS_API_KEY) {
      return res.status(500).json({ 
        message: "ElevenLabs API key not configured",
        fallbackUrl: `https://elevenlabs.io/app/talk-to?agent_id=${ELEVENLABS_AGENT_ID}`
      });
    }
    
    try {
      // In a real implementation, you would make a request to ElevenLabs to get the signed URL
      // For now, return a mock response
      res.json({
        signedUrl: "wss://api.elevenlabs.io/v1/convai/conversation",
        message: "WebSocket connection URL ready"
      });
    } catch (error) {
      res.status(500).json({ 
        message: "Failed to get signed URL",
        fallbackUrl: `https://elevenlabs.io/app/talk-to?agent_id=${ELEVENLABS_AGENT_ID}`
      });
    }
  });

  // WebSocket server for voice chat
  const wss = new WebSocketServer({ 
    server: httpServer, 
    path: '/ws' 
  });

  wss.on('connection', (ws: WebSocket) => {
    console.log('Voice WebSocket connection established');

    ws.on('message', (data) => {
      try {
        const message = JSON.parse(data.toString());
        
        switch (message.type) {
          case 'voice_start':
            ws.send(JSON.stringify({ type: 'voice_started', status: 'listening' }));
            break;
          case 'voice_data':
            // In real implementation, forward to ElevenLabs
            // For demo, just acknowledge
            ws.send(JSON.stringify({ type: 'voice_processing' }));
            break;
          case 'voice_end':
            ws.send(JSON.stringify({ type: 'voice_ended' }));
            break;
          default:
            ws.send(JSON.stringify({ type: 'error', message: 'Unknown message type' }));
        }
      } catch (error) {
        ws.send(JSON.stringify({ type: 'error', message: 'Invalid message format' }));
      }
    });

    ws.on('close', () => {
      console.log('Voice WebSocket connection closed');
    });

    ws.on('error', (error) => {
      console.error('Voice WebSocket error:', error);
    });
  });

  // Lía AI Tour Guide API routes
  app.post("/api/chat", handleChatRequest);
  app.post("/api/itinerary/update", handleItineraryUpdate);
  app.get("/api/realtime/token", handleRealtimeToken);

  return httpServer;
}

// Simple AI response generator
function generateAIResponse(userMessage: string): string {
  const lowerMessage = userMessage.toLowerCase();
  
  if (lowerMessage.includes('park güell') || lowerMessage.includes('park guell')) {
    return "Park Güell is amazing! It's one of Gaudí's masterpieces with incredible mosaic work and city views. I've highlighted it on your map 📍. Best visited early morning to avoid crowds. Want me to add it to your itinerary?";
  }
  
  if (lowerMessage.includes('sagrada familia')) {
    return "The Sagrada Familia is Barcelona's crown jewel! This breathtaking basilica has been under construction for over 140 years. The facade details are mind-blowing. I recommend booking tickets in advance - it's very popular!";
  }
  
  if (lowerMessage.includes('food') || lowerMessage.includes('tapas')) {
    return "For authentic tapas, I recommend Cal Pep in the Born district - it's a local favorite with amazing jamón and seafood tapas. Also try Bar del Pla for creative small plates. Want me to add some food spots to your tour?";
  }
  
  if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
    return "Hi! I'm your personal Barcelona guide. I can help you plan your itinerary, answer questions about places, or even chat by voice. What would you like to know?";
  }
  
  if (lowerMessage.includes('thanks') || lowerMessage.includes('thank you')) {
    return "You're welcome! I'm here to make your Barcelona experience unforgettable. Feel free to ask me anything else!";
  }
  
  // Default responses
  const defaultResponses = [
    "That's a great question! Barcelona has so much to offer. Can you be more specific about what you're looking for?",
    "I'd be happy to help you with that! Barcelona is full of amazing experiences. What interests you most?",
    "Interesting! Let me help you explore Barcelona better. What would you like to know more about?",
    "Barcelona is such a wonderful city! I can provide recommendations for attractions, food, or activities. What would you prefer?"
  ];
  
  return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
}
