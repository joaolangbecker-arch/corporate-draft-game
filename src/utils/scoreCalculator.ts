import { GameState, PlayerScore } from '../types/game.types';

export const calculateScores = (state: GameState): Record<string, PlayerScore> => {
  const scores: Record<string, PlayerScore> = {};

  state.players.forEach(player => {
    let wonders = 0;
    let treasury = 0;
    let military = 0;
    let blueCards = 0;
    let yellowCards = 0;
    let greenCards = 0;
    let purpleCards = 0;

    // 1. Azuis (Soma direta)
    player.tableau.forEach(c => {
      if (c.color === 'Blue' && c.points) blueCards += c.points;
    });

    // 2. Maravilhas
    player.projects.forEach(p => {
      if (p.points) wonders += p.points;
    });

    // 3. Tokens Militares
    military += player.militaryTokens.reduce((a, b) => a + b, 0);

    // 4. Tesouro (1 pt a cada 3 moedas) - APENAS NO FINAL DO JOGO
    if (state.isGameOver) {
      treasury += Math.floor(player.coins / 3);
    }

    // 5. Verdes (Inovação e Certificações)
    let consulting = 0;
    let technology = 0;
    let knowledge = 0;

    player.tableau.forEach(c => {
      if (c.color === 'Green' && c.symbols) {
        c.symbols.forEach(sym => {
          if (sym === 'Consulting') consulting++;
          if (sym === 'Technology') technology++;
          if (sym === 'Knowledge') knowledge++;
        });
      }
    });

    // Check if player built "Projeto de Maravilha 7" which gives a green wildcard symbol
    const hasGreenWildcard = player.projects.some(p => p.effectId === 'wonder_l2_7');

    const getGreenScore = (c: number, t: number, k: number) => {
      const identityPoints = (c ** 2) + (t ** 2) + (k ** 2);
      const diversityKits = Math.min(c, t, k);
      return identityPoints + (diversityKits * 7);
    };

    let bestGreenScore = getGreenScore(consulting, technology, knowledge);

    if (hasGreenWildcard) {
      const scoreIfConsulting = getGreenScore(consulting + 1, technology, knowledge);
      const scoreIfTechnology = getGreenScore(consulting, technology + 1, knowledge);
      const scoreIfKnowledge = getGreenScore(consulting, technology, knowledge + 1);
      bestGreenScore = Math.max(scoreIfConsulting, scoreIfTechnology, scoreIfKnowledge);
    }

    greenCards += bestGreenScore;

    // 6. Amarelas & Roxas (Efeitos Dinâmicos)
    // Para simplificar o MVP, abstraímos os callbacks para funções estáticas baseadas no effectId.
    const getNeighborCards = (pId: string) => {
      const idx = state.players.findIndex(p => p.id === pId);
      const left = state.players[(idx - 1 + state.players.length) % state.players.length];
      const right = state.players[(idx + 1) % state.players.length];
      return [...left.tableau, ...right.tableau];
    };

    player.tableau.forEach(c => {
      if (c.color === 'Yellow') {
        // gain_points_per_yellow: 1 VP per Yellow card
        if (c.effectId === 'gain_points_per_yellow') {
          yellowCards += player.tableau.filter(t => t.color === 'Yellow').length;
        }
        // Quantia de Vendas: 1 VP per Brown card you own
        if (c.effectId === 'points_and_coins_per_brown') {
          yellowCards += player.tableau.filter(t => t.color === 'Brown').length;
        }
        // Resultado Financeiro: 1 VP per Yellow card you own
        if (c.effectId === 'points_and_coins_per_yellow') {
          yellowCards += player.tableau.filter(t => t.color === 'Yellow').length;
        }
        // Parceria Fornecedores: 1 VP per Red card you own
        if (c.effectId === 'points_and_coins_per_red') {
          yellowCards += player.tableau.filter(t => t.color === 'Red').length;
        }
        // Site de Vendas: 1 VP per Wonder project built
        if (c.effectId === 'points_and_coins_per_wonder') {
          yellowCards += player.projects.length;
        }
      }

      if (c.color === 'Purple') {
        const neighborsCards = getNeighborCards(player.id);


        // Redes de Cooperação: 1 VP per Brown card of neighbors
        if (c.effectId === 'guild_brown_cards') purpleCards += neighborsCards.filter(t => t.color === 'Brown').length;
        // Comprometimento Func.: 2 VP per Gray card of neighbors
        if (c.effectId === 'guild_gray_cards') purpleCards += neighborsCards.filter(t => t.color === 'Gray').length * 2;
        // Impacto Positivo: 1 VP per Blue card of neighbors
        if (c.effectId === 'guild_blue_cards') purpleCards += neighborsCards.filter(t => t.color === 'Blue').length;
        // (unused currently)
        if (c.effectId === 'guild_yellow_cards') purpleCards += neighborsCards.filter(t => t.color === 'Yellow').length;
        if (c.effectId === 'guild_green_cards') purpleCards += neighborsCards.filter(t => t.color === 'Green').length;
        // Reconhecimento: 1 VP per Red card of neighbors
        if (c.effectId === 'guild_red_cards') purpleCards += neighborsCards.filter(t => t.color === 'Red').length;
        // Lucro / Resultado: 1 VP per Brown + Gray card you own (self production)
        if (c.effectId === 'guild_self_production') {
          purpleCards += player.tableau.filter(t => t.color === 'Brown').length;
          purpleCards += player.tableau.filter(t => t.color === 'Gray').length;
        }
      }
    });

    const total = wonders + treasury + military + blueCards + yellowCards + greenCards + purpleCards;

    scores[player.id] = {
      total,
      breakdown: {
        wonders,
        treasury,
        military,
        blueCards,
        yellowCards,
        greenCards,
        purpleCards
      }
    };
  });

  return scores;
};
