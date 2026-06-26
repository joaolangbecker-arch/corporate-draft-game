import express from 'express';
import { createServer } from 'http';
import { Server, Socket } from 'socket.io';
import cors from 'cors';
import { Player, GameState, PlayerAction, EffectNotification } from '../src/types/game.types';
import { ResourceType } from '../src/types/card.types';
import { createDrawPile } from '../src/utils/deckManager';

const app = express();
app.use(cors());

const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

interface ServerState extends GameState {
  lobbyPlayers: { id: string, name: string }[];
  isStarted: boolean;
  readyPlayers: string[];
  conflictAcknowledged: string[];
  effectNotifications: Record<string, EffectNotification>;
}

const INITIAL_COINS = 3;

const createInitialState = (): ServerState => ({
  lobbyPlayers: [],
  isStarted: false,
  readyPlayers: [],
  conflictAcknowledged: [],
  players: [],
  drawPile: [],
  discardPile: [],
  currentRound: 1,
  pendingActions: {},
  isGameOver: false,
  activeConflict: null,
  effectNotification: null,
  effectNotifications: {},
});

let gameState: ServerState = createInitialState();

let connectedSockets = new Set<string>();

const setupGame = () => {
  const playerNames = gameState.lobbyPlayers.map(p => p.name);
  const drawPile = createDrawPile(playerNames.length);
  const BASE_RESOURCES: ResourceType[] = ['Organization', 'Infrastructure', 'Product', 'Logistics', 'People', 'Quality', 'Credit'];
  const shuffledBases = [...BASE_RESOURCES].sort(() => Math.random() - 0.5);

  const players: Player[] = gameState.lobbyPlayers.map((p, index) => {
    const hand = [];
    for (let i = 0; i < 5; i++) {
      const card = drawPile.pop();
      if (card) hand.push(card);
    }
    return {
      id: p.id,
      name: p.name,
      coins: INITIAL_COINS,
      tableau: [],
      projects: [],
      hand,
      militaryTokens: [],
      baseTileResource: shuffledBases[index % shuffledBases.length],
    };
  });

  gameState = {
    ...gameState,
    isStarted: true,
    players,
    drawPile,
    currentRound: 1,
    pendingActions: {},
    isGameOver: false,
    discardPile: [],
    activeConflict: null,
    effectNotification: null,
    effectNotifications: {},
  };
};

const resolveTurn = () => {
  // Check if all players submitted
  if (Object.keys(gameState.pendingActions).length < gameState.players.length) {
    return;
  }

  // 1. Resolve Actions
  for (const playerId in gameState.pendingActions) {
    const action = gameState.pendingActions[playerId];
    if (!action) continue;

    const playerIndex = gameState.players.findIndex(p => p.id === playerId);
    const player = gameState.players[playerIndex];
    const originalCard = player.hand.find(c => c.id === action.cardId);

    if (action.actionType === 'DISCARD_FOR_COINS') {
      player.coins += 3;
      if (originalCard) gameState.discardPile.push(originalCard);
    } else if (originalCard) {
      if (originalCard.cost.coins) {
        player.coins -= originalCard.cost.coins;
      }

      if (action.tradeDetails) {
        let leftCost = 0;
        let rightCost = 0;

        const hasLeftDiscount = player.tableau.some(c => c.effectId === 'trade_left_discount');
        const hasRightDiscount = player.tableau.some(c => c.effectId === 'trade_right_discount');

        for (const resStr in action.tradeDetails.buyFromLeft) {
          const res = resStr as ResourceType;
          leftCost += (action.tradeDetails.buyFromLeft[res] || 0) * (hasLeftDiscount ? 1 : 2);
        }
        for (const resStr in action.tradeDetails.buyFromRight) {
          const res = resStr as ResourceType;
          rightCost += (action.tradeDetails.buyFromRight[res] || 0) * (hasRightDiscount ? 1 : 2);
        }

        player.coins -= (leftCost + rightCost);

        const leftNeighborIndex = (playerIndex - 1 + gameState.players.length) % gameState.players.length;
        const rightNeighborIndex = (playerIndex + 1) % gameState.players.length;

        gameState.players[leftNeighborIndex].coins += leftCost;
        gameState.players[rightNeighborIndex].coins += rightCost;
      }

      if (action.actionType === 'BUILD_CARD') {
        if (originalCard.color === 'Wonder') {
          player.projects.push(originalCard);
        } else {
          player.tableau.push(originalCard);
        }

        if (originalCard.color === 'Black') {
          const leftNeighborIndex = (playerIndex - 1 + gameState.players.length) % gameState.players.length;
          const rightNeighborIndex = (playerIndex + 1) % gameState.players.length;
          const leftNeighbor = gameState.players[leftNeighborIndex];
          const rightNeighbor = gameState.players[rightNeighborIndex];

          const getMilitaryPower = (p: Player) => 
            p.tableau.filter(c => c.color === 'Red').reduce((acc, c) => acc + (c.militaryPower || 0), 0)
            + p.projects.reduce((acc, proj) => acc + (proj.militaryPower || 0), 0);

          const myPower = getMilitaryPower(player);
          const leftPower = getMilitaryPower(leftNeighbor);
          const rightPower = getMilitaryPower(rightNeighbor);

          const winPoints = originalCard.level === 1 ? 1 : originalCard.level === 2 ? 2 : 4;
          let attackerNetVP = 0;
          let leftNetVP = 0;
          let rightNetVP = 0;

          if (myPower > leftPower) {
            leftNeighbor.militaryTokens.push(-1);
            leftNetVP -= 1;
            player.militaryTokens.push(winPoints);
            attackerNetVP += winPoints;
          } else if (myPower < leftPower) {
            player.militaryTokens.push(-1);
            attackerNetVP -= 1;
            leftNeighbor.militaryTokens.push(winPoints);
            leftNetVP += winPoints;
          }

          if (myPower > rightPower) {
            rightNeighbor.militaryTokens.push(-1);
            rightNetVP -= 1;
            player.militaryTokens.push(winPoints);
            attackerNetVP += winPoints;
          } else if (myPower < rightPower) {
            player.militaryTokens.push(-1);
            attackerNetVP -= 1;
            rightNeighbor.militaryTokens.push(winPoints);
            rightNetVP += winPoints;
          }

          gameState.activeConflict = {
            attackerId: player.id,
            attackerName: player.name,
            leftDefenderId: leftNeighbor.id,
            leftDefenderName: leftNeighbor.name,
            rightDefenderId: rightNeighbor.id,
            rightDefenderName: rightNeighbor.name,
            attackerPower: myPower,
            leftPower,
            rightPower,
            winPoints,
            attackerNetVP,
            leftNetVP,
            rightNetVP
          };
        }

        const eff = originalCard.effectId;
        const listWithImmediateNotifications = [
          'gain_5_coins', 'gain_coins_per_brown_all', 'gain_coins_per_gray_all',
          'points_and_coins_per_brown', 'points_and_coins_per_yellow', 'points_and_coins_per_red',
          'points_and_coins_per_wonder', 'wonder_l2_6',
          'guild_brown_cards', 'guild_gray_cards', 'guild_blue_cards', 'guild_red_cards', 'guild_self_production'
        ];

        if (eff && listWithImmediateNotifications.includes(eff)) {
          let coinsGained = 0;
          let message = '';

          const leftNeighborIndex = (playerIndex - 1 + gameState.players.length) % gameState.players.length;
          const rightNeighborIndex = (playerIndex + 1) % gameState.players.length;
          const leftNeighbor = gameState.players[leftNeighborIndex];
          const rightNeighbor = gameState.players[rightNeighborIndex];

          if (eff === 'gain_5_coins') {
            coinsGained = 5;
            message = `Você ganhou 5 moedas imediatamente!`;
          } else if (eff === 'wonder_l2_6') {
            coinsGained = 9;
            message = `Sua Maravilha rendeu 9 moedas imediatamente!`;
          } else if (eff === 'gain_coins_per_brown_all' || eff === 'gain_coins_per_gray_all') {
            const color = eff === 'gain_coins_per_brown_all' ? 'Brown' : 'Gray';
            const myCount = player.tableau.filter(c => c.color === color).length;
            const leftCount = leftNeighbor.tableau.filter(c => c.color === color).length;
            const rightCount = rightNeighbor.tableau.filter(c => c.color === color).length;

            const multiplier = eff === 'gain_coins_per_gray_all' ? 2 : 1;
            coinsGained = (myCount + leftCount + rightCount) * multiplier;

            message = `Você ganhou ${coinsGained} moedas (${myCount} sua(s), ${leftCount} do vizinho esquerdo, ${rightCount} do vizinho direito).`;
          } else if (eff.startsWith('points_and_coins_per_')) {
            const colorTarget = eff === 'points_and_coins_per_brown' ? 'Brown' :
              eff === 'points_and_coins_per_yellow' ? 'Yellow' :
                eff === 'points_and_coins_per_red' ? 'Red' : 'Wonder';

            let myCount = 0;
            if (colorTarget === 'Wonder') {
              myCount = player.projects.length;
            } else {
              myCount = player.tableau.filter(c => c.color === colorTarget).length;
            }

            const coinMultiplier = colorTarget === 'Wonder' ? 3 : 1;
            coinsGained = myCount * coinMultiplier;
            const vpGained = myCount;

            const typeLabel = colorTarget === 'Wonder' ? 'projeto(s) de Maravilha' :
              colorTarget === 'Brown' ? 'carta(s) Marrom' :
              colorTarget === 'Yellow' ? 'carta(s) Amarela' : 'carta(s) Vermelha';

            if (myCount === 0) {
              message = `Nenhuma carta/projeto do tipo exigido encontrado. Nenhuma moeda ou VP garantido.`;
            } else {
              message = `Você ganhou ${coinsGained} moeda(s) imediatamente e garantiu +${vpGained} VP no final por ter ${myCount} ${typeLabel}.`;
            }
          } else if (eff.startsWith('guild_')) {
            let explanation = '';
            if (eff === 'guild_brown_cards') explanation = 'Dará 1 VP ao final do jogo para cada carta Marrom dos seus vizinhos.';
            else if (eff === 'guild_gray_cards') explanation = 'Dará 2 VP ao final do jogo para cada carta Cinza dos seus vizinhos.';
            else if (eff === 'guild_blue_cards') explanation = 'Dará 1 VP ao final do jogo para cada carta Azul dos seus vizinhos.';
            else if (eff === 'guild_red_cards') explanation = 'Dará 1 VP ao final do jogo para cada carta Vermelha dos seus vizinhos.';
            else if (eff === 'guild_self_production') explanation = 'Dará 1 VP ao final do jogo para cada carta Amarela, Azul ou Verde do seu próprio tabuleiro.';

            message = `Carta de Guilda construída! ${explanation}`;
          }

          player.coins += coinsGained;
          gameState.effectNotifications[player.id] = {
            title: `${originalCard.name} Ativada!`,
            message,
            coinsGained
          };
        }
      } else if (action.actionType === 'BUILD_WONDER') {
        player.projects.push(originalCard);

        // Apply Wonder effects immediately
        let coinsGained = 0;
        let message = '';

        // Military Power
        if (originalCard.militaryPower && originalCard.militaryPower > 0) {
          player.militaryTokens.push(originalCard.militaryPower);
        }

        // Coin / special effects
        const wEff = originalCard.effectId;
        if (wEff === 'wonder_l2_6') {
          coinsGained = 9;
          message = 'Projeto construído! Você ganhou 9 moedas.';
        } else if (wEff === 'points_and_coins_per_wonder') {
          const n = player.projects.length;
          coinsGained = n * 3;
          message = `Projeto construído! Você ganhou ${coinsGained} moedas (${n} projetos × 3).`;
        }

        if (coinsGained > 0) {
          player.coins += coinsGained;
          gameState.effectNotifications[player.id] = {
            title: `${originalCard.name} Construída!`,
            message,
            coinsGained
          };
        }
      }
    }

    if (originalCard) {
      player.hand = player.hand.filter(c => c.id !== action.cardId);
    }
  }

  // 2. Rotate Hands
  const hands = gameState.players.map(p => p.hand);
  for (let i = 0; i < gameState.players.length; i++) {
    const nextIndex = (i + 1) % gameState.players.length;
    gameState.players[nextIndex].hand = hands[i];
  }

  // 3. Draw new card / End Game Check: cannot draw a card for each player (deck has fewer cards than players)
  const cannotDrawEach = gameState.drawPile.length < gameState.players.length;

  if (cannotDrawEach) {
    gameState.isGameOver = true;
    // Discard all remaining cards in players' hands to end cleanly
    gameState.players.forEach(p => {
      p.hand.forEach(card => gameState.discardPile.push(card));
      p.hand = [];
    });
  } else {
    // Draw card for each player
    gameState.players.forEach(p => {
      const newCard = gameState.drawPile.pop();
      if (newCard) p.hand.push(newCard);
    });
    gameState.currentRound += 1;
  }

  gameState.pendingActions = {};
  gameState.effectNotifications = {};
};


io.on('connection', (socket: Socket) => {
  connectedSockets.add(socket.id);
  console.log('User connected:', socket.id, '| Total:', connectedSockets.size);

  // Send current state
  socket.emit('stateUpdate', gameState);

  socket.on('joinLobby', (name: string) => {
    if (gameState.isStarted) {
      socket.emit('error', 'Game already started');
      return;
    }

    if (!gameState.lobbyPlayers.find(p => p.id === socket.id)) {
      gameState.lobbyPlayers.push({ id: socket.id, name });
      io.emit('stateUpdate', gameState);
    }
  });

  socket.on('toggleReady', () => {
    if (gameState.isStarted) return;
    const idx = gameState.readyPlayers.indexOf(socket.id);
    if (idx === -1) {
      gameState.readyPlayers.push(socket.id);
    } else {
      gameState.readyPlayers.splice(idx, 1);
    }
    // Auto-start when ALL lobby players are ready (min 2)
    if (
      gameState.lobbyPlayers.length >= 2 &&
      gameState.readyPlayers.length === gameState.lobbyPlayers.length
    ) {
      setupGame();
    }
    io.emit('stateUpdate', gameState);
  });

  socket.on('startGame', () => {
    // kept for backwards compat but toggleReady is now the primary mechanism
    if (gameState.lobbyPlayers.length >= 2) {
      setupGame();
      io.emit('stateUpdate', gameState);
    }
  });

  socket.on('submitAction', (action: PlayerAction) => {
    if (!gameState.isStarted || gameState.isGameOver) return;

    gameState.pendingActions[socket.id] = action;
    io.emit('stateUpdate', gameState);

    if (Object.keys(gameState.pendingActions).length === gameState.players.length) {
      resolveTurn();
      io.emit('stateUpdate', gameState);
    }
  });

  socket.on('clearConflict', () => {
    if (!gameState.activeConflict) return;
    if (!gameState.conflictAcknowledged.includes(socket.id)) {
      gameState.conflictAcknowledged.push(socket.id);
    }
    // Clear only when ALL players have acknowledged
    if (gameState.conflictAcknowledged.length >= gameState.players.length) {
      gameState.activeConflict = null;
      gameState.conflictAcknowledged = [];
    }
    io.emit('stateUpdate', gameState);
  });

  socket.on('clearEffectNotification', (playerId: string) => {
    if (gameState.effectNotifications[playerId]) {
      delete gameState.effectNotifications[playerId];
      io.emit('stateUpdate', gameState);
    }
  });

  socket.on('disconnect', () => {
    connectedSockets.delete(socket.id);
    console.log('User disconnected:', socket.id, '| Total:', connectedSockets.size);

    if (connectedSockets.size === 0) {
      console.log('All users disconnected. Resetting game server state.');
      gameState = createInitialState();
    } else if (!gameState.isStarted) {
      gameState.lobbyPlayers = gameState.lobbyPlayers.filter(p => p.id !== socket.id);
      io.emit('stateUpdate', gameState);
    }
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
