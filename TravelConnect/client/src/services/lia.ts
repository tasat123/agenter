import { LiaItinerary, LiaChatContext } from "@shared/schema";

export interface LiaChatResponse {
  reply: string;
  itinerary?: LiaItinerary;
}

export interface ItineraryUpdateRequest {
  action: "add" | "remove" | "reorder";
  payload: any;
  itinerary: LiaItinerary;
}

export interface RealtimeTokenResponse {
  token: string;
  expiresIn: number;
  endpoint: string;
  model: string;
}

class LiaService {
  async chat(message: string, context?: LiaChatContext): Promise<LiaChatResponse> {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message, context }),
    });

    if (!response.ok) {
      throw new Error(`Chat request failed: ${response.statusText}`);
    }

    return response.json();
  }

  async updateItinerary(request: ItineraryUpdateRequest): Promise<{ itinerary: LiaItinerary }> {
    const response = await fetch("/api/itinerary/update", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error(`Itinerary update failed: ${response.statusText}`);
    }

    return response.json();
  }

  async getRealtimeToken(): Promise<RealtimeTokenResponse> {
    const response = await fetch("/api/realtime/token");

    if (!response.ok) {
      throw new Error(`Realtime token request failed: ${response.statusText}`);
    }

    return response.json();
  }

  // Helper method to start a conversation with Lía
  async startConversation(context?: LiaChatContext): Promise<LiaChatResponse> {
    return this.chat("SEED", context);
  }
}

export const liaService = new LiaService();