import { FC, useState } from 'react';
import { useCalculatorStore } from '../../store/calculator-store';
import styles from './Header.module.css';

interface HeaderProps {
    onShowShortcuts?: () => void;
}

const Header: FC<HeaderProps> = ({ onShowShortcuts }) => {
    const theme = useCalculatorStore((state) => state.theme);
    const alwaysOnTop = useCalculatorStore((state) => state.alwaysOnTop);
    const decimalPlaces = useCalculatorStore((state) => state.decimalPlaces);
    const isCompactMode = useCalculatorStore((state) => state.isCompactMode);
    const taxRate = useCalculatorStore((state) => state.taxRate);
    const toggleTheme = useCalculatorStore((state) => state.toggleTheme);
    const toggleAlwaysOnTop = useCalculatorStore((state) => state.toggleAlwaysOnTop);
    const toggleCompactMode = useCalculatorStore((state) => state.toggleCompactMode);
    const setDecimalPlaces = useCalculatorStore((state) => state.setDecimalPlaces);
    const setTaxRate = useCalculatorStore((state) => state.setTaxRate);

    const [localTax, setLocalTax] = useState(taxRate > 0 ? taxRate.toString().replace('.', ',') : '');

    const handleTaxBlur = () => {
        const parsed = parseFloat(localTax.replace(',', '.'));
        const rate = isNaN(parsed) ? 0 : parsed;
        setTaxRate(rate);
        if (rate === 0) setLocalTax('');
        else setLocalTax(rate.toString().replace('.', ','));
    };

    return (
        <header className={styles.header}>
            <div className={styles.logo}>
                <span className={styles.logoText}>CONTILI</span>
                <span className={styles.tagline}>Calculadora de Mesa</span>
            </div>

            <div className={styles.controls}>
                <div className={styles.decimalSelector}>
                    <span className={styles.decimalLabel}>Dec:</span>
                    <select
                        className={styles.select}
                        value={decimalPlaces === null ? 'float' : decimalPlaces}
                        onChange={(e) => {
                            const val = e.target.value;
                            setDecimalPlaces(val === 'float' ? null : parseInt(val));
                        }}
                    >
                        <option value="0">0</option>
                        <option value="1">1</option>
                        <option value="2">2</option>
                        <option value="3">3</option>
                        <option value="4">4</option>
                        <option value="5">5</option>
                        <option value="6">6</option>
                        <option value="float">F</option>
                    </select>
                </div>

                <div className={styles.taxSelector}>
                    <span className={styles.taxLabel}>Tax:</span>
                    <input
                        type="text"
                        className={styles.taxInput}
                        value={localTax}
                        onChange={(e) => setLocalTax(e.target.value.replace(/[^\d,.\-]/g, ''))}
                        onBlur={handleTaxBlur}
                        onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
                        placeholder="0"
                    />
                    <span className={styles.taxUnit}>%</span>
                </div>

                <button
                    className={`${styles.btn} ${alwaysOnTop ? styles.active : ''}`}
                    onClick={toggleAlwaysOnTop}
                    title="Manter sempre visível"
                    aria-label="Manter sempre visível"
                >
                    📌
                </button>

                <button
                    className={`${styles.btn} ${isCompactMode ? styles.active : ''}`}
                    onClick={toggleCompactMode}
                    title={isCompactMode ? "Mostrar Teclado" : "Minimizar (Modo Compacto)"}
                    aria-label={isCompactMode ? "Mostrar Teclado" : "Minimizar"}
                >
                    {isCompactMode ? '⌨️' : '➖'}
                </button>

                <button
                    className={styles.btn}
                    onClick={toggleTheme}
                    title={`Tema ${theme === 'light' ? 'escuro' : 'claro'}`}
                    aria-label={`Tema ${theme === 'light' ? 'escuro' : 'claro'}`}
                >
                    {theme === 'light' ? '🌙' : '☀️'}
                </button>

                {onShowShortcuts && (
                    <button
                        className={styles.btn}
                        onClick={onShowShortcuts}
                        title="Atalhos de teclado (F1)"
                        aria-label="Atalhos de teclado"
                    >
                        ❓
                    </button>
                )}
            </div>
        </header>
    );
};

export default Header;
