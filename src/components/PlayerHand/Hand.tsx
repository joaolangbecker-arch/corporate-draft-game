import React, { useState, useRef, useEffect } from 'react';
import styles from './Hand.module.css';
import { Card as CardView } from '../CardView/Card';
import { Card as CardType, PlayerAction, Player, ResourceType } from '../../types/game.types';
import { Coins, Hammer, Trash2, Repeat } from 'lucide-react';
import { getMissingResources, getPlayerResources } from '../../utils/validatorLogic';

interface HandProps {
  currentPlayer: Player;
  leftNeighbor: Player;
  rightNeighbor: Player;
  cards: CardType[];
  onActionSubmit: (action: Omit<PlayerAction, 'playerId'>) => void;
  isFirstRound: boolean;
  addToast: (value: string, type: 'coin' | 'point') => void;
}

type CardAnimState = 'idle' | 'building' | 'slidingOut';
type EntryAnim = 'none' | 'fromLeft' | 'fromDeck';

export const Hand: React.FC<HandProps> = ({
  currentPlayer, leftNeighbor, rightNeighbor, cards, onActionSubmit, isFirstRound, addToast
}) => {
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [animState, setAnimState] = useState<CardAnimState>('idle');
  const [buildingCardId, setBuildingCardId] = useState<string | null>(null);
  const [tradeModalOpen, setTradeModalOpen] = useState(false);
  const [showWaiting, setShowWaiting] = useState(false);

  // Track card IDs to detect new round
  const prevCardIds = useRef<string[]>([]);
  const [entryAnims, setEntryAnims] = useState<Record<string, EntryAnim>>({});

  useEffect(() => {
    const currentIds = cards.map(c => c.id);
    const prevIds = prevCardIds.current;

    if (prevIds.length > 0 && currentIds.length > 0) {
      // More than 1 card changed → it's a new hand from rotation
      const changedCount = currentIds.filter(id => !prevIds.includes(id)).length;
      if (changedCount >= 3) {
        const anims: Record<string, EntryAnim> = {};
        currentIds.forEach((id, idx) => {
          // Last card is the newly drawn one; rest come from left
          anims[id] = idx === currentIds.length - 1 && !isFirstRound ? 'fromDeck' : 'fromLeft';
        });
        setEntryAnims(anims);
        setShowWaiting(false);
        setAnimState('idle');
        setBuildingCardId(null);
        setSelectedCardId(null);

        // Clear entry animations after they finish
        setTimeout(() => setEntryAnims({}), 700);
      }
    }
    prevCardIds.current = currentIds;
  }, [cards]);

  const selectedCard = cards.find(c => c.id === selectedCardId);
  const isDuplicate = selectedCard ? currentPlayer.tableau.some(c => c.name === selectedCard.name) : false;
  const isInsufficientCoins = selectedCard ? currentPlayer.coins < (selectedCard.cost.coins || 0) : false;
  const missing = selectedCard ? getMissingResources(currentPlayer, selectedCard) : null;
  const isMissingNative = missing !== null && Object.keys(missing).length > 0;
  const buildAllowed = missing !== null && !isMissingNative;

  // Trade check
  let canTrade = false;
  let tradeDetails: PlayerAction['tradeDetails'] = undefined;
  const hasLeftDiscount = currentPlayer.tableau.some(c => c.effectId === 'trade_left_discount');
  const hasRightDiscount = currentPlayer.tableau.some(c => c.effectId === 'trade_right_discount');

  if (isMissingNative) {
    const leftRes = getPlayerResources(leftNeighbor);
    const rightRes = getPlayerResources(rightNeighbor);
    let stillMissing = false;
    let buyFromLeft: Record<string, number> = {};
    let buyFromRight: Record<string, number> = {};

    for (const [resStr, amount] of Object.entries(missing)) {
      let needed = amount as number;
      const r = resStr as ResourceType;
      const leftHas = leftRes[r] || 0;
      const rightHas = rightRes[r] || 0;

      if (rightHas >= needed) { buyFromRight[r] = needed; needed = 0; }
      else if (leftHas >= needed) { buyFromLeft[r] = needed; needed = 0; }
      else if (leftHas + rightHas >= needed) {
        buyFromRight[r] = rightHas; buyFromLeft[r] = needed - rightHas; needed = 0;
      } else { stillMissing = true; }
    }

    if (!stillMissing) {
      let leftCost = 0, rightCost = 0;
      Object.values(buyFromLeft).forEach(a => leftCost += (a as number) * (hasLeftDiscount ? 1 : 2));
      Object.values(buyFromRight).forEach(a => rightCost += (a as number) * (hasRightDiscount ? 1 : 2));
      const totalTradeCost = leftCost + rightCost;
      const nativeCoinCost = selectedCard?.cost.coins || 0;
      if (currentPlayer.coins >= totalTradeCost + nativeCoinCost) {
        canTrade = true;
        tradeDetails = { buyFromLeft, buyFromRight };
      }
    }
  }

  const handleAction = (actionType: PlayerAction['actionType']) => {
    if (!selectedCardId || animState !== 'idle') return;
    const card = cards.find(c => c.id === selectedCardId);
    const cardIdSnapshot = selectedCardId;

    // ── Fire toasts immediately ──────────────────────────────────────────
    if (card) {
      if (actionType === 'DISCARD_FOR_COINS') {
        addToast('+3 moedas', 'coin');
      } else {
        // Direct points
        if (card.points && card.points > 0) addToast(`+${card.points} VP`, 'point');

        // Immediate coin effects
        const eff = card.effectId;
        const leftT = leftNeighbor.tableau;
        const rightT = rightNeighbor.tableau;
        const myT = currentPlayer.tableau;
        const myP = currentPlayer.projects;

        if (eff === 'gain_5_coins') addToast('+5 moedas', 'coin');
        else if (eff === 'wonder_l2_6') addToast('+9 moedas', 'coin');
        else if (eff === 'gain_coins_per_brown_all') {
          const count = myT.filter(c => c.color === 'Brown').length
            + leftT.filter(c => c.color === 'Brown').length
            + rightT.filter(c => c.color === 'Brown').length;
          if (count > 0) addToast(`+${count} moedas`, 'coin');
        } else if (eff === 'gain_coins_per_gray_all') {
          const count = (myT.filter(c => c.color === 'Gray').length
            + leftT.filter(c => c.color === 'Gray').length
            + rightT.filter(c => c.color === 'Gray').length) * 2;
          if (count > 0) addToast(`+${count} moedas`, 'coin');
        } else if (eff === 'points_and_coins_per_brown') {
          const n = myT.filter(c => c.color === 'Brown').length;
          if (n > 0) { addToast(`+${n} moedas`, 'coin'); addToast(`+${n} VP garantido`, 'point'); }
        } else if (eff === 'points_and_coins_per_yellow') {
          const n = myT.filter(c => c.color === 'Yellow').length;
          if (n > 0) { addToast(`+${n} moedas`, 'coin'); addToast(`+${n} VP garantido`, 'point'); }
        } else if (eff === 'points_and_coins_per_red') {
          const n = myT.filter(c => c.color === 'Red').length;
          if (n > 0) { addToast(`+${n} moedas`, 'coin'); addToast(`+${n} VP garantido`, 'point'); }
        } else if (eff === 'points_and_coins_per_wonder') {
          const n = myP.length;
          if (n > 0) { addToast(`+${n * 3} moedas`, 'coin'); addToast(`+${n} VP garantido`, 'point'); }
        } else if (eff === 'guild_brown_cards') {
          addToast('+1 VP p/ Marrom vizinha ao final', 'point');
        } else if (eff === 'guild_gray_cards') {
          addToast('+2 VP p/ Cinza vizinha ao final', 'point');
        } else if (eff === 'guild_blue_cards') {
          addToast('+1 VP p/ Azul vizinha ao final', 'point');
        } else if (eff === 'guild_red_cards') {
          addToast('+1 VP p/ Vermelha vizinha ao final', 'point');
        } else if (eff === 'guild_self_production') {
          addToast('+1 VP p/ Amarela/Azul/Verde sua ao final', 'point');
        }
      }
    }
    // ────────────────────────────────────────────────────────────────────

    // Phase 1: selected card flies up
    setBuildingCardId(cardIdSnapshot);
    setAnimState('building');
    setSelectedCardId(null);

    // Phase 2 (300ms later): remaining cards slide right
    setTimeout(() => setAnimState('slidingOut'), 320);

    // Phase 3 (750ms): submit action and show waiting screen with fade-in
    setTimeout(() => {
      onActionSubmit({
        actionType,
        cardId: cardIdSnapshot,
        tradeDetails: canTrade ? tradeDetails : undefined,
      });
      setBuildingCardId(null);
      setAnimState('idle');
      setShowWaiting(true);
    }, 750);
  };

  if (showWaiting) {
    return (
      <div className={styles.handContainer}>
        <div className={styles.waitingBox}>
          <h2>⏳ Aguardando outros jogadores...</h2>
          <p style={{ color: '#9ca3af', marginTop: 8 }}>Sua jogada foi enviada!</p>
        </div>
      </div>
    );
  }

  if (cards.length === 0) return (
    <div className={styles.handContainer}>
      <div className={styles.waitingBox}><p>Sem cartas na mão...</p></div>
    </div>
  );

  const cardCount = cards.length;

  return (
    <div className={`${styles.handContainer} ${styles.floatingHand}`}>
      <div className={styles.cardsWrapper}>
        {cards.map((card, idx) => {
          const cardMissing = getMissingResources(currentPlayer, card);
          const missingRes = cardMissing && Object.keys(cardMissing).length > 0 ? cardMissing : undefined;

          const isBuilding = buildingCardId === card.id;
          const isSliding = animState === 'slidingOut' && !isBuilding;
          const entry = entryAnims[card.id];

          // Fanning calculations
          const angle = (idx - (cardCount - 1) / 2) * 6; // 6 degrees increments
          const translateY = Math.abs(idx - (cardCount - 1) / 2) * 4; // vertical arc offset

          // Stagger delays for entry animations
          const enterDelay = entry === 'fromLeft' ? `${idx * 80}ms`
            : entry === 'fromDeck' ? `${(idx) * 80 + 120}ms`
            : '0ms';

          const animClass = isBuilding ? styles.buildingCard
            : isSliding ? styles.slidingOutCard
            : entry === 'fromLeft' ? styles.enterFromLeft
            : entry === 'fromDeck' ? styles.enterFromDeck
            : undefined;

          return (
            <div
              key={card.id}
              className={`${styles.cardItem} ${animClass || ''}`}
              style={{ 
                '--angle': `${angle}deg`, 
                '--translate-y': `${translateY}px`,
                animationDelay: entry !== 'none' && entry ? enterDelay : undefined
              } as React.CSSProperties}
            >
              <CardView
                card={card}
                selected={selectedCardId === card.id}
                onClick={() => animState === 'idle' && !isBuilding && setSelectedCardId(card.id)}
                missingResources={missingRes}
              />
            </div>
          );
        })}
      </div>

      {selectedCard && animState === 'idle' && (
        <div className={styles.actions}>
          <button
            className="chunkyBtn chunkyBtnGreen"
            disabled={!buildAllowed && !canTrade}
            onClick={() => {
              if (canTrade) setTradeModalOpen(true);
              else handleAction('BUILD_CARD');
            }}
          >
            {canTrade ? (
              <><Repeat size={18} /> Negociar & {selectedCard.color === 'Wonder' ? 'Construir Projeto' : 'Construir'}</>
            ) : buildAllowed ? (
              <><Hammer size={18} /> {selectedCard.color === 'Wonder' ? 'Construir Projeto' : 'Construir Carta'}</>
            ) : isDuplicate ? (
              <><Hammer size={18} /> Já construído</>
            ) : isInsufficientCoins ? (
              <><Hammer size={18} /> Moedas insuficientes</>
            ) : (
              <><Hammer size={18} /> Recursos insuficientes</>
            )}
          </button>

          <button
            className="chunkyBtn chunkyBtnRed"
            onClick={() => handleAction('DISCARD_FOR_COINS')}
          >
            <Trash2 size={18} /> Vender (+3 <Coins size={14} style={{ display: 'inline' }} />)
          </button>
        </div>
      )}

      {tradeModalOpen && tradeDetails && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            {/* Modal Folded Ribbon */}
            <div className="ribbonContainer" style={{ top: '-18px' }}>
              <div className="ribbonLeft"></div>
              <div className="ribbonFoldLeft"></div>
              <div className="ribbonFront">COMÉRCIO</div>
              <div className="ribbonFoldRight"></div>
              <div className="ribbonRight"></div>
            </div>

            <h3>Transação Comercial</h3>
            <p>Para construir <strong>{selectedCard?.name}</strong>, você alugará recursos dos seus vizinhos:</p>
            <ul className={styles.modalList}>
              {Object.entries(tradeDetails.buyFromLeft).map(([res, qty]) => (
                <li key={res}>
                  Pagando <span style={{ color: '#fcd34d' }}>{(qty as number) * (hasLeftDiscount ? 1 : 2)} <Coins size={14} style={{ display: 'inline' }} /></span>{' '}
                  para <strong>{leftNeighbor.name}</strong> (Esquerda) por {qty}x {res}
                </li>
              ))}
              {Object.entries(tradeDetails.buyFromRight).map(([res, qty]) => (
                <li key={res}>
                  Pagando <span style={{ color: '#fcd34d' }}>{(qty as number) * (hasRightDiscount ? 1 : 2)} <Coins size={14} style={{ display: 'inline' }} /></span>{' '}
                  para <strong>{rightNeighbor.name}</strong> (Direita) por {qty}x {res}
                </li>
              ))}
            </ul>
            <p className={styles.ruleReminder}>
              * Você está alugando o recurso do vizinho apenas para esta construção. Ele não perde o recurso permanentemente.
            </p>
            <div className={styles.modalActions}>
              <button className="chunkyBtn chunkyBtnGray" onClick={() => setTradeModalOpen(false)}>Cancelar</button>
              <button className="chunkyBtn chunkyBtnGold" onClick={() => { setTradeModalOpen(false); handleAction('BUILD_CARD'); }}>
                Confirmar Transação
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
