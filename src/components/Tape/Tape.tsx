import { FC, useEffect, useRef } from 'react';
import { useCalculatorStore } from '../../store/calculator-store';
import { exportTapeToPDF } from '../../utils/pdf-generator';
import styles from './Tape.module.css';

const Tape: FC = () => {
    const tape = useCalculatorStore((state) => state.tape);
    const keepHistory = useCalculatorStore((state) => state.keepHistory);
    const clearTape = useCalculatorStore((state) => state.clearTape);
    const toggleKeepHistory = useCalculatorStore((state) => state.toggleKeepHistory);
    const skipLine = useCalculatorStore((state) => state.skipLine);
    const tapeContentRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to bottom on new entries
    useEffect(() => {
        if (tapeContentRef.current) {
            tapeContentRef.current.scrollTop = tapeContentRef.current.scrollHeight;
        }
    }, [tape]);

    const handleExportPDF = () => {
        if (tape.length > 0) {
            exportTapeToPDF(tape);
        }
    };

    const isNegative = (value: string) => {
        const cleanValue = value.replace(/\./g, '').replace(/,/g, '.').trim();
        return parseFloat(cleanValue) < 0;
    };

    return (
        <div className={styles.tapeContainer}>
            <div className={styles.tapeHeader}>
                <span className={styles.title}>FITA</span>
                <div className={styles.actions}>
                    <button
                        className={`${styles.actionBtn} ${keepHistory ? styles.active : styles.dimmed}`}
                        onClick={toggleKeepHistory}
                        title={keepHistory ? "Histórico: Mantendo (Ctrl+H)" : "Histórico: Limpando (Ctrl+H)"}
                    >
                        💾
                    </button>
                    <button
                        className={styles.actionBtn}
                        onClick={skipLine}
                        title="Saltar linha (Seta Baixo)"
                    >
                        ⬇️
                    </button>
                    <button
                        className={styles.actionBtn}
                        onClick={clearTape}
                        disabled={tape.length === 0}
                        title="Limpar fita (Ctrl+Esc)"
                    >
                        🗑️
                    </button>
                    <button
                        className={styles.actionBtn}
                        onClick={handleExportPDF}
                        disabled={tape.length === 0}
                        title="Exportar PDF (Ctrl+P)"
                    >
                        📄
                    </button>
                </div>
            </div>

            <div className={styles.tapeContent} ref={tapeContentRef}>
                {tape.length === 0 ? (
                    <div className={styles.emptyState}>Sem registros</div>
                ) : (
                    <div className={styles.entries}>
                        {tape.map((entry) => {
                            if (entry.isSeparator) {
                                return <div key={entry.id} className={styles.separator} />;
                            }
                            if (!entry.value && !entry.symbol) {
                                return <div key={entry.id} className={styles.jump} />;
                            }
                            return (
                                <div
                                    key={entry.id}
                                    className={`${styles.entry} ${isNegative(entry.value) ? styles.negative : ''} ${entry.isMemory ? styles.memory : ''}`}
                                >
                                    <span className={styles.value}>{entry.value}</span>
                                    <span className={styles.symbol}>{entry.symbol}</span>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div >
    );
};

export default Tape;
