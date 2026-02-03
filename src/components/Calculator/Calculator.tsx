import { FC } from 'react';
import Header from '../Header/Header';
import Display from '../Display/Display';
import Keypad from '../Keypad/Keypad';
import Tape from '../Tape/Tape';
import { useCalculatorStore } from '../../store/calculator-store';
import { AppState } from '../../store/types';
import useKeyboard from '../../hooks/useKeyboard';
import styles from './Calculator.module.css';

const Calculator: FC = () => {
    // Setup keyboard shortcuts
    useKeyboard();
    const isCompactMode = useCalculatorStore((state: AppState) => state.isCompactMode);

    return (
        <div className={`${styles.calculator} ${isCompactMode ? styles.compact : ''}`}>
            <div className={styles.main}>
                <Header />
                <div className={styles.content}>
                    {isCompactMode ? (
                        <div className={styles.compactPanel}>
                            <Display />
                            <Tape />
                        </div>
                    ) : (
                        <>
                            <Tape />
                            <div className={styles.calculatorPanel}>
                                <Display />
                                <Keypad />
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Calculator;
