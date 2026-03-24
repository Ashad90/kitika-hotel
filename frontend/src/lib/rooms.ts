export const ROOM_IDS = ["standard", "executive", "suite"] as const;
export type RoomId = (typeof ROOM_IDS)[number];

export const ROOMS: Record<
  RoomId,
  {
    id: RoomId;
    articleCode: string;
    price: string;
    surface: string;
    image: string;
    gallery: string[];
  }
> = {
  standard: {
    id: "standard",
    articleCode: "10-2575",
    price: "91.55",
    surface: "40 m²",
    image: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=1200&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80",
      "https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800&q=80",
      "https://images.unsplash.com/photo-1591088398332-8a7791972843?w=800&q=80",
      "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&q=80",
    ],
  },
  executive: {
    id: "executive",
    articleCode: "10-2579",
    price: "122.08",
    surface: "45 m²",
    image: "/images/chambre%20Ex%C3%A9cutive.jpg",
    gallery: [
      "/images/chambre%20Ex%C3%A9cutive.jpg",
      "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&q=80",
      "https://images.unsplash.com/photo-1591088398332-8a7791972843?w=800&q=80",
      "https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800&q=80",
    ],
  },
  suite: {
    id: "suite",
    articleCode: "10-2569",
    price: "137.24",
    surface: "50 m²",
    image: "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=1200&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&q=80",
      "https://images.unsplash.com/photo-1582719478250-c89c6d9cba22?w=800&q=80",
      "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80",
      "https://images.unsplash.com/photo-1591088398332-8a7791972843?w=800&q=80",
    ],
  },
};
