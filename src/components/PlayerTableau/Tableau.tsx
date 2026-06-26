import React from 'react';
import styles from './Tableau.module.css';
import { Card as CardView, CardFooter } from '../CardView/Card';
import { Card, Player, ResourceType } from '../../types/game.types';
import { Coins, Swords, Trophy, Box, Building2, Truck, Users, Award, CircleDollarSign, Star } from 'lucide-react';
import { getPlayerResources } from '../../utils/validatorLogic';
import { ScoreAnimated } from '../ScoreAnimated/ScoreAnimated';

interface TableauProps {
  player: Player;
  score: number;
  isNeighbor?: boolean;
}

const getResourceIcon = (res: ResourceType | string) => {
  switch (res) {
    case 'Organization': return <Building2 size={16} />;
    case 'Infrastructure': return <Box size={16} />;
    case 'Product': return <Box size={16} color="#fcd34d" />;
    case 'Logistics': return <Truck size={16} />;
    case 'People': return <Users size={16} />;
    case 'Quality': return <Award size={16} />;
    case 'Credit': return <CircleDollarSign size={16} />;
    default: return <Star size={16} />;
  }
};

export const Tableau: React.FC<TableauProps> = ({ player, score, isNeighbor }) => {
  // Competitiveness = Red cards + Wonder project military power
  const competitiveness =
    player.tableau.filter(c => c.color === 'Red').reduce((acc, c) => acc + (c.militaryPower || 0), 0)
    + player.projects.reduce((acc, p) => acc + (p.militaryPower || 0), 0);
  const resources = getPlayerResources(player);

  // Group player.tableau cards by color
  const colorGroups: Record<string, Card[]> = {
    Brown: [],
    Gray: [],
    Blue: [],
    Yellow: [],
    Red: [],
    Green: [],
    Purple: [],
    Black: []
  };

  player.tableau.forEach(card => {
    if (colorGroups[card.color]) {
      colorGroups[card.color].push(card);
    } else {
      colorGroups[card.color] = [card];
    }
  });

  const orderedColors = ['Brown', 'Gray', 'Yellow', 'Blue', 'Red', 'Green', 'Purple', 'Black'];
  const hasWonder = player.projects.length > 0;

  const renderCardStack = (color: string, cards: Card[]) => {
    if (cards.length === 0) return null;

    // The top card is rendered fully
    const topCard = cards[0];
    const remainingCards = cards.slice(1);

    return (
      <div key={color} className={styles.cardStack}>
        {/* Render top card */}
        <div style={{ zIndex: cards.length + 1, position: 'relative' }}>
          {color === 'Wonder' ? (
            <div style={{ position: 'relative' }}>
              <CardView card={topCard} />
              <div style={{
                position: 'absolute', bottom: 4, left: '50%', transform: 'translateX(-50%)',
                background: 'rgba(234,179,8,0.9)', color: '#1c1917', fontSize: '0.65rem',
                fontWeight: 900, padding: '2px 8px', borderRadius: 4, whiteSpace: 'nowrap',
                letterSpacing: '0.05em', border: '2px solid #1c1917', boxShadow: '0 2px 0px #1c1917',
                zIndex: 10
              }}>⭐ PROJETO</div>
            </div>
          ) : (
            <CardView card={topCard} />
          )}
        </div>

        {/* Render remaining card footers vertically stacked below */}
        {remainingCards.map((card, idx) => {
          const depthZ = cards.length - idx;
          return (
            <div 
              key={card.id} 
              className={`${styles.stackedSlice} ${styles[`color${color}`]}`}
              style={{ zIndex: depthZ }}
              title={card.name}
            >
              {color === 'Wonder' && (
                <div style={{
                  position: 'absolute', top: -6, left: '50%', transform: 'translateX(-50%)',
                  background: 'rgba(234,179,8,0.95)', color: '#1c1917', fontSize: '0.55rem',
                  fontWeight: 900, padding: '0px 4px', borderRadius: 3, whiteSpace: 'nowrap',
                  border: '1.5px solid #1c1917', scale: '0.9', zIndex: 5
                }}>⭐ PROJETO</div>
              )}
              <CardFooter card={card} />
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className={styles.tableauContainer}>
      <div className={styles.statsBar} style={isNeighbor ? { opacity: 0.8, padding: '8px 16px', fontSize: '0.9rem' } : {}}>
        <div className={styles.stat} style={{color: '#fcd34d'}}>
          <Coins size={20} fill="#fcd34d" color="#12131A" strokeWidth={2} /> {player.coins}
        </div>
        <div className={styles.stat} style={{color: '#60a5fa'}}>
          <Star size={20} fill="#60a5fa" color="#12131A" strokeWidth={2} /> <ScoreAnimated value={score} /> VP
        </div>
        <div className={styles.stat} style={{color: '#fca5a5'}}>
          <Swords size={20} fill="#fca5a5" color="#12131A" strokeWidth={2} /> {competitiveness} COMP
        </div>
        <div className={styles.stat}>
          <Trophy size={20} fill="#FBBF24" color="#12131A" strokeWidth={2} /> {player.name}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', padding: '0 8px', color: 'var(--text-muted)' }}>
        {Object.entries(resources).map(([res, amount]) => (
           <div key={res} style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'rgba(255,255,255,0.05)', padding: '4px 8px', borderRadius: '4px', fontSize: '0.9rem', fontWeight: 700 }}>
              {getResourceIcon(res)} {amount}
           </div>
        ))}
        {/* Show choice resource cards as wildcard badges */}
        {player.tableau.filter(c => c.providesResourceChoice).map(c => (
          <div key={c.id} title={`Coringa: ${c.providesResourceChoice!.join(' ou ')}`} style={{ display: 'flex', alignItems: 'center', gap: '2px', background: '#FBBF24', color: '#12131A', border: '2px solid #12131A', padding: '4px 8px', borderRadius: '6px', fontSize: '0.85rem', fontWeight: 800, boxShadow: '0 2px 0px #12131A' }}>
            {c.providesResourceChoice!.map((r, i) => (
              <span key={r} style={{display:'flex', alignItems:'center', gap:2}}>
                {i > 0 && <span style={{color:'#12131A', margin:'0 2px'}}>/</span>}
                {getResourceIcon(r)}
              </span>
            ))}
          </div>
        ))}
      </div>

      <div className={styles.grid}>
        {orderedColors.map(color => {
          const cards = colorGroups[color] || [];
          if (cards.length === 0) return null;
          return renderCardStack(color, cards);
        })}
        {hasWonder && renderCardStack('Wonder', player.projects)}

        {/* Visual placeholders for card slots */}
        <div className={styles.cardPlaceholder}>
          <div className={styles.placeholderDashes}>+ SLOT DISPONÍVEL</div>
        </div>
        <div className={styles.cardPlaceholder}>
          <div className={styles.placeholderDashes}>+ SLOT DISPONÍVEL</div>
        </div>
      </div>
    </div>
  );
};
