import { FC } from 'react';
import { useCalculatorStore } from '../../store/calculator-store';
import { formatDisplay, parseDisplayValue } from '../../core/formatter';
import styles from './Display.module.css';

const Display: FC = () => {
    const display = useCalculatorStore((state) => state.display);
    const hasMemory = useCalculatorStore((state) => state.hasMemory);
    const decimalPlaces = useCalculatorStore((state) => state.decimalPlaces);

    const formattedDisplay = formatDisplay(parseDisplayValue(display), decimalPlaces);

    // Se o usuário acabou de digitar a vírgula, garantimos que ela apareça
    // Ex: "123," -> formatDisplay retorna "123,00", mas queremos que o usuário sinta que digitou a vírgula
    // Na verdade, formatDisplay já resolve a máscara #.##0,00 solicitada.

    return (
        <div className={styles.displayContainer}>
            {hasMemory && <div className={styles.memoryIndicator}>M</div>}
            <div className={styles.display}>
                {formattedDisplay}
            </div>
        </div>
    );
};

export default Display;
