import { FC, lazy, Suspense, useState, useEffect, useCallback } from 'react';
import Header from '../Header/Header';
import Display from '../Display/Display';
import Keypad from '../Keypad/Keypad';
import Tape from '../Tape/Tape';
import ShortcutsModal from '../ShortcutsModal/ShortcutsModal';
const FinancialSidebar = lazy(() => import('../FinancialSidebar/FinancialSidebar'));
import { useCalculatorStore } from '../../store/calculator-store';
import { AppState } from '../../store/types';
import useKeyboard from '../../hooks/useKeyboard';
import styles from './Calculator.module.css';

const Calculator: FC = () => {
    useKeyboard();
    const isCompactMode = useCalculatorStore((state: AppState) => state.isCompactMode);
    const showFinancialSidebar = useCalculatorStore((state: AppState) => state.showFinancialSidebar);
    const [showShortcuts, setShowShortcuts] = useState(false);

    const handleF1 = useCallback((e: KeyboardEvent) => {
        if (e.key === 'F1') {
            e.preventDefault();
            setShowShortcuts(prev => !prev);
        }
    }, []);

    useEffect(() => {
        window.addEventListener('keydown', handleF1);
        return () => window.removeEventListener('keydown', handleF1);
    }, [handleF1]);

    return (
        <div className={`${styles.calculator} ${isCompactMode ? styles.compact : ''}`}>
            <div className={styles.main}>
                <Header onShowShortcuts={() => setShowShortcuts(true)} />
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
                            {showFinancialSidebar && (
                                <Suspense fallback={null}>
                                    <FinancialSidebar />
                                </Suspense>
                            )}
                        </>
                    )}
                </div>
            </div>
            <ShortcutsModal isOpen={showShortcuts} onClose={() => setShowShortcuts(false)} />
        </div>
    );
};

export default Calculator;
