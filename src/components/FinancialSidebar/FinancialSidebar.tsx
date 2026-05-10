import { FC, useRef, useState, useEffect } from 'react';
import { useCalculatorStore } from '../../store/calculator-store';
import { FinancialState } from '../../store/types';
import { formatDisplay, parseDisplayValue } from '../../core/formatter';
import styles from './FinancialSidebar.module.css';

const FinancialSidebar: FC = () => {
    const { financialState, setFinancialValue, calculateFinancial, clearFinancial } = useCalculatorStore();

    // Local state for each field to allow fluid typing
    const [localState, setLocalState] = useState<Record<keyof FinancialState, string>>({
        n: '',
        i: '',
        pv: '',
        pmt: '',
        fv: ''
    });

    // Track focused field to prevent store-to-local sync while typing
    const [focusedField, setFocusedField] = useState<keyof FinancialState | null>(null);

    // Sync local state when store changes, but NOT for the focused field
    useEffect(() => {
        const newState = { ...localState };
        let hasChanges = false;

        Object.keys(financialState).forEach((k) => {
            const key = k as keyof FinancialState;
            if (focusedField !== key) {
                const val = financialState[key];
                let formatted = '';
                if (val !== 0) {
                    formatted = key === 'n' ? Math.round(val).toString() : formatDisplay(val, 2);
                }

                if (newState[key] !== formatted) {
                    newState[key] = formatted;
                    hasChanges = true;
                }
            }
        });

        if (hasChanges) {
            setLocalState(newState);
        }
    }, [financialState, focusedField]);

    const nRef = useRef<HTMLInputElement>(null);
    const iRef = useRef<HTMLInputElement>(null);
    const pvRef = useRef<HTMLInputElement>(null);
    const pmtRef = useRef<HTMLInputElement>(null);
    const fvRef = useRef<HTMLInputElement>(null);

    const fieldRefs: Record<keyof FinancialState, React.RefObject<HTMLInputElement | null>> = {
        n: nRef,
        i: iRef,
        pv: pvRef,
        pmt: pmtRef,
        fv: fvRef
    };

    const order: (keyof FinancialState)[] = ['n', 'i', 'pv', 'pmt', 'fv'];

    const handleLocalChange = (key: keyof FinancialState, value: string) => {
        // Permitir digitação livre de números, pontos, vírgulas e sinais
        const validValue = value.replace(/[^\d,.-]/g, '');
        setLocalState(prev => ({ ...prev, [key]: validValue }));
    };

    const syncToStore = (key: keyof FinancialState) => {
        const value = localState[key];
        const num = parseDisplayValue(value);
        setFinancialValue(key, num);
    };

    const handleFocus = (key: keyof FinancialState) => {
        setFocusedField(key);
    };

    const handleBlur = (key: keyof FinancialState) => {
        syncToStore(key);
        setFocusedField(null);
    };

    const handleCalculate = (key: keyof FinancialState) => {
        // Sincroniza o campo focado atual antes de calcular
        if (focusedField) {
            syncToStore(focusedField);
        }
        calculateFinancial(key);
    };

    const handleKeyDown = (e: React.KeyboardEvent, currentKey: keyof FinancialState) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            const currentIndex = order.indexOf(currentKey);
            const nextKey = order[currentIndex + 1];
            if (nextKey) {
                fieldRefs[nextKey].current?.focus();
                fieldRefs[nextKey].current?.select();
            } else {
                fieldRefs[currentKey].current?.blur();
            }
        } else if (e.key === 'Escape') {
            clearFinancial();
        }
    };

    const renderInput = (label: string, key: keyof FinancialState, tooltip: string) => (
        <div className={styles.inputGroup} title={tooltip}>
            <label className={styles.label}>{label}</label>
            <div className={styles.inputContainer}>
                <input
                    ref={fieldRefs[key] as React.RefObject<HTMLInputElement>}
                    type="text"
                    value={localState[key]}
                    onChange={(e) => handleLocalChange(key, e.target.value)}
                    onFocus={() => handleFocus(key)}
                    onBlur={() => handleBlur(key)}
                    onKeyDown={(e) => handleKeyDown(e, key)}
                    className={styles.input}
                    placeholder={key === 'n' ? "0" : "0,00"}
                />
                <button
                    className={styles.calcBtn}
                    onClick={() => handleCalculate(key)}
                    title={`Calcular ${label}`}
                >
                    CALC
                </button>
            </div>
        </div>
    );

    return (
        <div className={styles.sidebar}>
            <div className={styles.header}>
                <span className={styles.title}>FINANCEIRO</span>
                <button
                    className={styles.clearAllBtn}
                    onClick={clearFinancial}
                    title="Limpar todos os campos (Esc)"
                >
                    LIMPAR
                </button>
            </div>
            <div className={styles.content}>
                {renderInput('N (Períodos)', 'n', 'Número de períodos (ex: meses)')}
                {renderInput('i (Taxa %)', 'i', 'Taxa de juros por período')}
                {renderInput('PV (Atual)', 'pv', 'Valor Presente')}
                {renderInput('PMT (Parcela)', 'pmt', 'Valor da Prestação')}
                {renderInput('FV (Futuro)', 'fv', 'Valor Futuro')}
            </div>
            <div className={styles.footer}>
                <p className={styles.info}>Enter: Próximo campo | Esc: Limpar tudo</p>
                <p className={styles.info}>Clique em CALC para encontrar o valor desejado.</p>
            </div>
        </div>
    );
};

export default FinancialSidebar;
