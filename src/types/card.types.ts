export type ResourceType = 'Organization' | 'Infrastructure' | 'Product' | 'Logistics' | 'People' | 'Quality' | 'Credit';
export type SymbolType = 'Consulting' | 'Technology' | 'Knowledge';
export type CardColor = 'Brown' | 'Gray' | 'Blue' | 'Yellow' | 'Red' | 'Green' | 'Purple' | 'Wonder' | 'Black';

export interface Cost {
  coins: number;
  resources: Partial<Record<ResourceType, number>>;
}

export interface Card {
  id: string;
  name: string;
  level: 1 | 2 | 3;
  color: CardColor;
  cost: Cost;
  chainsFrom?: string[];
  
  // Specific properties
  providesResource?: Partial<Record<ResourceType, number>>; // Brown/Gray
  providesResourceChoice?: ResourceType[]; // For resources that give ONE of a choice
  points?: number; // Blue
  militaryPower?: number; // Red
  symbols?: SymbolType[]; // Green
  
  // Custom Effects
  effectId?: string; 
}
