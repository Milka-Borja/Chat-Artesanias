export interface CraftProduct {
  id: string;
  sellerId: string;
  sellerName: string;
  title: string;
  originRegion: string;
  material: string;
  priceUsd: number;
  description: string;
  imageUrl?: string | null;
}