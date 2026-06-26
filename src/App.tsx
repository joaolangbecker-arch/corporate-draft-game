import { useState, useEffect, useRef } from 'react';
import styles from './App.module.css';
import { useGameStore } from './store/useGameStore';
import { GameBoard } from './components/GameBoard/GameBoard';
import { calculateScores } from './utils/scoreCalculator';
import { PlayerAction } from './types/game.types';
import { ConflictModal } from './components/ConflictModal/ConflictModal';
import { EffectNotificationModal } from './components/EffectNotificationModal/EffectNotificationModal';
import { GameOverScreen } from './components/GameOverScreen/GameOverScreen';
import { GameStartOverlay } from './components/GameStartOverlay/GameStartOverlay';
import { RoundTransition } from './components/RoundTransition/RoundTransition';
import { FloatingToast, useFloatingToasts } from './components/FloatingToast/FloatingToast';
import { Coins } from 'lucide-react';

function App() {
  const store = useGameStore();
  const [playerNameInput, setPlayerNameInput] = useState('');
  const [showStartOverlay, setShowStartOverlay] = useState(false);
  const [showRoundTransition, setShowRoundTransition] = useState(false);
  const prevRound = useRef<number>(1);
  const prevStarted = useRef<boolean>(false);

  const { toasts, addToast } = useFloatingToasts();

  // Connect to the server on mount
  useEffect(() => {
    store.connect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Detect game start
  useEffect(() => {
    if (store.isStarted && !prevStarted.current) {
      setShowStartOverlay(true);
    }
    prevStarted.current = store.isStarted;
  }, [store.isStarted]);

  // Detect round change (hand passing)
  useEffect(() => {
    if (store.currentRound > prevRound.current && store.isStarted) {
      setShowRoundTransition(true);
      setTimeout(() => setShowRoundTransition(false), 1700);
    }
    prevRound.current = store.currentRound;
  }, [store.currentRound]);



  // Lobby Screen (before game starts)
  if (!store.isStarted) {
    const isJoined = store.lobbyPlayers.some(p => p.id === store.myId);

    return (
      <div className={styles.appContainer}>
        <div className={styles.centerCard}>
          {/* Ribbon Header */}
          <div className="ribbonContainer" style={{ top: '-18px' }}>
            <div className="ribbonLeft"></div>
            <div className="ribbonFoldLeft"></div>
            <div className="ribbonFront">Corporate Draft</div>
            <div className="ribbonFoldRight"></div>
            <div className="ribbonRight"></div>
          </div>

          <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center', marginBottom: 24 }}>
            <div style={{
              width: 12, height: 12, borderRadius: '50%',
              background: store.isConnected ? '#10b981' : '#ef4444',
              boxShadow: store.isConnected ? '0 0 10px #10b981' : '0 0 10px #ef4444',
              transition: 'all 0.4s'
            }} />
            <span style={{ fontSize: '0.9rem', fontWeight: 'bold', color: store.isConnected ? '#10b981' : '#ef4444' }}>
              {store.isConnected ? 'SERVIDOR CONECTADO' : 'CONECTANDO AO SERVIDOR...'}
            </span>
          </div>

          {!isJoined ? (
            <>
              <p style={{ color: '#d1d5db', marginBottom: 8, fontSize: '1.05rem' }}>Digite seu nome para entrar no lobby:</p>
              <input 
                type="text" 
                value={playerNameInput}
                onChange={e => setPlayerNameInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && playerNameInput.trim() && store.isConnected)
                    store.joinLobby(playerNameInput.trim());
                }}
                className={styles.input}
                placeholder="Seu nome"
                disabled={!store.isConnected}
              />
              <button 
                onClick={() => {
                  if (playerNameInput.trim() && store.isConnected) store.joinLobby(playerNameInput.trim());
                }} 
                className="chunkyBtn chunkyBtnGold"
                disabled={!store.isConnected}
                style={{ width: '100%', marginTop: 10 }}
              >
                {store.isConnected ? 'ENTRAR NO LOBBY' : 'AGUARDANDO CONEXÃO...'}
              </button>
            </>
          ) : (
            <>
              <h2>Lobby</h2>
              <ul className={styles.lobbyList}>
                {store.lobbyPlayers.map(p => {
                  const isReady = store.readyPlayers.includes(p.id);
                  return (
                    <li key={p.id} className={styles.lobbyItem}>
                      <span>{p.name} {p.id === store.myId && <span style={{ color: '#a3a6b4', fontSize: '0.8rem', fontWeight: 'normal' }}>(Você)</span>}</span>
                      <span className={isReady ? styles.lobbyStatusReady : styles.lobbyStatusWaiting}>
                        {isReady ? '✓ Pronto' : '⏳ Aguardando'}
                      </span>
                    </li>
                  );
                })}
              </ul>
              <p style={{ color: '#a3a6b4', fontSize: '0.95rem', marginBottom: 20 }}>
                {store.readyPlayers.length}/{store.lobbyPlayers.length} prontos — O jogo inicia quando todos confirmarem!
              </p>
              <button
                onClick={() => store.toggleReady()}
                className={`chunkyBtn ${store.readyPlayers.includes(store.myId || '') ? 'chunkyBtnGreen' : 'chunkyBtnGold'}`}
                style={{ width: '100%' }}
              >
                {store.readyPlayers.includes(store.myId || '') ? '✓ Pronto! (Cancelar)' : 'Estou Pronto!'}
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  // Computed values needed for game screens
  const currentPlayer = store.players.find(p => p.id === store.myId);
  const scores = calculateScores(store);

  // End Game Screen
  if (store.isGameOver) {
    return (
      <div className={styles.appContainer}>
        <GameOverScreen 
          players={store.players}
          scores={scores}
          onPlayAgain={() => window.location.reload()}
        />
      </div>
    );
  }

  if (!currentPlayer) {
    return <div className={styles.appContainer}><div className={styles.centerCard}><h2>Spectator Mode (Game already in progress)</h2></div></div>;
  }

  const handleActionSubmit = (action: Omit<PlayerAction, 'playerId'>) => {
    store.submitAction(action);
  };

  return (
    <div className={styles.appContainer} style={{padding: '20px 20px 200px 20px', justifyContent: 'flex-start'}}>
      {/* Game Start Overlay */}
      {showStartOverlay && (
        <GameStartOverlay
          players={store.players}
          myId={store.myId}
          onDone={() => setShowStartOverlay(false)}
        />
      )}

      {/* Round hand-passing transition */}
      {showRoundTransition && <RoundTransition round={store.currentRound} />}

      {/* Floating coin/point toasts */}
      <FloatingToast toasts={toasts} />

      <header className={styles.header}>
        <div className={styles.roundInfo}>
          RODADA {store.currentRound}
          <span style={{fontSize: '0.85rem', marginLeft: '16px', color: 'var(--text-muted)', fontWeight: 'normal'}}>
            ({store.drawPile.length} no baralho)
          </span>
        </div>
        <h2>{currentPlayer.name}</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#FBBF24', fontSize: '1.2rem', fontFamily: 'var(--font-family-body)', fontWeight: 800 }}>
            <span style={{ display: 'inline-flex', filter: 'drop-shadow(0 1.5px 0px #12131A)' }}><Coins size={24} fill="#FBBF24" color="#12131A" strokeWidth={2} /></span>
            <span style={{ textShadow: '1.5px 1.5px 0px #12131A' }}>{currentPlayer.coins}</span>
          </div>
        </div>
      </header>
      
      <GameBoard 
        currentPlayer={currentPlayer}
        allPlayers={store.players}
        onActionSubmit={handleActionSubmit}
        addToast={addToast}
      />
      
      <ConflictModal onDismiss={() => store.clearConflict()} />
      <EffectNotificationModal onDismiss={() => store.clearEffectNotification()} />
    </div>
  );
}

export default App;
