export const translations = {
  en: {
    // Onboarding
    welcome: "Welcome to Let's Travel",
    letsGetStarted: "Let's get started!",
    yourName: "Your name",
    namePlaceholder: "Enter your name",
    preferredLanguage: "Preferred Language",
    next: "Next",
    back: "Back",
    
    // Step 2 - Interests  
    whatInterestsYou: "What interests you?",
    selectInterests: "Select your interests",
    
    // Step 3 - Preferences
    travelPreferences: "Travel preferences", 
    budget: "Budget",
    pace: "Pace",
    walkingPreference: "Walking preference",
    
    // Finish screen
    allSet: "We're all set!",
    allSetMessage: "Your personalized tour is ready. Let's start exploring!",
    startTour: "Start your tour",
    
    // Navigation
    home: "Home",
    chat: "Chat", 
    map: "Map",
    calendar: "Calendar",
    user: "Profile"
  },
  es: {
    // Onboarding
    welcome: "Bienvenido a Let's Travel",
    letsGetStarted: "¡Comencemos!",
    yourName: "Tu nombre",
    namePlaceholder: "Ingresa tu nombre",
    preferredLanguage: "Idioma preferido",
    next: "Siguiente",
    back: "Atrás",
    
    // Step 2 - Interests
    whatInterestsYou: "¿Qué te interesa?",
    selectInterests: "Selecciona tus intereses",
    
    // Step 3 - Preferences
    travelPreferences: "Preferencias de viaje",
    budget: "Presupuesto", 
    pace: "Ritmo",
    walkingPreference: "Preferencia de caminata",
    
    // Finish screen
    allSet: "¡Ya estamos listos!",
    allSetMessage: "Tu tour personalizado está listo. ¡Empecemos a explorar!",
    startTour: "Comenzar tu tour",
    
    // Navigation
    home: "Inicio",
    chat: "Chat",
    map: "Mapa", 
    calendar: "Calendario",
    user: "Perfil"
  }
} as const;

export type Language = keyof typeof translations;
export type TranslationKey = keyof typeof translations.en;