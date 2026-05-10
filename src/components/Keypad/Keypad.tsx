import { FC } from 'react';
import { useCalculatorStore } from '../../store/calculator-store';
import { Operation, AppMode } from '../../store/types';
import styles from './Keypad.module.css';

interface ButtonProps {
    label: string;
    onClick: () => void;
    tooltip?: string;
    variant?: 'number' | 'operation' | 'memory' | 'special' | 'enter' | 'tax' | 'financial';
    colspan?: number;
}

const Button: FC<ButtonProps> = ({ label, onClick, tooltip, variant = 'number', colspan = 1 }) => {
    const className = `${styles.btn} ${styles[`btn-${variant}`]} ${colspan > 1 ? styles[`col-${colspan}`] : ''}`;

    return (
        <button className={className} onClick={onClick} title={tooltip} aria-label={tooltip || label}>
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
        applyTax,
        toggleFinancialSidebar,
        showFinancialSidebar,
        calcMode,
        setCalcMode,
        addDayToTime
    } = useCalculatorStore();

    const handleModeCycle = () => {
        if (calcMode === AppMode.NORMAL) setCalcMode(AppMode.DATE);
        else if (calcMode === AppMode.DATE) setCalcMode(AppMode.TIME);
        else setCalcMode(AppMode.NORMAL);
    };

    const getModeLabel = () => {
        if (calcMode === AppMode.DATE) return 'MODO: D';
        if (calcMode === AppMode.TIME) return 'MODO: H';
        return 'MODO: N';
    };

    return (
        <div className={styles.keypadContainer}>
            <div className={styles.keypad}>
                {/* Row 1: Mode + Time Logic + Financial Toggle */}
                <Button
                    label={getModeLabel()}
                    onClick={handleModeCycle}
                    tooltip="Alternar Modo (Normal / Data / Hora)"
                    variant="special"
                    colspan={2}
                />
                <Button
                    label="+DIA"
                    onClick={addDayToTime}
                    tooltip="Adicionar 24h ao cálculo de hora"
                    variant={calcMode === AppMode.TIME ? 'tax' : 'number'}
                />
                <Button
                    label="FIN"
                    onClick={toggleFinancialSidebar}
                    tooltip="Painel Financeiro"
                    variant={showFinancialSidebar ? 'enter' : 'financial'}
                    colspan={2}
                />

                {/* Row 2: Memory & Taxes (Tax- moved up) */}
                <Button label="MR" onClick={memoryRecall} tooltip="Chamar Memória" variant="memory" />
                <Button label="M+" onClick={memoryAdd} tooltip="Somar à Memória" variant="memory" />
                <Button label="M-" onClick={memorySubtract} tooltip="Subtrair da Memória" variant="memory" />
                <Button label="TAX+" onClick={() => applyTax(true)} tooltip="Adicionar Imposto" variant="tax" />
                <Button label="TAX-" onClick={() => applyTax(false)} tooltip="Subtrair Imposto" variant="tax" />

                {/* Row 3: Special (⌫ moved up to pos 3) */}
                <Button label="%" onClick={percent} tooltip="Porcentagem (%)" variant="special" />
                <Button label="+/-" onClick={toggleSign} tooltip="Inverter Sinal" variant="memory" />
                <Button label="⌫" onClick={backspace} tooltip="Apagar (Backspace)" variant="special" />
                <Button label="CE" onClick={clearEntry} tooltip="Limpar Entrada (Delete)" variant="special" />
                <Button label="C" onClick={clear} tooltip="Limpar Tudo (Esc)" variant="special" />

                {/* Row 4: Digits 7-9 + Operations */}
                <Button label="7" onClick={() => inputDigit('7')} tooltip="7" />
                <Button label="8" onClick={() => inputDigit('8')} tooltip="8" />
                <Button label="9" onClick={() => inputDigit('9')} tooltip="9" />
                <Button label="÷" onClick={() => setOperation(Operation.DIVIDE)} tooltip="Dividir (/)" variant="operation" />
                <Button label="x" onClick={() => setOperation(Operation.MULTIPLY)} tooltip="Multiplicar (*)" variant="operation" />

                {/* Row 5: Digits 4-6 + Operations */}
                <Button label="4" onClick={() => inputDigit('4')} tooltip="4" />
                <Button label="5" onClick={() => inputDigit('5')} tooltip="5" />
                <Button label="6" onClick={() => inputDigit('6')} tooltip="6" />
                <Button label="-" onClick={() => setOperation(Operation.SUBTRACT)} tooltip="Subtrair (-)" variant="operation" />
                <Button label="+" onClick={() => setOperation(Operation.ADD)} tooltip="Adicionar (+)" variant="operation" />

                {/* Row 6: Digits 1-3 + Subtotal */}
                <Button label="1" onClick={() => inputDigit('1')} tooltip="1" />
                <Button label="2" onClick={() => inputDigit('2')} tooltip="2" />
                <Button label="3" onClick={() => inputDigit('3')} tooltip="3" />
                <Button label="Sub" onClick={subtotal} tooltip="Subtotal (Shift + Enter)" variant="special" colspan={2} />

                {/* Row 7: Base Numbers & Enter/Total */}
                <Button label="0" onClick={() => inputDigit('0')} tooltip="0" colspan={2} />
                <Button label="," onClick={inputDecimal} tooltip="Decimal (, ou .)" />
                <Button label="↵" onClick={pressEnter} tooltip="Calculadora de Mesa (Enter NumPad)" variant="enter" />
                <Button label="Total" onClick={total} tooltip="Total (Ctrl + Enter)" variant="enter" />
            </div>
        </div>
    );
};

export default Keypad;
