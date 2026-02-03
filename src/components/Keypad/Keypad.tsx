import { FC } from 'react';
import { useCalculatorStore } from '../../store/calculator-store';
import { Operation } from '../../store/types';
import styles from './Keypad.module.css';

interface ButtonProps {
    label: string;
    onClick: () => void;
    tooltip?: string;
    variant?: 'number' | 'operation' | 'memory' | 'special' | 'enter';
    colspan?: number;
}

const Button: FC<ButtonProps> = ({ label, onClick, tooltip, variant = 'number', colspan = 1 }) => {
    const className = `${styles.btn} ${styles[`btn-${variant}`]} ${colspan > 1 ? styles[`col-${colspan}`] : ''}`;

    return (
        <button className={className} onClick={onClick} title={tooltip}>
            {label}
        </button>
    );
};

const Keypad: FC = () => {
    const {
        inputDigit,
        inputDecimal,
        setOperation,
        pressEnter,
        clear,
        clearEntry,
        backspace,
        percent,
        toggleSign,
        memoryAdd,
        memorySubtract,
        memoryRecall,
        total,
        subtotal,
    } = useCalculatorStore();

    return (
        <div className={styles.keypadContainer}>
            <div className={styles.keypad}>
                {/* Row 1: Memory + Percent */}
                <Button label="+/-" onClick={toggleSign} tooltip="Inverter sinal (+/-)" variant="memory" />
                <Button label="MRC" onClick={memoryRecall} tooltip="Recuperar (1x) / Limpar (2x) Memória" variant="memory" />
                <Button label="M-" onClick={memorySubtract} variant="memory" />
                <Button label="M+" onClick={memoryAdd} variant="memory" />
                <Button label="%" onClick={percent} tooltip="Percentual (%)" variant="special" />

                {/* Row 2: 7 8 9 ÷ */}
                <Button label="7" onClick={() => inputDigit('7')} />
                <Button label="8" onClick={() => inputDigit('8')} />
                <Button label="9" onClick={() => inputDigit('9')} />
                <Button label="÷" onClick={() => setOperation(Operation.DIVIDE)} tooltip="Dividir (/)" variant="operation" />
                <Button label="CE" onClick={clearEntry} tooltip="Limpar Entrada (Delete)" variant="special" />

                {/* Row 3: 4 5 6 × */}
                <Button label="4" onClick={() => inputDigit('4')} />
                <Button label="5" onClick={() => inputDigit('5')} />
                <Button label="6" onClick={() => inputDigit('6')} />
                <Button label="x" onClick={() => setOperation(Operation.MULTIPLY)} tooltip="Multiplicar (*)" variant="operation" />
                <Button label="C" onClick={clear} tooltip="Limpar Tudo (Esc)" variant="special" />

                {/* Row 4: 1 2 3 - */}
                <Button label="1" onClick={() => inputDigit('1')} />
                <Button label="2" onClick={() => inputDigit('2')} />
                <Button label="3" onClick={() => inputDigit('3')} />
                <Button label="-" onClick={() => setOperation(Operation.SUBTRACT)} tooltip="Subtrair (-)" variant="operation" />
                <Button label="⌫" onClick={backspace} tooltip="Apagar (Backspace)" variant="special" />

                {/* Row 5: 0 . = + ENTER */}
                <Button label="0" onClick={() => inputDigit('0')} colspan={2} />
                <Button label="," onClick={inputDecimal} tooltip="Decimal (, ou .)" />
                <Button label="+" onClick={() => setOperation(Operation.ADD)} tooltip="Somar (+)" variant="operation" />
                <Button label="↵" onClick={pressEnter} tooltip="Enter (Numpad Enter)" variant="enter" />

                <Button label="Subtotal" onClick={subtotal} tooltip="Subtotal (Shift+Enter)" variant="special" colspan={2} />
                <Button label="Total" onClick={total} tooltip="Total (Ctrl+Enter)" variant="enter" colspan={3} />
            </div>
        </div>
    );
};

export default Keypad;
