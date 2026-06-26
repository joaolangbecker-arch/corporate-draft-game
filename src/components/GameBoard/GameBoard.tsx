import React from 'react';
import styles from './GameBoard.module.css';
import { Tableau } from '../PlayerTableau/Tableau';
import { Hand } from '../PlayerHand/Hand';
import { Player, PlayerAction } from '../../types/game.types';
import { getPlayerResources } from '../../utils/validatorLogic';
import { calculateScores } from '../../utils/scoreCalculator';
import { useGameStore } from '../../store/useGameStore';
import { ScoreAnimated } from '../ScoreAnimated/ScoreAnimated';
import { Coins, Swords, Box, Building2, Truck, Users, Award, CircleDollarSign, Star } from 'lucide-react';

interface GameBoardProps {
  currentPlayer: Player;
  allPlayers: Player[];
  onActionSubmit: (action: Omit<PlayerAction, 'playerId'>) => void;
  addToast: (value: string, type: 'coin' | 'point') => void;
}

const getResIcon = (res: string) => {
  switch (res) {
    case 'Organization': return <Building2 size={12} />;
    case 'Infrastructure': return <Box size={12} />;
    case 'Product': return <Box size={12} color="#fcd34d" />;
    case 'Logistics': return <Truck size={12} />;
    case 'People': return <Users size={12} />;
    case 'Quality': return <Award size={12} />;
    case 'Credit': return <CircleDollarSign size={12} />;
    default: return <Star size={12} />;
  }
};

export const GameBoard: React.FC<GameBoardProps> = ({ 
  currentPlayer, 
  allPlayers, 
  onActionSubmit,
  addToast
}) => {
  const playerIndex = allPlayers.findIndex(p => p.id === currentPlayer.id);
  const leftNeighborIndex = (playerIndex - 1 + allPlayers.length) % allPlayers.length;
  const rightNeighborIndex = (playerIndex + 1) % allPlayers.length;

  const leftOpponent = allPlayers.length > 1 ? allPlayers[leftNeighborIndex] : null;
  // If only 2 players, the single opponent is the left neighbor, so rightOpponent will be null to avoid duplication.
  const rightOpponent = allPlayers.length > 2 ? allPlayers[rightNeighborIndex] : null;
  
  const state = useGameStore(s => s);
  const scores = calculateScores(state);
  const currentRound = useGameStore(s => s.currentRound);

  const renderOpponentCard = (opp: Player, side: 'left' | 'right') => {
    const resources = getPlayerResources(opp);
    const competitiveness =
      opp.tableau.filter(c => c.color === 'Red').reduce((acc, c) => acc + (c.militaryPower || 0), 0)
      + opp.projects.reduce((acc, p) => acc + (p.militaryPower || 0), 0);

    return (
      <div className={styles.opponentCard}>
        <div className={styles.oppHeader}>
          <span>{opp.name}</span>
          <span className={styles.sideLabel}>{side === 'left' ? 'ESQ' : 'DIR'}</span>
        </div>
        <div className={styles.oppStats}>
          <div className={styles.oppStat} style={{color: '#fcd34d'}}>
            <Coins size={14} fill="#fcd34d" color="#12131A" strokeWidth={2} /> {opp.coins}
          </div>
          <div className={styles.oppStat} style={{color: '#60a5fa'}}>
            <Star size={14} fill="#60a5fa" color="#12131A" strokeWidth={2} /> <ScoreAnimated value={scores[opp.id]?.total || 0} />
          </div>
          <div className={styles.oppStat} style={{color: '#fca5a5'}}>
            <Swords size={14} fill="#fca5a5" color="#12131A" strokeWidth={2} /> {competitiveness}
          </div>
        </div>
        <div className={styles.oppResourcesTitle}>PRODUÇÃO:</div>
        <div className={styles.oppResources}>
          {Object.entries(resources).map(([res, amount]) => (
            amount > 0 && (
              <span key={res} className={styles.oppResourceItem}>
                {getResIcon(res)} {amount}
              </span>
            )
          ))}
        </div>

        {/* Tooltip Hover for Opponent's Cards */}
        <div className={styles.tooltip}>
          <h4>Construções de {opp.name}</h4>
          <div className={styles.tooltipList}>
            {opp.tableau.length === 0 && opp.projects.length === 0 && <span>Nenhuma construção ainda.</span>}
            {opp.tableau.map((c, i) => (
              <span key={`${c.id}_${i}`}>• {c.name}</span>
            ))}
            {opp.projects.map((c, i) => (
              <span key={`proj_${c.id}_${i}`} style={{color:'#fcd34d'}}>• [PROJETO] {c.name}</span>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className={styles.boardLayout}>
      <div className={styles.gameStage}>
        {/* Left Opponent Column */}
        {leftOpponent && (
          <div className={styles.leftSidebar}>
            {renderOpponentCard(leftOpponent, 'left')}
          </div>
        )}

        {/* Player Tableau Central Column */}
        <div className={styles.centerStage}>
          <Tableau player={currentPlayer} score={scores[currentPlayer.id]?.total || 0} />
        </div>

        {/* Right Opponent Column */}
        {rightOpponent && (
          <div className={styles.rightSidebar}>
            {renderOpponentCard(rightOpponent, 'right')}
          </div>
        )}
      </div>

      {/* Player Hand (at the bottom) */}
      <div className={styles.handSection}>
        <Hand 
          currentPlayer={currentPlayer}
          leftNeighbor={allPlayers[leftNeighborIndex]}
          rightNeighbor={allPlayers[rightNeighborIndex]}
          cards={currentPlayer.hand} 
          onActionSubmit={onActionSubmit}
          isFirstRound={currentRound === 1}
          addToast={addToast}
        />
      </div>
    </div>
  );
};
