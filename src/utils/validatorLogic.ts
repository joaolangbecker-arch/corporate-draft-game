import { Player } from '../types/game.types';
import { Card, ResourceType } from '../types/card.types';

export const getPlayerResources = (player: Player): Partial<Record<ResourceType, number>> => {
  const availableResources: Partial<Record<ResourceType, number>> = { [player.baseTileResource]: 1 };
  const allCards = [...player.tableau, ...player.projects];
  allCards.forEach(c => {
    if (c.providesResource) {
      Object.entries(c.providesResource).forEach(([res, val]) => {
        availableResources[res as ResourceType] = (availableResources[res as ResourceType] || 0) + val;
      });
    }
  });
  return availableResources;
};

export const getMissingResources = (player: Player, card: Card): Partial<Record<ResourceType, number>> | null => {
  // Returns null if the card cannot be built at all (e.g., insufficient coins or duplicate name)
  // Returns an object of missing resources (empty object {} means nothing is missing, can be built for free)
  
  if (player.tableau.some(c => c.name === card.name)) {
    return null; // Duplicate name
  }

  if (card.chainsFrom) {
    if (card.chainsFrom.some((chainName: string) => player.tableau.some(c => c.name === chainName))) {
      return {}; // Free build via chain
    }
  }

  const requiredCoins = card.cost.coins || 0;
  if (player.coins < requiredCoins) return null; // Insufficient coins

  const costResources = card.cost.resources || {};
  if (Object.keys(costResources).length === 0) return {};

  const availableResources = getPlayerResources(player);
  const allCards = [...player.tableau, ...player.projects];
  let choicePool = allCards.filter(c => c.providesResourceChoice).map(c => c.providesResourceChoice!);

  const missing: Partial<Record<ResourceType, number>> = {};

  for (const [resStr, reqAmountVal] of Object.entries(costResources)) {
    const res = resStr as ResourceType;
    const reqAmount = reqAmountVal as number;
    let deficit = reqAmount - (availableResources[res] || 0);

    if (deficit > 0) {
      while (deficit > 0) {
        const choiceIdx = choicePool.findIndex(choices => choices.includes(res));
        if (choiceIdx === -1) break; // No more matching choice cards
        choicePool.splice(choiceIdx, 1);
        deficit--;
      }
    }

    if (deficit > 0) {
       missing[res] = deficit;
    }
  }

  return missing;
};

export const canBuildCard = (player: Player, card: Card): boolean => {
  const missing = getMissingResources(player, card);
  return missing !== null && Object.keys(missing).length === 0;
};



export const calculateTradeCost = (player: Player, _leftNeighbor: Player, _rightNeighbor: Player, tradeRequirements: { buyFromLeft: Partial<Record<ResourceType, number>>, buyFromRight: Partial<Record<ResourceType, number>> }): number => {
  let cost = 0;
  // Apply yellow card discounts
  const hasLeftDiscount = player.tableau.some(c => c.effectId === 'trade_left_discount');
  const hasRightDiscount = player.tableau.some(c => c.effectId === 'trade_right_discount');
  
  for (const res in tradeRequirements.buyFromLeft) {
    const amount = tradeRequirements.buyFromLeft[res as ResourceType] || 0;
    cost += amount * (hasLeftDiscount ? 1 : 2);
  }

  for (const res in tradeRequirements.buyFromRight) {
    const amount = tradeRequirements.buyFromRight[res as ResourceType] || 0;
    cost += amount * (hasRightDiscount ? 1 : 2);
  }

  return cost;
};
