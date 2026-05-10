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
        display,
        tapes,
        activeTapeId,
    } = useCalculatorStore();

    const tapeEntries = tapes.find(t => t.id === activeTapeId)?.entries || [];

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            const target = e.target as HTMLElement;
            // Se o foco estiver em um input ou textarea, ignora os atalhos globais da calculadora
            if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
                return;
            }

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
                'PageDown',
                'PageUp',
                'p',
                'h',
                'c',
                'C',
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
                if (tapeEntries.length > 0) exportTapeToPDF(tapeEntries);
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
                clear();
                return;
            }

            if ((key === 'c' || key === 'C') && !e.ctrlKey) {
                clearTape();
                return;
            }

            if (key === 'ArrowDown') {
                skipLine();
                return;
            }

            // ==================== PAGE DOWN = TOTAL ====================
            if (key === 'PageDown') {
                total();
                return;
            }

            // ==================== PAGE UP = SUBTOTAL ====================
            if (key === 'PageUp') {
                subtotal();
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
        tapeEntries,
        display,
    ]);
}
