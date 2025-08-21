import { type User, type InsertUser, type Place, type InsertPlace, type Itinerary, type InsertItinerary, type Stop, type InsertStop, type ChatMessage, type InsertChatMessage, type StopWithPlace, type ItineraryWithStops } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  
  // Place methods
  getPlace(id: string): Promise<Place | undefined>;
  getPlacesByCity(city: string): Promise<Place[]>;
  createPlace(place: InsertPlace): Promise<Place>;
  searchPlaces(query: string, city?: string): Promise<Place[]>;
  
  // Itinerary methods
  getItinerary(id: string): Promise<ItineraryWithStops | undefined>;
  getUserItineraries(userId: string): Promise<Itinerary[]>;
  createItinerary(itinerary: InsertItinerary): Promise<Itinerary>;
  updateItinerary(id: string, updates: Partial<Itinerary>): Promise<Itinerary | undefined>;
  deleteItinerary(id: string): Promise<boolean>;
  
  // Stop methods
  getItineraryStops(itineraryId: string): Promise<StopWithPlace[]>;
  createStop(stop: InsertStop): Promise<Stop>;
  updateStop(id: string, updates: Partial<Stop>): Promise<Stop | undefined>;
  deleteStop(id: string): Promise<boolean>;
  reorderStops(itineraryId: string, day: number, stopIds: string[]): Promise<boolean>;
  
  // Chat methods
  getUserChatMessages(userId: string, limit?: number): Promise<ChatMessage[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private places: Map<string, Place>;
  private itineraries: Map<string, Itinerary>;
  private stops: Map<string, Stop>;
  private chatMessages: Map<string, ChatMessage>;

  constructor() {
    this.users = new Map();
    this.places = new Map();
    this.itineraries = new Map();
    this.stops = new Map();
    this.chatMessages = new Map();
    
    // Initialize with mock data
    this.initializeMockData();
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      name: insertUser.name || null,
      location: insertUser.location || null,
      preferences: insertUser.preferences || null,
      settings: insertUser.settings || null,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  // Place methods
  async getPlace(id: string): Promise<Place | undefined> {
    return this.places.get(id);
  }

  async getPlacesByCity(city: string): Promise<Place[]> {
    return Array.from(this.places.values()).filter(place => 
      place.city.toLowerCase() === city.toLowerCase()
    );
  }

  async createPlace(insertPlace: InsertPlace): Promise<Place> {
    const id = randomUUID();
    const place: Place = { 
      ...insertPlace, 
      id,
      rating: insertPlace.rating || null,
      price: insertPlace.price || null,
      duration: insertPlace.duration || null,
      imageUrl: insertPlace.imageUrl || null,
      openingHours: insertPlace.openingHours || null,
      tips: insertPlace.tips || null
    };
    this.places.set(id, place);
    return place;
  }

  async searchPlaces(query: string, city?: string): Promise<Place[]> {
    const places = Array.from(this.places.values());
    return places.filter(place => {
      const matchesQuery = place.title.toLowerCase().includes(query.toLowerCase()) ||
                          place.description.toLowerCase().includes(query.toLowerCase());
      const matchesCity = !city || place.city.toLowerCase() === city.toLowerCase();
      return matchesQuery && matchesCity;
    });
  }

  // Itinerary methods
  async getItinerary(id: string): Promise<ItineraryWithStops | undefined> {
    const itinerary = this.itineraries.get(id);
    if (!itinerary) return undefined;
    
    const stops = await this.getItineraryStops(id);
    return { ...itinerary, stops };
  }

  async getUserItineraries(userId: string): Promise<Itinerary[]> {
    return Array.from(this.itineraries.values()).filter(itinerary => 
      itinerary.userId === userId
    );
  }

  async createItinerary(insertItinerary: InsertItinerary): Promise<Itinerary> {
    const id = randomUUID();
    const itinerary: Itinerary = { 
      ...insertItinerary, 
      id,
      userId: insertItinerary.userId || null,
      createdAt: new Date(),
    };
    this.itineraries.set(id, itinerary);
    return itinerary;
  }

  async updateItinerary(id: string, updates: Partial<Itinerary>): Promise<Itinerary | undefined> {
    const itinerary = this.itineraries.get(id);
    if (!itinerary) return undefined;
    
    const updatedItinerary = { ...itinerary, ...updates };
    this.itineraries.set(id, updatedItinerary);
    return updatedItinerary;
  }

  async deleteItinerary(id: string): Promise<boolean> {
    return this.itineraries.delete(id);
  }

  // Stop methods
  async getItineraryStops(itineraryId: string): Promise<StopWithPlace[]> {
    const stops = Array.from(this.stops.values())
      .filter(stop => stop.itineraryId === itineraryId)
      .sort((a, b) => a.day - b.day || a.order - b.order);
    
    const stopsWithPlaces: StopWithPlace[] = [];
    for (const stop of stops) {
      const place = await this.getPlace(stop.placeId!);
      if (place) {
        stopsWithPlaces.push({ ...stop, place });
      }
    }
    
    return stopsWithPlaces;
  }

  async createStop(insertStop: InsertStop): Promise<Stop> {
    const id = randomUUID();
    const stop: Stop = { 
      ...insertStop, 
      id,
      time: insertStop.time || null,
      itineraryId: insertStop.itineraryId || null,
      placeId: insertStop.placeId || null
    };
    this.stops.set(id, stop);
    return stop;
  }

  async updateStop(id: string, updates: Partial<Stop>): Promise<Stop | undefined> {
    const stop = this.stops.get(id);
    if (!stop) return undefined;
    
    const updatedStop = { ...stop, ...updates };
    this.stops.set(id, updatedStop);
    return updatedStop;
  }

  async deleteStop(id: string): Promise<boolean> {
    return this.stops.delete(id);
  }

  async reorderStops(itineraryId: string, day: number, stopIds: string[]): Promise<boolean> {
    const stops = Array.from(this.stops.values())
      .filter(stop => stop.itineraryId === itineraryId && stop.day === day);
    
    stopIds.forEach((stopId, index) => {
      const stop = stops.find(s => s.id === stopId);
      if (stop) {
        stop.order = index + 1;
        this.stops.set(stop.id, stop);
      }
    });
    
    return true;
  }

  // Chat methods
  async getUserChatMessages(userId: string, limit: number = 50): Promise<ChatMessage[]> {
    return Array.from(this.chatMessages.values())
      .filter(message => message.userId === userId)
      .sort((a, b) => b.timestamp!.getTime() - a.timestamp!.getTime())
      .slice(0, limit)
      .reverse();
  }

  async createChatMessage(insertMessage: InsertChatMessage): Promise<ChatMessage> {
    const id = randomUUID();
    const message: ChatMessage = { 
      ...insertMessage, 
      id,
      userId: insertMessage.userId || null,
      timestamp: new Date(),
    };
    this.chatMessages.set(id, message);
    return message;
  }

  private initializeMockData() {
    // Barcelona places
    const barcelonaPlaces: InsertPlace[] = [
      {
        title: "Park Güell",
        description: "Gaudí's colorful mosaic wonderland with stunning city views",
        city: "Barcelona",
        lat: 41.4145,
        lng: 2.1527,
        category: "attraction",
        rating: 4.6,
        price: "€10",
        duration: "2 hours",
        imageUrl: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        openingHours: {
          "Monday": "8:00 AM - 8:00 PM",
          "Tuesday": "8:00 AM - 8:00 PM",
          "Wednesday": "8:00 AM - 8:00 PM",
          "Thursday": "8:00 AM - 8:00 PM",
          "Friday": "8:00 AM - 8:00 PM",
          "Saturday": "8:00 AM - 8:00 PM",
          "Sunday": "8:00 AM - 8:00 PM"
        },
        tips: [
          "Buy tickets online to skip the queue. The park gets very crowded after 10 AM.",
          "Wear comfortable shoes - there's a lot of walking on uneven surfaces.",
          "The free areas are just as beautiful as the paid monumental zone!"
        ]
      },
      {
        title: "Sagrada Familia",
        description: "Barcelona's iconic unfinished cathedral masterpiece",
        city: "Barcelona",
        lat: 41.4036,
        lng: 2.1744,
        category: "attraction",
        rating: 4.7,
        price: "€26",
        duration: "1.5 hours",
        imageUrl: "https://images.unsplash.com/photo-1555993539-1732b0258235?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        openingHours: {
          "Monday": "9:00 AM - 8:00 PM",
          "Tuesday": "9:00 AM - 8:00 PM",
          "Wednesday": "9:00 AM - 8:00 PM",
          "Thursday": "9:00 AM - 8:00 PM",
          "Friday": "9:00 AM - 8:00 PM",
          "Saturday": "9:00 AM - 8:00 PM",
          "Sunday": "10:30 AM - 8:00 PM"
        },
        tips: [
          "Book audio guide for better understanding of Gaudí's vision.",
          "Visit during golden hour for amazing facade lighting.",
          "Don't miss the museum in the basement."
        ]
      },
      {
        title: "Gothic Quarter",
        description: "Medieval streets with hidden squares and rich history",
        city: "Barcelona",
        lat: 41.3828,
        lng: 2.1774,
        category: "neighborhood",
        rating: 4.5,
        price: "Free",
        duration: "2.5 hours",
        imageUrl: "https://images.unsplash.com/photo-1560707303-4e980ce876ad?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        openingHours: {
          "Monday": "24/7",
          "Tuesday": "24/7",
          "Wednesday": "24/7",
          "Thursday": "24/7",
          "Friday": "24/7",
          "Saturday": "24/7",
          "Sunday": "24/7"
        },
        tips: [
          "Get lost in the narrow streets - that's part of the charm!",
          "Visit Plaça del Rei for medieval architecture.",
          "Stop by local cafes for authentic Catalan experience."
        ]
      }
    ];

    // Paris places
    const parisPlaces: InsertPlace[] = [
      {
        title: "Eiffel Tower",
        description: "Iconic iron lattice tower and symbol of Paris",
        city: "Paris",
        lat: 48.8584,
        lng: 2.2945,
        category: "attraction",
        rating: 4.6,
        price: "€29.40",
        duration: "2 hours",
        imageUrl: "https://images.unsplash.com/photo-1543349689-9a4d426bee8e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        openingHours: {
          "Monday": "9:30 AM - 11:45 PM",
          "Tuesday": "9:30 AM - 11:45 PM",
          "Wednesday": "9:30 AM - 11:45 PM",
          "Thursday": "9:30 AM - 11:45 PM",
          "Friday": "9:30 AM - 11:45 PM",
          "Saturday": "9:30 AM - 11:45 PM",
          "Sunday": "9:30 AM - 11:45 PM"
        },
        tips: [
          "Book tickets in advance to avoid long queues.",
          "Visit at sunset for spectacular views.",
          "Take stairs to save money and avoid elevator queues."
        ]
      },
      {
        title: "Louvre Museum",
        description: "World's largest art museum with the Mona Lisa",
        city: "Paris",
        lat: 48.8606,
        lng: 2.3376,
        category: "museum",
        rating: 4.7,
        price: "€17",
        duration: "3 hours",
        imageUrl: "https://images.unsplash.com/photo-1566139975799-a2157535b3d3?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        openingHours: {
          "Monday": "Closed",
          "Tuesday": "9:00 AM - 6:00 PM",
          "Wednesday": "9:00 AM - 9:45 PM",
          "Thursday": "9:00 AM - 6:00 PM",
          "Friday": "9:00 AM - 9:45 PM",
          "Saturday": "9:00 AM - 6:00 PM",
          "Sunday": "9:00 AM - 6:00 PM"
        },
        tips: [
          "Pre-purchase tickets online to skip ticket lines.",
          "Visit on Wednesday or Friday evenings for fewer crowds.",
          "Focus on specific wings - it's impossible to see everything in one visit."
        ]
      }
    ];

    // Add places to storage
    [...barcelonaPlaces, ...parisPlaces].forEach(place => {
      const id = randomUUID();
      const placeData: Place = { 
        ...place, 
        id,
        rating: place.rating || null,
        price: place.price || null,
        duration: place.duration || null,
        imageUrl: place.imageUrl || null,
        openingHours: place.openingHours || null,
        tips: place.tips || null
      };
      this.places.set(id, placeData);
    });
  }
}

export const storage = new MemStorage();
