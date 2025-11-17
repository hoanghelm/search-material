import React from 'react';
import styles from './BackgroundShips.module.scss';

export const BackgroundShips: React.FC = () => {
  return (
    <div className={styles.background}>
      <img
        src="/resources/images/background.svg"
        alt=""
        className={styles.backgroundImage}
      />
    </div>
  );
};
