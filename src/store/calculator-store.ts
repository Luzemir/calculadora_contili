import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
    AppState,
    Operation,
    TapeEntry,
    TapeSymbol,
    CalculatorState,
} from './types';
import {
    formatDisplay,
    formatTapeValue,
    parseDisplayValue,
} from '../core/formatter';

// ==================== HELPERS ====================

function operationToSymbol(op: Operation | null): TapeSymbol {
    switch (op) {
        case Operation.ADD: return TapeSymbol.ADD;
        case Operation.SUBTRACT: return TapeSymbol.SUBTRACT;
        case Operation.MULTIPLY: return TapeSymbol.MULTIPLY;
        case Operation.DIVIDE: return TapeSymbol.DIVIDE;
        case Operation.PERCENT: return TapeSymbol.PERCENT;
        default: return TapeSymbol.TOTAL;
    }
}

function calculateBase(a: number, b: number, op: Operation): number {
    switch (op) {
        case Operation.ADD: return a + b;
        case Operation.SUBTRACT: return a - b;
        case Operation.MULTIPLY: return a * b;
        case Operation.DIVIDE: return b !== 0 ? a / b : 0;
        default: return b;
    }
}

function createTapeEntry(
    value: number | string,
    symbol: TapeSymbol | '',
    decimalPlaces: number | null,
    isSeparator: boolean = false,
    isMemory: boolean = false
): TapeEntry {
    return {
        id: `${Date.now()}-${Math.random()}`,
        value: typeof value === 'number' ? formatTapeValue(value, decimalPlaces) : value,
        symbol,
        isSeparator,
        isMemory,
        timestamp: Date.now(),
    };
}

// ==================== INITIAL STATE ====================

const initialCalculatorState: CalculatorState = {
    display: '0',
    accumulator: 0,
    currentOperation: null,
    isNewEntry: true,
    lastValue: 0,
    lastOperation: null,
    memory: 0,
    hasMemory: false,
    lastActionWasRecall: false,
};

// ==================== ZUSTAND STORE ====================

export const useCalculatorStore = create<AppState>()(
    persist(
        (set, get) => ({
            // Initial state
            ...initialCalculatorState,
            tape: [],
            theme: 'light',
            alwaysOnTop: false,
            decimalPlaces: 2,
            keepHistory: true,
            isCompactMode: false,

            // ==================== DIGIT INPUT ====================
            inputDigit: (digit: string) => {
                const state = get();
                if (state.isNewEntry) {
                    set({ display: digit, isNewEntry: false, lastActionWasRecall: false });
                } else {
                    if (state.display === '0' && digit === '0') return;
                    const newDisplay = state.display === '0' ? digit : state.display + digit;
                    // Limita a 12 dígitos (incluindo decimais) conforme solicitado
                    if (newDisplay.replace(/[.,]/g, '').length > 12) return;
                    set({ display: newDisplay });
                }
            },

            inputDecimal: () => {
                const state = get();
                if (state.isNewEntry) {
                    set({ display: '0,', isNewEntry: false, lastActionWasRecall: false });
                } else {
                    if (state.display.includes(',')) return;
                    set({ display: state.display + ',' });
                }
            },

            // ==================== OPERATIONS ====================
            setOperation: (op: Operation) => {
                const state = get();
                set({ lastActionWasRecall: false });
                const currentValue = parseDisplayValue(state.display);

                // Caso 1: ADIÇÃO ou SUBTRAÇÃO (Totalizadores imediatos)
                if (op === Operation.ADD || op === Operation.SUBTRACT) {
                    let valueToProcess = currentValue;
                    let newTape = [...state.tape];

                    // Se havia Mult/Div pendente, resolve primeiro
                    if (state.currentOperation === Operation.MULTIPLY || state.currentOperation === Operation.DIVIDE) {
                        valueToProcess = calculateBase(state.accumulator, currentValue, state.currentOperation);
                        newTape.push(createTapeEntry(currentValue, TapeSymbol.EQUALS, state.decimalPlaces));
                        // No padrão desktop, o resultado da mult/div entra como positivo no acumulador final
                        // O sinal do '+' ou '-' que o usuário apertou decide como ele entra no TOTAL.
                    }

                    const newAccumulator = op === Operation.ADD
                        ? state.accumulator + valueToProcess
                        : state.accumulator - valueToProcess;

                    set({
                        accumulator: newAccumulator,
                        display: formatDisplay(newAccumulator, state.decimalPlaces),
                        tape: [...newTape, createTapeEntry(valueToProcess, operationToSymbol(op), state.decimalPlaces)],
                        currentOperation: null,
                        isNewEntry: true,
                        lastValue: valueToProcess,
                        lastOperation: op,
                    });
                }
                // Caso 2: MULTIPLICAÇÃO ou DIVISÃO (Bufferizadores)
                else {
                    // Se já tinha mult/div, resolve o par anterior antes de começar o novo
                    if (!state.isNewEntry && (state.currentOperation === Operation.MULTIPLY || state.currentOperation === Operation.DIVIDE)) {
                        const result = calculateBase(state.accumulator, currentValue, state.currentOperation);
                        set({
                            accumulator: result,
                            display: formatDisplay(result, state.decimalPlaces),
                            tape: [
                                ...state.tape,
                                createTapeEntry(currentValue, TapeSymbol.EQUALS, state.decimalPlaces),
                                createTapeEntry(result, TapeSymbol.TOTAL, state.decimalPlaces),
                                createTapeEntry('', '', state.decimalPlaces, false)
                            ]
                        });
                        // Reinicia o estágio de mult/div com o novo resultado
                        set((s) => ({
                            accumulator: result,
                            currentOperation: op,
                            tape: [...s.tape, createTapeEntry(result, operationToSymbol(op), state.decimalPlaces)],
                            isNewEntry: true
                        }));
                    } else {
                        // Inicia nova operação Mult/Div (Guarda no accumulator o fator base)
                        set({
                            accumulator: currentValue,
                            currentOperation: op,
                            tape: [...state.tape, createTapeEntry(currentValue, operationToSymbol(op), state.decimalPlaces)],
                            isNewEntry: true,
                            display: formatDisplay(currentValue, state.decimalPlaces),
                            lastValue: currentValue,
                        });
                    }
                }
            },

            // ==================== CALCULATE (=) ====================
            calculate: () => {
                const state = get();
                set({ lastActionWasRecall: false });
                // O '=' resolve Mult/Div, mas NÃO o acumulador principal de somas
                if (state.currentOperation === Operation.MULTIPLY || state.currentOperation === Operation.DIVIDE) {
                    const currentValue = parseDisplayValue(state.display);
                    const result = calculateBase(state.accumulator, currentValue, state.currentOperation);

                    set({
                        display: formatDisplay(result, state.decimalPlaces),
                        // Zera o acumulador para que a próxima operação comece do zero
                        // mas usando o valor do visor como base.
                        accumulator: 0,
                        tape: [
                            ...state.tape,
                            createTapeEntry(currentValue, TapeSymbol.EQUALS, state.decimalPlaces)
                        ],
                        currentOperation: null,
                        isNewEntry: true,
                        lastValue: result,
                        lastOperation: null // Impede repetição imediata da Mult/Div como Soma
                    });
                } else {
                    // Se não tem Mult/Div, o '=' ou Enter repete a última Soma
                    get().pressEnter();
                }
            },

            // ==================== ENTER ====================
            pressEnter: () => {
                const state = get();
                set({ lastActionWasRecall: false });
                const currentValue = parseDisplayValue(state.display);

                if (state.currentOperation === Operation.MULTIPLY || state.currentOperation === Operation.DIVIDE) {
                    get().total();
                    return;
                }

                // Se for uma repetição (isNewEntry é true AND lastOperation existe), repete a última operação (sinal e valor)
                // Se NÃO houver operação anterior (ex: logo após um TOTAL ou primeira operação), assume ADIÇÃO
                const isRepeating = state.isNewEntry && state.lastOperation !== null;
                const valueToAdd = isRepeating ? state.lastValue : currentValue;
                const sign = isRepeating && state.lastOperation === Operation.SUBTRACT ? -1 : 1;
                const opToPrint = isRepeating && state.lastOperation === Operation.SUBTRACT
                    ? Operation.SUBTRACT
                    : Operation.ADD;

                const result = state.accumulator + (valueToAdd * sign);

                set({
                    tape: [
                        ...state.tape,
                        createTapeEntry(valueToAdd, operationToSymbol(opToPrint), state.decimalPlaces),
                    ],
                    display: formatDisplay(result, state.decimalPlaces),
                    accumulator: result,
                    isNewEntry: true,
                    lastValue: valueToAdd,
                    lastOperation: opToPrint,
                });
            },

            // ==================== TOTAL (*) ====================
            total: () => {
                const state = get();
                set({ lastActionWasRecall: false });
                let finalValue = state.accumulator;
                let newTape = [...state.tape];

                // Se houver Mult/Div pendente, resolve ela antes de imprimir o total final
                if (state.currentOperation === Operation.MULTIPLY || state.currentOperation === Operation.DIVIDE) {
                    const currentValue = parseDisplayValue(state.display);
                    finalValue = calculateBase(state.accumulator, currentValue, state.currentOperation);
                    newTape.push(createTapeEntry(currentValue, TapeSymbol.EQUALS, state.decimalPlaces));
                }

                set({
                    tape: [
                        ...newTape,
                        createTapeEntry('', '', state.decimalPlaces, true), // Linha
                        createTapeEntry(finalValue, TapeSymbol.TOTAL, state.decimalPlaces),
                        createTapeEntry('', '', state.decimalPlaces, false), // Salto 1
                        createTapeEntry('', '', state.decimalPlaces, false), // Salto 2
                    ],
                    display: formatDisplay(finalValue, state.decimalPlaces),
                    accumulator: 0, // ZERA O TOTALIZADOR
                    currentOperation: null,
                    isNewEntry: true,
                    lastValue: 0,
                    lastOperation: null,
                });
            },

            // ==================== SUBTOTAL (◇) ====================
            subtotal: () => {
                const state = get();
                set({ lastActionWasRecall: false });
                let subVal = state.accumulator;

                if (state.currentOperation === Operation.MULTIPLY || state.currentOperation === Operation.DIVIDE) {
                    const currentValue = parseDisplayValue(state.display);
                    subVal = calculateBase(state.accumulator, currentValue, state.currentOperation);
                }

                set({
                    tape: [
                        ...state.tape,
                        createTapeEntry(subVal, TapeSymbol.SUBTOTAL, state.decimalPlaces),
                    ],
                    display: formatDisplay(subVal, state.decimalPlaces),
                    isNewEntry: true,
                });
            },

            // ==================== PERCENT ====================
            percent: () => {
                const state = get();
                set({ lastActionWasRecall: false });
                const currentValue = parseDisplayValue(state.display);

                if (state.currentOperation === null) {
                    const result = currentValue / 100;
                    set({ display: formatDisplay(result, state.decimalPlaces), isNewEntry: true });
                } else {
                    let result: number;
                    let operandValue: number;

                    // Na lógica de mesa: 100 + 10 % -> Soma 10% de 100.
                    // 100 x 10 % -> Calcula 10% de 100.
                    if (state.currentOperation === Operation.MULTIPLY || state.currentOperation === Operation.DIVIDE) {
                        operandValue = currentValue / 100;
                        result = calculateBase(state.accumulator, operandValue, state.currentOperation);
                    } else {
                        // Caso especial: se apertou % sem ter Mult/Div mas vindo de uma soma pendente (teclado)
                        operandValue = (state.accumulator * currentValue) / 100;
                        result = state.accumulator + operandValue; // Exemplo simplificado
                    }

                    set({
                        tape: [
                            ...state.tape,
                            createTapeEntry(currentValue, TapeSymbol.PERCENT, state.decimalPlaces),
                            createTapeEntry('', '', state.decimalPlaces, true),
                            createTapeEntry(result, TapeSymbol.TOTAL, state.decimalPlaces),
                            createTapeEntry('', '', state.decimalPlaces, false),
                        ],
                        display: formatDisplay(result, state.decimalPlaces),
                        accumulator: 0, // Zera para evitar dupla soma no Enter
                        currentOperation: null,
                        isNewEntry: true,
                        lastValue: result,
                        lastOperation: null,
                    });
                }
            },
            toggleSign: () => {
                const state = get();
                const currentVal = parseDisplayValue(state.display);
                if (currentVal === 0) return;

                const newVal = currentVal * -1;
                set({
                    display: formatDisplay(newVal, state.decimalPlaces),
                    lastActionWasRecall: false
                });
            },

            // ==================== RESET/CLEAN ====================
            clear: () => {
                set({ ...initialCalculatorState, memory: get().memory, hasMemory: get().hasMemory });
            },
            clearEntry: () => set({ display: '0', isNewEntry: true, lastActionWasRecall: false }),
            backspace: () => {
                const state = get();
                set({ lastActionWasRecall: false });
                if (state.isNewEntry) return;
                if (state.display.length <= 1) set({ display: '0' });
                else set({ display: state.display.slice(0, -1) });
            },
            skipLine: () => {
                const state = get();
                set({
                    tape: [
                        ...state.tape,
                        createTapeEntry('', '', state.decimalPlaces, false)
                    ]
                });
            },
            clearTape: () => set({ tape: [] }),

            // ==================== MEMORY ====================
            memoryAdd: () => {
                const val = parseDisplayValue(get().display);
                const state = get();

                set((s) => ({
                    memory: s.memory + val,
                    hasMemory: true,
                    lastActionWasRecall: false,
                    tape: [
                        ...s.tape,
                        createTapeEntry(val, TapeSymbol.MEMORY_ADD, state.decimalPlaces, false, true)
                    ],
                    isNewEntry: true
                }));
            },
            memorySubtract: () => {
                const val = parseDisplayValue(get().display);
                const state = get();
                const n = get().memory - val;

                set((s) => ({
                    memory: n,
                    hasMemory: n !== 0,
                    lastActionWasRecall: false,
                    tape: [
                        ...s.tape,
                        createTapeEntry(val, TapeSymbol.MEMORY_SUBTRACT, state.decimalPlaces, false, true)
                    ],
                    isNewEntry: true
                }));
            },
            memoryRecall: () => {
                const state = get();
                if (!state.hasMemory) return;

                if (state.lastActionWasRecall) {
                    // SEGUNDO CLIQUE: Limpa memória
                    set({
                        memory: 0,
                        hasMemory: false,
                        lastActionWasRecall: false,
                        tape: [
                            ...state.tape,
                            createTapeEntry(0, TapeSymbol.MEMORY_CLEAR, state.decimalPlaces, false, true)
                        ]
                    });
                    get().skipLine(); // Salto automático solicitado
                } else {
                    // PRIMEIRO CLIQUE: Recupera valor
                    set({
                        display: formatDisplay(state.memory, state.decimalPlaces),
                        isNewEntry: true,
                        lastActionWasRecall: true,
                        tape: [
                            ...state.tape,
                            createTapeEntry(state.memory, TapeSymbol.MEMORY_RECALL, state.decimalPlaces, false, true)
                        ]
                    });
                }
            },

            // ==================== SETTINGS ====================
            toggleTheme: () => {
                const t = get().theme === 'light' ? 'dark' : 'light';
                document.documentElement.setAttribute('data-theme', t);
                set({ theme: t });
            },
            toggleAlwaysOnTop: () => {
                const v = !get().alwaysOnTop;
                if (window.electron) window.electron.setAlwaysOnTop(v);
                set({ alwaysOnTop: v });
            },
            setDecimalPlaces: (p) => set({ decimalPlaces: p }),
            toggleCompactMode: () => {
                const nextState = !get().isCompactMode;
                set({ isCompactMode: nextState });

                // Redimensiona a janela via Electron IPC
                if (window.electron) {
                    if (nextState) {
                        // Modo Compacto: Janela estreita e alta para a fita
                        window.electron.setWindowSize(300, 500);
                    } else {
                        // Modo Normal: Janela larga para o teclado
                        window.electron.setWindowSize(800, 650);
                    }
                }
            },
            toggleKeepHistory: () => set({ keepHistory: !get().keepHistory }),
        }),
        {
            name: 'contili-storage',
            onRehydrateStorage: () => (state, error) => {
                if (!error && state) {
                    const hydratedState = state as AppState; // Cast to AppState for type safety
                    if (!hydratedState.keepHistory) {
                        hydratedState.tape = [];
                    } else if (hydratedState.tape.length > 0) {
                        // Adiciona um separador de sessão (linha vazia)
                        // Usamos strings vazias e isSeparator=false para o 'jump'
                        const last = hydratedState.tape[hydratedState.tape.length - 1];
                        if (last.value !== '' || last.symbol !== '') {
                            hydratedState.tape.push({
                                id: `sep-${Date.now()}`,
                                value: '',
                                symbol: '',
                                isSeparator: false, // Ensure it's not a visual separator line
                                timestamp: Date.now()
                            });
                        }
                    }
                }
            },
            partialize: (s) => ({
                theme: s.theme, alwaysOnTop: s.alwaysOnTop, tape: s.tape,
                memory: s.memory, hasMemory: s.hasMemory, decimalPlaces: s.decimalPlaces,
                keepHistory: s.keepHistory, isCompactMode: s.isCompactMode
            }),
        }
    )
);
