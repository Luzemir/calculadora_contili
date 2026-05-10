import { FC, useEffect, useRef, useState } from 'react';
import { useCalculatorStore } from '../../store/calculator-store';
import { exportTapeToPDF } from '../../utils/pdf-generator';
import styles from './Tape.module.css';

const Tape: FC = () => {
    const {
        tapes,
        activeTapeId,
        keepHistory,
        clearTape,
        toggleKeepHistory,
        skipLine,
        addTape,
        switchTape,
        deleteTape,
        renameTape,
        updateEntryComment
    } = useCalculatorStore();

    const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
    const [editingTapeId, setEditingTapeId] = useState<string | null>(null);
    const tapeContentRef = useRef<HTMLDivElement>(null);

    const activeTape = tapes.find(t => t.id === activeTapeId);
    const tapeEntries = activeTape?.entries || [];

    useEffect(() => {
        if (tapeContentRef.current) {
            tapeContentRef.current.scrollTop = tapeContentRef.current.scrollHeight;
        }
    }, [tapeEntries]);

    const handleExportPDF = () => {
        if (tapeEntries.length > 0) {
            exportTapeToPDF(tapeEntries);
        }
    };

    const isNegative = (value: string) => {
        const cleanValue = value.replace(/\./g, '').replace(/,/g, '.').trim();
        const num = parseFloat(cleanValue);
        return !isNaN(num) && num < 0;
    };

    return (
        <div className={styles.tapeContainer}>
            {/* Multi-Tape Tabs */}
            <div className={styles.tabsContainer}>
                {tapes.map(tape => (
                    <div
                        key={tape.id}
                        className={`${styles.tab} ${tape.id === activeTapeId ? styles.activeTab : ''}`}
                        onClick={() => switchTape(tape.id)}
                    >
                        {editingTapeId === tape.id ? (
                            <input
                                autoFocus
                                className={styles.tabInput}
                                defaultValue={tape.name}
                                onBlur={(e) => {
                                    renameTape(tape.id, e.target.value);
                                    setEditingTapeId(null);
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        renameTape(tape.id, e.currentTarget.value);
                                        setEditingTapeId(null);
                                    }
                                }}
                            />
                        ) : (
                            <span onDoubleClick={() => setEditingTapeId(tape.id)}>{tape.name}</span>
                        )}
                        {tapes.length > 1 && (
                            <button
                                className={styles.closeTab}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    deleteTape(tape.id);
                                }}
                            >
                                ×
                            </button>
                        )}
                    </div>
                ))}
                <button className={styles.addTab} onClick={() => addTape()} title="Nova Fita">+</button>
            </div>

            <div className={styles.tapeHeader}>
                <span className={styles.title}>FITA</span>
                <div className={styles.actions}>
                    <button
                        className={`${styles.actionBtn} ${keepHistory ? styles.active : styles.dimmed}`}
                        onClick={toggleKeepHistory}
                        title={keepHistory ? "Histórico: Mantendo" : "Histórico: Limpando"}
                    >
                        💾
                    </button>
                    <button
                        className={styles.actionBtn}
                        onClick={skipLine}
                        title="Saltar linha"
                    >
                        ⬇️
                    </button>
                    <button
                        className={`${styles.actionBtn} ${styles.btnClear}`}
                        onClick={clearTape}
                        disabled={tapeEntries.length === 0}
                        title="Limpar fita"
                    >
                        🗑️
                    </button>
                    <button
                        className={`${styles.actionBtn} ${styles.btnPDF}`}
                        onClick={handleExportPDF}
                        disabled={tapeEntries.length === 0}
                        title="Exportar PDF"
                    >
                        📄
                    </button>
                </div>
            </div>

            <div className={styles.tapeContent} ref={tapeContentRef}>
                {tapeEntries.length === 0 ? (
                    <div className={styles.emptyState}>Sem registros</div>
                ) : (
                    <div className={styles.entries}>
                        {tapeEntries.map((entry) => {
                            if (entry.isSeparator) {
                                return <div key={entry.id} className={styles.separator} />;
                            }
                            if (!entry.value && !entry.symbol) {
                                return <div key={entry.id} className={styles.jump} />;
                            }
                            return (
                                <div
                                    key={entry.id}
                                    className={`${styles.entry} ${isNegative(entry.value) ? styles.negative : ''} ${entry.isMemory ? styles.memory : ''} ${entry.symbol === 'C*' ? styles.cancelled : ''}`}
                                >
                                    <div className={styles.entryData}>
                                        {editingCommentId === entry.id ? (
                                            <input
                                                autoFocus
                                                className={styles.commentInput}
                                                defaultValue={entry.comment}
                                                onBlur={(e) => {
                                                    updateEntryComment(entry.id, e.target.value);
                                                    setEditingCommentId(null);
                                                }}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') {
                                                        updateEntryComment(entry.id, e.currentTarget.value);
                                                        setEditingCommentId(null);
                                                    }
                                                }}
                                            />
                                        ) : (
                                            <span
                                                className={styles.comment}
                                                onDoubleClick={() => setEditingCommentId(entry.id)}
                                                title="Clique duplo para comentar"
                                            >
                                                {entry.comment || (entry.value ? '...' : '')}
                                            </span>
                                        )}
                                        <span className={styles.value}>{entry.value}</span>
                                    </div>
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
