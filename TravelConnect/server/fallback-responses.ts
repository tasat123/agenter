import { LiaChatContext, LiaItinerary } from "@shared/schema";

// Helper function to extract city names from user messages
function extractCityFromMessage(message: string): string | null {
  const cities = [
    "madrid", "barcelona", "paris", "london", "rome", "berlin", "amsterdam", "vienna",
    "prague", "lisbon", "dublin", "copenhagen", "stockholm", "oslo", "helsinki",
    "warsaw", "budapest", "bucharest", "athens", "istanbul", "milan", "florence",
    "venice", "naples", "seville", "valencia", "bilbao", "porto", "zurich", "geneva"
  ];
  
  const messageLower = message.toLowerCase();
  return cities.find(city => messageLower.includes(city)) || null;
}

export function generateFallbackResponse(
  message: string, 
  context?: LiaChatContext
): { reply: string; itinerary?: LiaItinerary } {
  const isSpanish = context?.language === "ES";
  const userName = context?.name || "";
  const city = context?.city || extractCityFromMessage(message) || "";
  
  // Handle seed message
  if (message === "SEED") {
    if (userName && city) {
      // User has completed onboarding
      if (isSpanish) {
        return {
          reply: `¡Hola ${userName}! Soy Lía, tu guía turística personalizada para ${city}. Ya tengo tus preferencias guardadas. ¿Qué te gustaría explorar hoy? ¿Querés que arme un itinerario personalizado o tenés alguna pregunta específica sobre lugares para visitar?`
        };
      } else {
        return {
          reply: `Hello ${userName}! I'm Lía, your personalized travel guide for ${city}. I have your preferences saved. What would you like to explore today? Would you like me to create a personalized itinerary or do you have specific questions about places to visit?`
        };
      }
    } else {
      // User hasn't completed onboarding - direct them there
      if (isSpanish) {
        return {
          reply: `¡Hola! Soy Lía, tu guía turística personalizada. Para poder ayudarte mejor, necesito conocer un poco sobre tus preferencias de viaje. ¿Podrías completar tu perfil primero? Así podré crear recomendaciones perfectas para vos.`
        };
      } else {
        return {
          reply: `Hello! I'm Lía, your personalized travel guide. To help you better, I need to know about your travel preferences. Could you complete your profile first? That way I can create perfect recommendations for you.`
        };
      }
    }
  }

  const lowerMessage = message.toLowerCase();

  // Architecture and landmarks
  if (lowerMessage.includes('sagrada familia') || lowerMessage.includes('gaudí') || lowerMessage.includes('gaudi')) {
    if (isSpanish) {
      return {
        reply: `¡La Sagrada Familia es absolutamente impresionante! Es la obra maestra de Gaudí y lleva más de 140 años en construcción. Los detalles de las fachadas son increíbles. Te recomiendo reservar entradas con anticipación porque es muy popular. ¿Te gustaría que incluya más obras de Gaudí en tu itinerario?`,
        itinerary: generateSampleItinerary(city, isSpanish, "architecture")
      };
    } else {
      return {
        reply: `The Sagrada Familia is absolutely stunning! It's Gaudí's masterpiece and has been under construction for over 140 years. The facade details are mind-blowing. I recommend booking tickets in advance as it's very popular. Would you like me to include more Gaudí works in your itinerary?`,
        itinerary: generateSampleItinerary(city, false, "architecture")
      };
    }
  }

  // Park Güell
  if (lowerMessage.includes('park güell') || lowerMessage.includes('park guell') || lowerMessage.includes('parque güell')) {
    if (isSpanish) {
      return {
        reply: `¡Park Güell es mágico! Es uno de los parques más bonitos del mundo con increíbles mosaicos de colores y vistas panorámicas de Barcelona. Lo mejor es visitarlo temprano en la mañana para evitar las multitudes. Desde allí puedes ver toda la ciudad. ¿Te interesa que añada más parques y miradores?`
      };
    } else {
      return {
        reply: `Park Güell is magical! It's one of the most beautiful parks in the world with incredible colorful mosaics and panoramic views of Barcelona. Best visited early morning to avoid crowds. You can see the whole city from there. Would you like me to add more parks and viewpoints?`
      };
    }
  }

  // Food and dining
  if (lowerMessage.includes('food') || lowerMessage.includes('tapas') || lowerMessage.includes('restaurant') || lowerMessage.includes('comida') || lowerMessage.includes('restaurante')) {
    if (isSpanish) {
      return {
        reply: `¡La gastronomía barcelonesa es increíble! Para tapas auténticas te recomiendo Cal Pep en el Barrio Born - es un favorito local con jamón y tapas de mariscos espectaculares. También prueba Bar del Pla para platos creativos. ¿Quieres que incluya una ruta gastronómica en tu plan?`,
        itinerary: generateSampleItinerary(city, isSpanish, "food")
      };
    } else {
      return {
        reply: `Barcelona's cuisine is incredible! For authentic tapas, I recommend Cal Pep in Born district - it's a local favorite with amazing jamón and seafood tapas. Also try Bar del Pla for creative small plates. Want me to add a food tour to your plan?`,
        itinerary: generateSampleItinerary(city, false, "food")
      };
    }
  }

  // Museums and culture
  if (lowerMessage.includes('museum') || lowerMessage.includes('art') || lowerMessage.includes('picasso') || lowerMessage.includes('museo') || lowerMessage.includes('arte')) {
    if (isSpanish) {
      return {
        reply: `¡Barcelona tiene museos fantásticos! El Museo Picasso es imprescindible - tiene la colección más completa de sus primeras obras. También te recomiendo el MNAC para arte catalán y las vistas desde Montjuïc. ¿Te interesa una ruta cultural completa?`
      };
    } else {
      return {
        reply: `Barcelona has fantastic museums! The Picasso Museum is a must-see - it has the most complete collection of his early works. I also recommend MNAC for Catalan art and the views from Montjuïc. Interested in a complete cultural route?`
      };
    }
  }

  // Beaches and outdoor
  if (lowerMessage.includes('beach') || lowerMessage.includes('sea') || lowerMessage.includes('playa') || lowerMessage.includes('mar')) {
    if (isSpanish) {
      return {
        reply: `¡Las playas de Barcelona son perfectas para relajarse! Barceloneta es la más famosa y animada, pero si prefieres algo más tranquilo, te recomiendo Bogatell o Mar Bella. Todas están muy bien conectadas por metro. ¿Quieres que combine playa con otras actividades?`
      };
    } else {
      return {
        reply: `Barcelona's beaches are perfect for relaxing! Barceloneta is the most famous and lively, but if you prefer something quieter, I recommend Bogatell or Mar Bella. All are well connected by metro. Want me to combine beach time with other activities?`
      };
    }
  }

  // Gothic Quarter
  if (lowerMessage.includes('gothic') || lowerMessage.includes('old town') || lowerMessage.includes('gótico') || lowerMessage.includes('casco antiguo')) {
    if (isSpanish) {
      return {
        reply: `¡El Barrio Gótico es pura magia! Sus calles medievales te transportan en el tiempo. No te pierdas la Catedral, la Plaza del Rey y las murallas romanas. Es perfecto para perderse y descubrir rincones secretos. ¿Te gustaría un recorrido histórico completo?`
      };
    } else {
      return {
        reply: `The Gothic Quarter is pure magic! Its medieval streets transport you back in time. Don't miss the Cathedral, Plaza del Rey, and the Roman walls. It's perfect for getting lost and discovering hidden corners. Would you like a complete historical tour?`
      };
    }
  }

  // Default responses based on language
  if (isSpanish) {
    const spanishResponses = [
      `¡Excelente pregunta! Barcelona tiene muchísimo que ofrecer. ¿Podrías ser más específico sobre lo que te interesa? ¿Arte, historia, comida, vida nocturna?`,
      `Me encanta ayudarte a descubrir Barcelona. ¿Hay algún tipo de experiencia en particular que te llame la atención? ¿Prefieres lugares turísticos o experiencias más locales?`,
      `¡Barcelona es una ciudad increíble! Para darte las mejores recomendaciones, cuéntame un poco más sobre tus gustos. ¿Qué tipo de lugares disfrutas más?`,
      `¡Perfecto! Estoy aquí para hacer tu experiencia en Barcelona inolvidable. ¿Qué te gustaría explorar primero? ¿Arquitectura, gastronomía, cultura, o algo más?`
    ];
    return { reply: spanishResponses[Math.floor(Math.random() * spanishResponses.length)] };
  } else {
    const englishResponses = [
      `Great question! Barcelona has so much to offer. Could you be more specific about what interests you? Art, history, food, nightlife?`,
      `I'd love to help you discover Barcelona! Is there a particular type of experience that catches your attention? Do you prefer tourist spots or more local experiences?`,
      `Barcelona is such a wonderful city! To give you the best recommendations, tell me a bit more about your preferences. What kind of places do you enjoy most?`,
      `Perfect! I'm here to make your Barcelona experience unforgettable. What would you like to explore first? Architecture, cuisine, culture, or something else?`
    ];
    return { reply: englishResponses[Math.floor(Math.random() * englishResponses.length)] };
  }
}

function generateSampleItinerary(city: string, isSpanish: boolean, theme: string): LiaItinerary {
  const baseItinerary: LiaItinerary = {
    city,
    days: 2,
    stops: []
  };

  if (theme === "architecture") {
    baseItinerary.stops = [
      {
        id: "1",
        title: isSpanish ? "Sagrada Familia" : "Sagrada Familia",
        description: isSpanish ? "Obra maestra de Gaudí, basílica en construcción desde 1882" : "Gaudí's masterpiece, basilica under construction since 1882",
        lat: 41.4036,
        lng: 2.1744,
        day: 1,
        order: 1,
        durationMins: 120
      },
      {
        id: "2", 
        title: isSpanish ? "Park Güell" : "Park Güell",
        description: isSpanish ? "Parque modernista con mosaicos coloridos y vistas panorámicas" : "Modernist park with colorful mosaics and panoramic views",
        lat: 41.4145,
        lng: 2.1527,
        day: 1,
        order: 2,
        durationMins: 90
      },
      {
        id: "3",
        title: isSpanish ? "Casa Batlló" : "Casa Batlló", 
        description: isSpanish ? "Icónica casa modernista de Gaudí con fachada ondulante" : "Iconic modernist house by Gaudí with undulating facade",
        lat: 41.3916,
        lng: 2.1649,
        day: 2,
        order: 1,
        durationMins: 75
      }
    ];
  } else if (theme === "food") {
    baseItinerary.stops = [
      {
        id: "1",
        title: isSpanish ? "Cal Pep" : "Cal Pep",
        description: isSpanish ? "Bar de tapas tradicional famoso por jamón y mariscos" : "Traditional tapas bar famous for ham and seafood",
        lat: 41.3833,
        lng: 2.1833,
        day: 1,
        order: 1,
        durationMins: 60
      },
      {
        id: "2",
        title: isSpanish ? "Mercado de la Boquería" : "La Boquería Market",
        description: isSpanish ? "Mercado histórico con productos frescos y tapas" : "Historic market with fresh produce and tapas",
        lat: 41.3818,
        lng: 2.1713,
        day: 1,
        order: 2,
        durationMins: 45
      },
      {
        id: "3",
        title: isSpanish ? "Bar del Pla" : "Bar del Pla",
        description: isSpanish ? "Cocina creativa y platos innovadores" : "Creative cuisine and innovative dishes",
        lat: 41.3841,
        lng: 2.1771,
        day: 2,
        order: 1,
        durationMins: 90
      }
    ];
  }

  return baseItinerary;
}