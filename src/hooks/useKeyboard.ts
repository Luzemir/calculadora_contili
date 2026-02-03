import { useEffect } from 'react';
import { useCalculatorStore } from '../store/calculator-store';
import { Operation } from '../store/types';
import { exportTapeToPDF } from '../utils/pdf-generator';

/**
 * Hook para gerenciar atalhos de teclado
 * Suporta: numpad, operações, Ctrl+C, Ctrl+V, Esc
 */
export default function useKeyboard() {
    const {
        inputDigit,
        inputDecimal,
        setOperation,
        calculate,
        pressEnter,
        total,
        subtotal,
        clear,
        clearEntry,
        backspace,
        percent,
        skipLine,
        clearTape,
        toggleKeepHistory,
        tape,
        display,
    } = useCalculatorStore();

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            const key = e.key;
            const isNumpad = e.location === KeyboardEvent.DOM_KEY_LOCATION_NUMPAD;

            // Previne ação padrão para teclas específicas
            const preventDefaultKeys = [
                'Enter',
                'Escape',
                'Backspace',
                'Delete',
                '+',
                '-',
                '*',
                '/',
                '.',
                ',',
                '%',
                'ArrowDown',
                'p',
                'h',
            ];

            if (preventDefaultKeys.includes(key) || (e.ctrlKey && (key === 'c' || key === 'v' || key === 'p' || key === 'h'))) {
                e.preventDefault();
            }

            // ==================== CTRL SHORTCUTS ====================
            if (e.ctrlKey && key === 'c') {
                // Copiar valor do visor
                navigator.clipboard.writeText(display.replace(/\./g, '').replace(/,/g, '.'));
                return;
            }

            if (e.ctrlKey && key === 'v') {
                // Colar no visor
                navigator.clipboard.readText().then((text) => {
                    const cleaned = text.trim().replace(/[^0-9.,]/g, '');
                    if (cleaned) {
                        // Inputa cada dígito
                        for (const char of cleaned) {
                            if (char === '.' || char === ',') {
                                inputDecimal();
                            } else {
                                inputDigit(char);
                            }
                        }
                    }
                }).catch(() => {
                    // Ignore clipboard errors
                });
                return;
            }

            if (e.ctrlKey && key === 'p') {
                // Exportar PDF
                if (tape.length > 0) exportTapeToPDF(tape);
                return;
            }

            if (e.ctrlKey && key === 'h') {
                // Alternar histórico
                toggleKeepHistory();
                return;
            }

            // ==================== DIGITS ====================
            if (/^[0-9]$/.test(key)) {
                inputDigit(key);
                return;
            }

            // ==================== DECIMAL (. ou ,) ====================
            if (key === '.' || key === ',' || key === 'Decimal') {
                inputDecimal();
                return;
            }

            // ==================== OPERATIONS ====================
            if ((key === '+' || key === 'Add') && !e.ctrlKey) {
                setOperation(Operation.ADD);
                return;
            }

            if ((key === '-' || key === 'Subtract') && !e.ctrlKey) {
                setOperation(Operation.SUBTRACT);
                return;
            }

            if ((key === '*' || key === 'Multiply') && !e.ctrlKey) {
                setOperation(Operation.MULTIPLY);
                return;
            }

            if ((key === '/' || key === 'Divide') && !e.ctrlKey) {
                setOperation(Operation.DIVIDE);
                return;
            }

            // ==================== PERCENT ====================
            if (key === '%') {
                percent();
                return;
            }

            // ==================== ENTER ====================
            if (key === 'Enter') {
                if (e.ctrlKey) {
                    total();
                } else if (e.shiftKey) {
                    subtotal();
                } else if (isNumpad) {
                    pressEnter();
                } else {
                    // Enter normal → Calculate
                    calculate();
                }
                return;
            }

            // ==================== EQUALS ====================
            if (key === '=') {
                calculate();
                return;
            }

            // ==================== CLEAR ====================
            if (key === 'Escape') {
                if (e.ctrlKey) {
                    clearTape();
                } else {
                    clear();
                }
                return;
            }

            if (key === 'ArrowDown') {
                skipLine();
                return;
            }

            if (key === 'Delete') {
                clearEntry();
                return;
            }

            // ==================== BACKSPACE ====================
            if (key === 'Backspace') {
                backspace();
                return;
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [
        inputDigit,
        inputDecimal,
        setOperation,
        calculate,
        pressEnter,
        total,
        subtotal,
        clear,
        clearEntry,
        backspace,
        percent,
        skipLine,
        clearTape,
        toggleKeepHistory,
        tape,
        display,
    ]);
}
