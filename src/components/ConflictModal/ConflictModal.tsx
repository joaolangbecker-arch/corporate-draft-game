import React, { useState, useEffect, useRef } from 'react';
import styles from './ConflictModal.module.css';
import { useGameStore } from '../../store/useGameStore';
import { Swords } from 'lucide-react';

const ResultCard = ({ name, power, netVP, isAttacker }: any) => {
  let outcomeText = '';
  let outcomeClass = '';

  if (netVP > 0) {
    outcomeText = isAttacker && netVP > 2 ? `Vitória Total (+${netVP} VP)` : `Vitória (+${netVP} VP)`;
    outcomeClass = styles.win;
  } else if (netVP < 0) {
    outcomeText = `Derrota (${netVP} VP)`;
    outcomeClass = styles.lose;
  } else {
    outcomeText = `Empate (0 VP)`;
    outcomeClass = styles.neutral;
  }

  return (
    <div className={styles.resultCard}>
      <h3>{name}</h3>
      <div className={styles.powerDisplay}>{power} COMP</div>
      <div className={`${styles.outcome} ${outcomeClass}`}>
        {outcomeText}
      </div>
    </div>
  );
};

export const ConflictModal: React.FC<{ onDismiss?: () => void }> = ({ onDismiss }) => {
  const { activeConflict, clearConflict, myId, players } = useGameStore();
  const conflictAcknowledged = useGameStore(s => (s as any).conflictAcknowledged as string[] || []);
  const [phase, setPhase] = useState<'intro' | 'clash' | 'results'>('intro');
  const [confirmed, setConfirmed] = useState(false);

  // Only reset phase when a truly NEW conflict starts (different attackerId)
  const prevAttackerRef = useRef<string | null>(null);
  useEffect(() => {
    const newAttacker = activeConflict?.attackerId ?? null;
    if (newAttacker && newAttacker !== prevAttackerRef.current) {
      setPhase('intro');
      setConfirmed(false);
    }
    prevAttackerRef.current = newAttacker;
  }, [activeConflict?.attackerId]);

  const handleDismiss = () => {
    setConfirmed(true);
    clearConflict();
    if (onDismiss) onDismiss();
  };

  if (!activeConflict) return null;

  const ribbonText = 
    phase === 'intro' ? 'CONFLITO!' : 
    phase === 'clash' ? 'COMBATE' : 
    'RESULTADO FINAL';

  return (
    <div className={styles.overlay}>
      <div className={`${styles.modal} ${styles[phase]}`}>
        {/* Ribbon Header */}
        <div className="ribbonContainer" style={{ top: '-18px' }}>
          <div className="ribbonLeft"></div>
          <div className="ribbonFoldLeft"></div>
          <div className="ribbonFront">{ribbonText}</div>
          <div className="ribbonFoldRight"></div>
          <div className="ribbonRight"></div>
        </div>

        {/* Intro Phase */}
        {phase === 'intro' && (
          <div className={styles.introScreen}>
            <h2 style={{ marginTop: '15px' }}>{activeConflict.attackerName} declarou Conflito Corporativo!</h2>
            <Swords size={96} className={styles.pulseIcon} color="#fca5a5" />
            <button className="chunkyBtn chunkyBtnRed" onClick={() => setPhase('clash')}>Ver Combate</button>
          </div>
        )}

        {/* Clash Phase */}
        {phase === 'clash' && (
          <div style={{display:'flex', flexDirection:'column', gap: 32, marginTop: '15px'}}>
            <div className={styles.clashScreen}>
              <div className={styles.fighter}>
                <div className={styles.fighterName}>{activeConflict.leftDefenderName}</div>
                <div className={styles.fighterPower}>{activeConflict.leftPower} COMP</div>
              </div>
              
              <div className={styles.vsText}>
                <Swords size={48} className={styles.shakeIcon} color="#ef4444" />
              </div>

              <div className={styles.fighterCenter}>
                <div className={styles.fighterName}>Atacante<br/>{activeConflict.attackerName}</div>
                <div className={styles.fighterPower}>{activeConflict.attackerPower} COMP</div>
              </div>

              <div className={styles.vsText}>
                <Swords size={48} className={styles.shakeIcon} color="#ef4444" />
              </div>

              <div className={styles.fighter}>
                <div className={styles.fighterName}>{activeConflict.rightDefenderName}</div>
                <div className={styles.fighterPower}>{activeConflict.rightPower} COMP</div>
              </div>
            </div>
            
            <button className="chunkyBtn chunkyBtnRed" style={{ alignSelf: 'center' }} onClick={() => setPhase('results')}>Ver Resultados</button>
          </div>
        )}

        {/* Results Phase */}
        {phase === 'results' && (
          <div className={styles.resultsScreen} style={{ marginTop: '15px' }}>
            <h2>Resultado do Conflito</h2>
            <div className={styles.resultsGrid}>
              <ResultCard 
                name={activeConflict.leftDefenderName} 
                power={activeConflict.leftPower} 
                netVP={activeConflict.leftNetVP}
                isAttacker={false}
              />
              <ResultCard 
                name={activeConflict.attackerName} 
                power={activeConflict.attackerPower} 
                netVP={activeConflict.attackerNetVP}
                isAttacker={true}
              />
              <ResultCard 
                name={activeConflict.rightDefenderName} 
                power={activeConflict.rightPower} 
                netVP={activeConflict.rightNetVP}
                isAttacker={false}
              />
            </div>
            <div style={{ marginTop: 12, color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 'bold' }}>
              {confirmed
                ? `✓ Você confirmou — aguardando outros...`
                : conflictAcknowledged.includes(myId || '')
                ? `✓ Você confirmou (${conflictAcknowledged.length}/${players.length})`
                : `${conflictAcknowledged.length}/${players.length} confirmaram`}
            </div>
            <button className="chunkyBtn chunkyBtnGold" onClick={handleDismiss}
              disabled={confirmed || conflictAcknowledged.includes(myId || '')}
              style={{ width: '320px', alignSelf: 'center', marginTop: '16px' }}
            >
              {confirmed || conflictAcknowledged.includes(myId || '') ? '✓ Aguardando outros...' : 'Confirmar e Passar o Turno'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
