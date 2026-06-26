import React, { useEffect, useState, useRef } from 'react';
import styles from './ScoreAnimated.module.css';

interface Props {
  value: number | string;
}

export const ScoreAnimated: React.FC<Props> = ({ value }) => {
  const [animating, setAnimating] = useState(false);
  const prevValue = useRef(value);

  useEffect(() => {
    if (value !== prevValue.current) {
      setAnimating(true);
      const timer = setTimeout(() => setAnimating(false), 600);
      prevValue.current = value;
      return () => clearTimeout(timer);
    }
  }, [value]);

  return (
    <span className={`${styles.scoreWrapper} ${animating ? styles.animating : ''}`}>
      {value}
    </span>
  );
};
