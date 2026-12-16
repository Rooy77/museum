import { Timestamp } from "firebase/firestore";

export interface Artwork {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  galleryId: string;
  artist: string;
  year: number;
  mainImage: string;
  images: string[];
  museumObjectId: string;
  materials?: string;
  dimensions?: string;
  tags: string[];
  featured: boolean;
  status: "draft" | "published";
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Gallery {
  id: string;
  name: string;
  description: string;
  slug: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface MuseumSlot {
  id: string;
  objectId: string;
  artworkId?: string;
  visible: boolean;
}
