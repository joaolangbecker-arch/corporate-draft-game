import { Card } from '../types/card.types';
import { CARDS_DB } from '../data/cardsDB';

// Fisher-Yates shuffle
export const shuffle = <T>(array: T[]): T[] => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

export const createDrawPile = (_playerCount: number): Card[] => {
  // In a real 7 Wonders like game, card count depends on player count.
  // For this MVP playtest, we will use all cards or filter if necessary.
  
  const level1Cards = CARDS_DB.filter(c => c.level === 1);
  const level2Cards = CARDS_DB.filter(c => c.level === 2);
  const level3Cards = CARDS_DB.filter(c => c.level === 3 && c.color !== 'Purple');
  const purpleCards = CARDS_DB.filter(c => c.color === 'Purple');
  
  // Pick purple cards (usually equal to playerCount + 2, but we use all 5 here for playtest)
  const selectedPurples = shuffle(purpleCards);
  
  const level3WithPurples = [...level3Cards, ...selectedPurples];
  
  const shuffledL1 = shuffle(level1Cards);
  const shuffledL2 = shuffle(level2Cards);
  const shuffledL3 = shuffle(level3WithPurples);
  
  // Nível I no topo (index 0), Nível III no fundo.
  // When we pop() from the array, we take from the end.
  // So index 0 should be Level 3, and the end of the array should be Level 1.
  // That way, `drawPile.pop()` gets Level 1 first.
  return [...shuffledL3, ...shuffledL2, ...shuffledL1];
};
