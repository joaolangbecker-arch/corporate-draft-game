import React, { useState } from 'react';
import { Player, PlayerScore } from '../../types/game.types';
import styles from './GameOverScreen.module.css';
import { ChevronDown, ChevronUp, Star, Coins, ShieldAlert, Building2, Briefcase, GraduationCap, Users } from 'lucide-react';

interface Props {
  players: Player[];
  scores: Record<string, PlayerScore>;
  onPlayAgain: () => void;
}

export const GameOverScreen: React.FC<Props> = ({ players, scores, onPlayAgain }) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const sortedPlayers = [...players].sort((a, b) => {
    if (scores[b.id].total !== scores[a.id].total) return scores[b.id].total - scores[a.id].total;
    return b.coins - a.coins; // Tiebreaker
  });

  const toggleExpand = (id: string) => {
    setExpandedId(prev => prev === id ? null : id);
  };

  return (
    <div className={styles.container}>
      {/* Ribbon Header */}
      <div className="ribbonContainer" style={{ top: '-18px' }}>
        <div className="ribbonLeft"></div>
        <div className="ribbonFoldLeft"></div>
        <div className="ribbonFront">Fim de Jogo</div>
        <div className="ribbonFoldRight"></div>
        <div className="ribbonRight"></div>
      </div>

      <h1 className={styles.title} style={{ marginTop: '15px' }}>Resultados Finais</h1>
      
      <div className={styles.resultsList}>
        {sortedPlayers.map((p, idx) => {
          const isExpanded = expandedId === p.id;
          const score = scores[p.id];

          return (
            <div key={p.id} className={styles.resultRow}>
              <div className={styles.playerHeader} onClick={() => toggleExpand(p.id)}>
                <span className={styles.rank}>#{idx + 1}</span>
                <span className={styles.name}>{p.name}</span>
                <span className={styles.score}>{score.total} VP</span>
                <span className={styles.coins}>({p.coins} <Coins size={12} style={{ display: 'inline', verticalAlign: 'middle' }} />)</span>
                {isExpanded ? <ChevronUp size={20} color="#9ca3af" /> : <ChevronDown size={20} color="#9ca3af" />}
              </div>
              
              <div className={`${styles.breakdownContainer} ${isExpanded ? styles.expanded : ''}`}>
                <div className={styles.breakdownContent}>
                  <div className={styles.breakdownRow}>
                    <span className={styles.categoryLabel}><Star size={16} fill="#facc15" color="#12131A" strokeWidth={2} /> Tabuleiro de Maravilha</span>
                    <span>{score.breakdown.wonders} VP</span>
                  </div>
                  <div className={styles.breakdownRow}>
                    <span className={styles.categoryLabel}><Coins size={16} fill="#fcd34d" color="#12131A" strokeWidth={2} /> Tesouro (Moedas)</span>
                    <span>{score.breakdown.treasury} VP</span>
                  </div>
                  <div className={styles.breakdownRow}>
                    <span className={styles.categoryLabel}><ShieldAlert size={16} fill="#fca5a5" color="#12131A" strokeWidth={2} /> Conflitos Militares</span>
                    <span>{score.breakdown.military} VP</span>
                  </div>
                  <div className={styles.breakdownRow}>
                    <span className={styles.categoryLabel}><Building2 size={16} fill="#60a5fa" color="#12131A" strokeWidth={2} /> Cartas Azuis (Civis)</span>
                    <span>{score.breakdown.blueCards} VP</span>
                  </div>
                  <div className={styles.breakdownRow}>
                    <span className={styles.categoryLabel}><Briefcase size={16} fill="#fde047" color="#12131A" strokeWidth={2} /> Cartas Amarelas (Comerciais)</span>
                    <span>{score.breakdown.yellowCards} VP</span>
                  </div>
                  <div className={styles.breakdownRow}>
                    <span className={styles.categoryLabel}><GraduationCap size={16} fill="#4ade80" color="#12131A" strokeWidth={2} /> Cartas Verdes (Científicas)</span>
                    <span>{score.breakdown.greenCards} VP</span>
                  </div>
                  <div className={styles.breakdownRow}>
                    <span className={styles.categoryLabel}><Users size={16} fill="#c084fc" color="#12131A" strokeWidth={2} /> Cartas Roxas (Guildas)</span>
                    <span>{score.breakdown.purpleCards} VP</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <button onClick={onPlayAgain} className="chunkyBtn chunkyBtnGold" style={{ marginTop: '28px', width: '220px' }}>
        Jogar Novamente
      </button>
    </div>
  );
};
