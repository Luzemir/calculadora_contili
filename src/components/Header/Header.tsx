import { FC } from 'react';
import { useCalculatorStore } from '../../store/calculator-store';
import styles from './Header.module.css';

const Header: FC = () => {
    const theme = useCalculatorStore((state) => state.theme);
    const alwaysOnTop = useCalculatorStore((state) => state.alwaysOnTop);
    const decimalPlaces = useCalculatorStore((state) => state.decimalPlaces);
    const isCompactMode = useCalculatorStore((state) => state.isCompactMode);
    const toggleTheme = useCalculatorStore((state) => state.toggleTheme);
    const toggleAlwaysOnTop = useCalculatorStore((state) => state.toggleAlwaysOnTop);
    const toggleCompactMode = useCalculatorStore((state) => state.toggleCompactMode);
    const setDecimalPlaces = useCalculatorStore((state) => state.setDecimalPlaces);

    return (
        <header className={styles.header}>
            <div className={styles.logo}>
                <span className={styles.logoText}>CONTILI</span>
                <span className={styles.tagline}>Calculadora de Mesa</span>
            </div>

            <div className={styles.controls}>
                <div className={styles.decimalSelector}>
                    <span className={styles.decimalLabel}>Decimais:</span>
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

                <button
                    className={`${styles.btn} ${alwaysOnTop ? styles.active : ''}`}
                    onClick={toggleAlwaysOnTop}
                    title="Manter sempre visível"
                >
                    📌
                </button>

                <button
                    className={`${styles.btn} ${isCompactMode ? styles.active : ''}`}
                    onClick={toggleCompactMode}
                    title={isCompactMode ? "Mostrar Teclado" : "Minimizar (Modo Compacto)"}
                >
                    {isCompactMode ? '⌨️' : '➖'}
                </button>

                <button
                    className={styles.btn}
                    onClick={toggleTheme}
                    title={`Tema ${theme === 'light' ? 'escuro' : 'claro'}`}
                >
                    {theme === 'light' ? '🌙' : '☀️'}
                </button>
            </div>
        </header>
    );
};

export default Header;
