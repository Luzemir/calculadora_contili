import { FC } from 'react';
import { useCalculatorStore } from '../../store/calculator-store';
import { AppMode } from '../../store/types';
import styles from './Display.module.css';

const Display: FC = () => {
    const { display, tapes, activeTapeId, calcMode, displayError } = useCalculatorStore();

    const activeTape = tapes.find(t => t.id === activeTapeId);
    const hasMemory = activeTape?.hasMemory || false;

    const modeClass = calcMode === AppMode.DATE ? styles.dateMode :
        calcMode === AppMode.TIME ? styles.timeMode : '';

    return (
        <div className={styles.displayContainer}>
            {hasMemory && <div className={styles.memoryIndicator}>M</div>}
            {calcMode !== AppMode.NORMAL && (
                <div className={styles.modeLabel}>
                    {calcMode === AppMode.DATE ? 'DATA' : 'HORA'}
                </div>
            )}
            <div
                className={`${styles.display} ${modeClass} ${displayError ? styles.errorMode : ''}`}
                role="status"
                aria-live="polite"
                aria-label={`Display: ${display}`}
            >
                {display}
            </div>
        </div>
    );
};

export default Display;
