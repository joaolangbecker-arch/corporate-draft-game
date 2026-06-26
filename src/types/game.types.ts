import { Card, ResourceType } from './card.types';
export type { Card, ResourceType };

export interface Player {
  id: string;
  name: string;
  coins: number;
  tableau: Card[];
  projects: Card[];
  hand: Card[];
  militaryTokens: number[];
  baseTileResource: ResourceType;
}

export type ActionType = 'BUILD_CARD' | 'BUILD_WONDER' | 'DISCARD_FOR_COINS';

export interface PlayerAction {
  playerId: string;
  actionType: ActionType;
  cardId: string;
  tradeDetails?: {
    buyFromLeft: Partial<Record<ResourceType, number>>;
    buyFromRight: Partial<Record<ResourceType, number>>;
  };
}

export interface ConflictData {
  attackerId: string;
  attackerName: string;
  leftDefenderId: string;
  leftDefenderName: string;
  rightDefenderId: string;
  rightDefenderName: string;
  attackerPower: number;
  leftPower: number;
  rightPower: number;
  winPoints: number;
  attackerNetVP: number;
  leftNetVP: number;
  rightNetVP: number;
}

export interface EffectNotification {
  title: string;
  message: string;
  coinsGained: number;
}

export interface PlayerScore {
  total: number;
  breakdown: {
    wonders: number;
    treasury: number;
    military: number;
    blueCards: number;
    yellowCards: number;
    greenCards: number;
    purpleCards: number;
  };
}

export interface GameState {
  players: Player[];
  drawPile: Card[];
  discardPile: Card[];
  currentRound: number; // 1 to 15
  pendingActions: Record<string, PlayerAction | null>;
  isGameOver: boolean;
  activeConflict: ConflictData | null;
  effectNotification: EffectNotification | null;
  effectNotifications?: Record<string, EffectNotification>;
}
