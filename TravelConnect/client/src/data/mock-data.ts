export const DEMO_ITINERARY = {
  id: 'demo-barcelona',
  city: 'Barcelona',
  title: 'Barcelona 3-Day Adventure',
  days: 3,
  budget: 'medium',
  pace: 'balanced',
  stops: [
    {
      id: 'stop-1',
      title: 'Park Güell',
      description: "Gaudí's colorful mosaic wonderland with city views",
      lat: 41.4145,
      lng: 2.1527,
      day: 1,
      order: 1,
      durationMins: 120,
      time: '9:00 AM',
      place: {
        id: 'place-park-guell',
        title: 'Park Güell',
        description: "Park Güell is one of Antoni Gaudí's most colorful and whimsical creations. Originally conceived as a housing development for the wealthy, it was transformed into a public park after the project failed commercially. The park is famous for its vibrant mosaic work, organic architectural forms, and stunning views over Barcelona. Don't miss the iconic serpentine bench covered in broken ceramic tiles and the gingerbread houses at the entrance.",
        city: 'Barcelona',
        lat: 41.4145,
        lng: 2.1527,
        category: 'attraction',
        rating: 4.6,
        price: '€10',
        duration: '2 hours',
        imageUrl: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600',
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
      }
    },
    {
      id: 'stop-2',
      title: 'Sagrada Familia',
      description: "Barcelona's iconic unfinished cathedral masterpiece",
      lat: 41.4036,
      lng: 2.1744,
      day: 1,
      order: 2,
      durationMins: 90,
      time: '12:30 PM',
      place: {
        id: 'place-sagrada-familia',
        title: 'Sagrada Familia',
        description: "The Sagrada Familia is Barcelona's crown jewel! This breathtaking basilica has been under construction for over 140 years. The facade details are mind-blowing.",
        city: 'Barcelona',
        lat: 41.4036,
        lng: 2.1744,
        category: 'attraction',
        rating: 4.7,
        price: '€26',
        duration: '1.5 hours',
        imageUrl: 'https://images.unsplash.com/photo-1555993539-1732b0258235?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600',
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
      }
    },
    {
      id: 'stop-3',
      title: 'Gothic Quarter',
      description: 'Medieval streets with hidden squares and history',
      lat: 41.3828,
      lng: 2.1774,
      day: 1,
      order: 3,
      durationMins: 150,
      time: '2:00 PM',
      place: {
        id: 'place-gothic-quarter',
        title: 'Gothic Quarter',
        description: 'Medieval streets with hidden squares and rich history. Get lost in the narrow streets and discover authentic Catalan culture.',
        city: 'Barcelona',
        lat: 41.3828,
        lng: 2.1774,
        category: 'neighborhood',
        rating: 4.5,
        price: 'Free',
        duration: '2.5 hours',
        imageUrl: 'https://images.unsplash.com/photo-1560707303-4e980ce876ad?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600',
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
    }
  ]
};

export const INTEREST_OPTIONS = [
  { id: 'art', name: 'Art & Culture', icon: 'fa-palette' },
  { id: 'food', name: 'Food & Drinks', icon: 'fa-utensils' },
  { id: 'nature', name: 'Nature', icon: 'fa-mountain' },
  { id: 'history', name: 'History', icon: 'fa-landmark' },
  { id: 'nightlife', name: 'Nightlife', icon: 'fa-moon' },
  { id: 'shopping', name: 'Shopping', icon: 'fa-shopping-bag' }
];

export const BUDGET_OPTIONS = [
  { id: 'low', name: 'Budget', description: '€50-100/day', icon: 'fa-coins' },
  { id: 'medium', name: 'Medium', description: '€100-200/day', icon: 'fa-credit-card' },
  { id: 'high', name: 'Luxury', description: '€200+/day', icon: 'fa-gem' }
];

export const PACE_OPTIONS = [
  { 
    id: 'relaxed', 
    name: 'Relaxed', 
    description: '2-3 stops per day, plenty of rest time',
    icon: 'fa-leaf'
  },
  { 
    id: 'balanced', 
    name: 'Balanced', 
    description: '4-5 stops per day, mix of activities and rest',
    icon: 'fa-balance-scale'
  },
  { 
    id: 'intensive', 
    name: 'Intensive', 
    description: '6+ stops per day, packed schedule',
    icon: 'fa-bolt'
  }
];

export const WALKING_OPTIONS = [
  { id: 'love', name: 'Love walking', icon: 'fa-walking' },
  { id: 'prefer_transport', name: 'Prefer transport', icon: 'fa-car' }
];
