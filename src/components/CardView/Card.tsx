import React from 'react';
import styles from './Card.module.css';
import { Card as CardType, ResourceType } from '../../types/card.types';
import { 
  Coins, Box, Truck, Users, ShieldAlert, Award, Star, Zap, Building2, Brain, Activity, CircleDollarSign,
  Briefcase, Laptop, GraduationCap
} from 'lucide-react';

interface CardProps {
  card: CardType;
  onClick?: () => void;
  selected?: boolean;
  missingResources?: Partial<Record<ResourceType, number>>;
}

const getResourceIcon = (res: ResourceType | string) => {
  switch (res) {
    case 'Organization': return <Building2 size={14} />;
    case 'Infrastructure': return <Box size={14} />;
    case 'Product': return <Box size={14} color="#fcd34d" />;
    case 'Logistics': return <Truck size={14} />;
    case 'People': return <Users size={14} />;
    case 'Quality': return <Award size={14} />;
    case 'Credit': return <CircleDollarSign size={14} />;
    default: return <Star size={14} />;
  }
};

const getLargeIcon = (color: string) => {
  switch (color) {
    case 'Brown': return <Building2 size={80} />;
    case 'Gray': return <Users size={80} />;
    case 'Blue': return <Award size={80} />;
    case 'Yellow': return <CircleDollarSign size={80} />;
    case 'Red': return <ShieldAlert size={80} />;
    case 'Green': return <Brain size={80} />;
    case 'Purple': return <Star size={80} />;
    case 'Wonder': return <Activity size={80} />;
    case 'Black': return <ShieldAlert size={80} />;
    default: return <Box size={80} />;
  }
};

const getEffectText = (effectId?: string) => {
  switch (effectId) {
    case 'gain_5_coins': return 'Ganha 5 Moedas Imediatamente';
    case 'trade_left_discount': return 'Comércio c/ Esquerda custa 1 Moeda';
    case 'trade_right_discount': return 'Comércio c/ Direita custa 1 Moeda';
    case 'trade_both_gray_discount': return 'Recursos Cinzas (ambos lados) custam 1 Moeda';
    case 'gain_coins_per_brown_all': return 'Ganha 1 moeda para cada Construção Marrom sua e dos vizinhos';
    case 'gain_coins_per_gray_all': return 'Ganha 2 moedas para cada Construção Cinza sua e dos vizinhos';
    case 'points_and_coins_per_brown': return 'Ganha 1 VP e 1 Moeda por Construção Marrom sua';
    case 'points_and_coins_per_yellow': return 'Ganha 1 VP e 1 Moeda por Construção Amarela sua';
    case 'points_and_coins_per_red': return 'Ganha 1 VP e 1 Moeda por Construção Vermelha sua';
    case 'points_and_coins_per_wonder': return 'Ganha 1 VP e 3 Moedas por Projeto Maravilha seu';
    case 'guild_brown_cards': return '+1 VP por cada Marrom dos Vizinhos';
    case 'guild_gray_cards': return '+2 VP por cada Cinza dos Vizinhos';
    case 'guild_blue_cards': return '+1 VP por cada Azul dos Vizinhos';
    case 'guild_red_cards': return '+1 VP por cada Vermelha dos Vizinhos';
    case 'guild_self_production': return '+1 VP por cada Amarela/Azul/Verde sua';
    
    // Maravilhas (Nomes próprios ou efeitos temáticos se houver)
    case 'wonder_l1_1': return 'Projeto: Sede Administrativa';
    case 'wonder_l1_2': return 'Projeto: Frota Própria';
    case 'wonder_l1_3': return 'Projeto: Sistema Integrado';
    case 'wonder_l1_4': return 'Projeto: Almoxarifado Central';
    case 'wonder_l1_5': return 'Projeto: Central de Atendimento';
    case 'wonder_l2_6': return 'Ganha 9 Moedas Imediatamente';
    case 'wonder_l2_7': return 'Símbolo Verde Coringa (Consultoria / Desenv. / Treinamento)';
    case 'wonder_l2_8': return 'Projeto: Automação Total';
    case 'wonder_l2_9': return 'Projeto: Centro de P&D';
    case 'wonder_l3_11': return 'Projeto: Monopólio de Mercado';
    case 'wonder_l3_12': return 'Projeto: Liderança Global';
    case 'wonder_l3_13': return 'Projeto: IA Corporativa';
    case 'wonder_l3_14': return 'Projeto: Sustentabilidade A';
    case 'wonder_l3_15': return 'Projeto: Holding';
    default: return effectId ? 'Efeito Especial' : 'Efeito Passivo';
  }
};

export const CardFooter: React.FC<{ card: CardType }> = ({ card }) => {
  return (
    <>
      {card.points ? (
        <div className={styles.effect}><Star size={16} fill="#fcd34d" color="#12131A" strokeWidth={2} /> {card.points} VP</div>
      ) : card.militaryPower ? (
        <div className={styles.effect}><ShieldAlert size={16} fill="#fca5a5" color="#12131A" strokeWidth={2} /> +{card.militaryPower} COMP</div>
      ) : card.color === 'Black' ? (
        <div className={styles.effect}><Zap size={16} fill="#fca5a5" color="#12131A" strokeWidth={2} /> Atacar Vizinhos</div>
      ) : card.providesResource ? (
        <div className={styles.effect}>
          {Object.entries(card.providesResource).map(([res, val]) => (
            <span key={res} style={{display:'flex', alignItems:'center', gap:2}}>{val} {getResourceIcon(res)}</span>
          ))}
        </div>
      ) : card.providesResourceChoice ? (
        <div className={styles.effect}>
           {card.providesResourceChoice.map(res => getResourceIcon(res)).reduce((prev, curr) => <>{prev} / {curr}</>)}
        </div>
      ) : card.symbols ? (
        <div className={styles.effect} style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {card.symbols.map((s, idx) => {
            switch (s) {
              case 'Consulting':
                return (
                  <span key={`${s}_${idx}`} style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#38bdf8', fontWeight: 800 }}>
                    <Briefcase size={16} fill="#38bdf8" color="#12131A" strokeWidth={2} /> Consultoria
                  </span>
                );
              case 'Technology':
                return (
                  <span key={`${s}_${idx}`} style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#c084fc', fontWeight: 800 }}>
                    <Laptop size={16} fill="#c084fc" color="#12131A" strokeWidth={2} /> Desenv.
                  </span>
                );
              case 'Knowledge':
                return (
                  <span key={`${s}_${idx}`} style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#4ade80', fontWeight: 800 }}>
                    <GraduationCap size={16} fill="#4ade80" color="#12131A" strokeWidth={2} /> Treinamento
                  </span>
                );
              default:
                return (
                  <span key={`${s}_${idx}`} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 800 }}>
                    <Brain size={16} fill="#10B981" color="#12131A" strokeWidth={2} /> {s}
                  </span>
                );
            }
          })}
        </div>
      ) : card.effectId === 'gain_5_coins' ? (
        <div className={styles.effect}>
          <Coins size={16} fill="#FBBF24" color="#12131A" strokeWidth={2} /> +5 Moedas
        </div>
      ) : card.effectId === 'wonder_l2_6' ? (
        <div className={styles.effect}>
          <Coins size={16} fill="#FBBF24" color="#12131A" strokeWidth={2} /> +9 Moedas
        </div>
      ) : card.effectId === 'gain_coins_per_brown_all' ? (
        <div className={styles.effect}>
          <Coins size={16} fill="#FBBF24" color="#12131A" strokeWidth={2} /> +1$ / Marrom (Todos)
        </div>
      ) : card.effectId === 'gain_coins_per_gray_all' ? (
        <div className={styles.effect}>
          <Coins size={16} fill="#FBBF24" color="#12131A" strokeWidth={2} /> +2$ / Cinza (Todos)
        </div>
      ) : card.effectId === 'points_and_coins_per_brown' ? (
        <div className={styles.effect} style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
          <Coins size={16} fill="#FBBF24" color="#12131A" strokeWidth={2} /> +1$
          <span style={{opacity: 0.5}}>|</span>
          <Star size={16} fill="#fcd34d" color="#12131A" strokeWidth={2} /> +1 VP / Marrom
        </div>
      ) : card.effectId === 'points_and_coins_per_yellow' ? (
        <div className={styles.effect} style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
          <Coins size={16} fill="#FBBF24" color="#12131A" strokeWidth={2} /> +1$
          <span style={{opacity: 0.5}}>|</span>
          <Star size={16} fill="#fcd34d" color="#12131A" strokeWidth={2} /> +1 VP / Amarela
        </div>
      ) : card.effectId === 'points_and_coins_per_red' ? (
        <div className={styles.effect} style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
          <Coins size={16} fill="#FBBF24" color="#12131A" strokeWidth={2} /> +1$
          <span style={{opacity: 0.5}}>|</span>
          <Star size={16} fill="#fcd34d" color="#12131A" strokeWidth={2} /> +1 VP / Vermelha
        </div>
      ) : card.effectId === 'points_and_coins_per_wonder' ? (
        <div className={styles.effect} style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
          <Coins size={16} fill="#FBBF24" color="#12131A" strokeWidth={2} /> +3$
          <span style={{opacity: 0.5}}>|</span>
          <Star size={16} fill="#fcd34d" color="#12131A" strokeWidth={2} /> +1 VP / Projeto
        </div>
      ) : (
        <div className={styles.effect}><Zap size={16} fill="#a855f7" color="#12131A" strokeWidth={2} /> {getEffectText(card.effectId)}</div>
      )}
    </>
  );
};

export const Card: React.FC<CardProps> = ({ card, onClick, selected, missingResources }) => {
  const colorClass = styles[`color${card.color}`];

  return (
    <div 
      className={`${styles.card} ${colorClass} ${selected ? styles.selected : ''}`} 
      onClick={onClick}
    >
      <div className={styles.header}>
        <div className={styles.name}>{card.name}</div>
        
        {/* Cost Badge */}
        {(card.cost.coins > 0 || Object.keys(card.cost.resources || {}).length > 0) && (
          <div className={styles.costBadge}>
            {card.cost.coins > 0 && (
              <div className={styles.costItem}>
                <Coins size={14} fill="#fcd34d" color="#12131A" strokeWidth={2} /> {card.cost.coins}
              </div>
            )}
            {card.cost.resources && Object.entries(card.cost.resources).map(([res, amount]) => {
              const isMissing = missingResources && (missingResources[res as ResourceType] || 0) > 0;
              return amount > 0 ? (
                <div
                  key={res}
                  className={styles.costItem}
                  style={isMissing ? {
                    color: '#f87171',
                    background: 'rgba(239,68,68,0.18)',
                    borderRadius: 4,
                    padding: '1px 4px',
                    fontWeight: 700,
                  } : undefined}
                >
                  {getResourceIcon(res)} {amount}
                </div>
              ) : null;
            })}
          </div>
        )}
      </div>

      <div className={styles.middle}>
        {getLargeIcon(card.color)}
      </div>

      <div className={styles.footer}>
        <CardFooter card={card} />
      </div>
    </div>
  );
};
