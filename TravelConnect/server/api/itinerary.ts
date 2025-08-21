import { Request, Response } from "express";
import { LiaItinerary, LiaItineraryStop } from "../../shared/schema";

export async function handleItineraryUpdate(req: Request, res: Response) {
  try {
    const { action, payload, itinerary } = req.body;

    if (!action || !itinerary) {
      return res.status(400).json({ 
        error: "Action and itinerary are required" 
      });
    }

    let updatedItinerary: LiaItinerary = { ...itinerary };

    switch (action) {
      case "add":
        if (!payload || !payload.stop) {
          return res.status(400).json({ 
            error: "Stop data is required for add action" 
          });
        }
        
        const newStop: LiaItineraryStop = {
          id: `s${Date.now()}`,
          title: payload.stop.title,
          description: payload.stop.description,
          lat: payload.stop.lat,
          lng: payload.stop.lng,
          day: payload.stop.day || 1,
          order: updatedItinerary.stops.length + 1,
          durationMins: payload.stop.durationMins || 30
        };
        
        updatedItinerary.stops.push(newStop);
        break;

      case "remove":
        if (!payload || !payload.stopId) {
          return res.status(400).json({ 
            error: "Stop ID is required for remove action" 
          });
        }
        
        updatedItinerary.stops = updatedItinerary.stops.filter(
          stop => stop.id !== payload.stopId
        );
        
        // Reorder remaining stops
        updatedItinerary.stops.forEach((stop, index) => {
          stop.order = index + 1;
        });
        break;

      case "reorder":
        if (!payload || !Array.isArray(payload.stopIds)) {
          return res.status(400).json({ 
            error: "Stop IDs array is required for reorder action" 
          });
        }
        
        const reorderedStops: LiaItineraryStop[] = [];
        payload.stopIds.forEach((stopId: string, index: number) => {
          const stop = updatedItinerary.stops.find(s => s.id === stopId);
          if (stop) {
            reorderedStops.push({ ...stop, order: index + 1 });
          }
        });
        
        updatedItinerary.stops = reorderedStops;
        break;

      default:
        return res.status(400).json({ 
          error: "Invalid action. Must be 'add', 'remove', or 'reorder'" 
        });
    }

    res.json({ itinerary: updatedItinerary });
  } catch (error) {
    console.error("Itinerary update error:", error);
    res.status(500).json({ 
      error: "Internal server error" 
    });
  }
}