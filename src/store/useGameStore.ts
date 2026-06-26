import { create } from 'zustand';
import { GameState, PlayerAction } from '../types/game.types';
import { io, Socket } from 'socket.io-client';

// Define the server URL. In production, this would be dynamic or read from env.
// For local network testing, it connects to the same host on port 3001.
const SERVER_URL = `http://${window.location.hostname}:3001`;

interface GameStore extends GameState {
  socket: Socket | null;
  lobbyPlayers: { id: string, name: string }[];
  isStarted: boolean;
  readyPlayers: string[];
  myId: string | null;
  isConnected: boolean;
  connect: () => void;
  joinLobby: (name: string) => void;
  toggleReady: () => void;
  startGame: () => void;
  submitAction: (action: Omit<PlayerAction, 'playerId'>) => void;
  clearConflict: () => void;
  clearEffectNotification: () => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  socket: null,
  myId: null,
  isConnected: false,
  lobbyPlayers: [],
  readyPlayers: [],
  isStarted: false,
  players: [],
  drawPile: [],
  discardPile: [],
  currentRound: 1,
  pendingActions: {},
  isGameOver: false,
  activeConflict: null,
  effectNotification: null,
  effectNotifications: {},

  connect: () => {
    if (get().socket) return; // already connected
    
    const socket = io(SERVER_URL, {
      reconnectionAttempts: 10,
      timeout: 5000,
    });
    
    socket.on('connect', () => {
      console.log('Connected to server with ID:', socket.id);
      set({ myId: socket.id, isConnected: true });
    });

    socket.on('disconnect', () => {
      set({ isConnected: false, myId: null });
    });

    socket.on('connect_error', (err) => {
      console.error('Connection error:', err.message);
      set({ isConnected: false });
    });

    socket.on('stateUpdate', (newState: Partial<GameStore>) => {
      set((state) => ({ ...state, ...newState }));
    });

    set({ socket });
  },

  joinLobby: (name: string) => {
    const { socket } = get();
    if (socket) {
      socket.emit('joinLobby', name);
    }
  },

  toggleReady: () => {
    const { socket } = get();
    if (socket) socket.emit('toggleReady');
  },

  startGame: () => {
    const { socket } = get();
    if (socket) {
      socket.emit('startGame');
    }
  },

  submitAction: (action: Omit<PlayerAction, 'playerId'>) => {
    const { socket, myId } = get();
    if (socket && myId) {
      const fullAction: PlayerAction = { ...action, playerId: myId };
      socket.emit('submitAction', fullAction);
    }
  },

  clearConflict: () => {
    const { socket } = get();
    if (socket) {
      socket.emit('clearConflict');
    }
  },

  clearEffectNotification: () => {
    const { socket, myId } = get();
    if (socket && myId) {
      socket.emit('clearEffectNotification', myId);
    }
  }
}));
