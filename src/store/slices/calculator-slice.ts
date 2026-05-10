import { AppState, Operation, AppMode, TapeEntry, TapeSymbol, CalculatorState } from '../types';
import {
    formatDisplay,
    formatTapeValue,
    formatLiveInput,
    parseDisplayValue,
    parseDate,
    formatDate,
    parseTime,
    formatTime,
} from '../../core/formatter';
import { createTapeEntry } from './tape-slice';
import { applyDateMath, applyTimeMath } from './datetime-slice';

type StoreGet = () => AppState;
type StoreSet = (partial: Partial<AppState> | ((state: AppState) => Partial<AppState>)) => void;

export const initialCalculatorState: CalculatorState = {
    display: '0',
    displayError: false,
    accumulator: 0,
    currentOperation: null,
    isNewEntry: true,
    lastValue: 0,
    lastOperation: null,
    lastActionWasRecall: false,
};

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
        case Operation.DIVIDE: return b !== 0 ? a / b : NaN;
        default: return b;
    }
}

export function createCalculatorSlice(set: StoreSet, get: StoreGet) {
    return {
        inputDigit: (digit: string) => {
            const state = get();
            if (state.displayError) return;
            if (state.isNewEntry) {
                set({ display: digit, isNewEntry: false, lastActionWasRecall: false });
            } else {
                if (state.display === '0' && digit === '0') return;
                const oldDisplay = state.display.replace(/\./g, '');
                const newDisplay = oldDisplay === '0' ? digit : oldDisplay + digit;

                if (newDisplay.replace(/[.,]/g, '').length > 12) return;

                set({ display: formatLiveInput(newDisplay) });
            }
        },

        inputDecimal: () => {
            const state = get();
            if (state.displayError) return;
            if (state.isNewEntry) {
                set({ display: '0,', isNewEntry: false, lastActionWasRecall: false });
            } else {
                if (state.display.includes(',')) return;
                set({ display: state.display + ',' });
            }
        },

        setOperation: (op: Operation) => {
            const state = get();
            if (state.displayError) return;
            set({ lastActionWasRecall: false });
            const currentValue = parseDisplayValue(state.display);

            if (op === Operation.ADD || op === Operation.SUBTRACT) {
                let valueToProcess = currentValue;
                const pendingEntries: TapeEntry[] = [];

                // Repeat behavior: when pressing +/- repeatedly, reuse lastValue
                const isRepeating = state.isNewEntry && state.lastValue !== 0;

                if (isRepeating) {
                    valueToProcess = state.lastValue;
                } else if (state.calcMode === AppMode.DATE) {
                    const date = parseDate(state.display, state.dateYearContext);
                    if (date) {
                        valueToProcess = date.getTime();
                        if (state.dateYearContext === null) {
                            set({ dateYearContext: date.getFullYear() });
                        }
                    }
                } else if (state.calcMode === AppMode.TIME) {
                    const time = parseTime(state.display);
                    if (time !== null) valueToProcess = time;
                }

                if (!isRepeating && (state.currentOperation === Operation.MULTIPLY || state.currentOperation === Operation.DIVIDE)) {
                    const calcResult = calculateBase(state.accumulator, currentValue, state.currentOperation);
                    if (isNaN(calcResult)) {
                        set({ display: 'Erro', displayError: true, isNewEntry: true, accumulator: 0, currentOperation: null });
                        return;
                    }
                    valueToProcess = calcResult;
                    pendingEntries.push(createTapeEntry(currentValue, TapeSymbol.EQUALS, state.decimalPlaces));
                }

                if (op === Operation.ADD || op === Operation.SUBTRACT) {
                    let result: number;
                    if (state.calcMode === AppMode.DATE) {
                        result = applyDateMath(state.accumulator, valueToProcess, op);
                    } else if (state.calcMode === AppMode.TIME) {
                        result = applyTimeMath(state.accumulator, valueToProcess, op);
                    } else {
                        result = op === Operation.ADD
                            ? state.accumulator + valueToProcess
                            : state.accumulator - valueToProcess;
                    }

                    let displayVal = '';
                    if (state.calcMode === AppMode.DATE) {
                        if (result > 10000000) displayVal = formatDate(new Date(result));
                        else displayVal = formatDisplay(result, 0);
                    } else if (state.calcMode === AppMode.TIME) {
                        displayVal = formatTime(result);
                    } else {
                        displayVal = formatDisplay(result, state.decimalPlaces);
                    }

                    set({
                        accumulator: result,
                        display: displayVal,
                        currentOperation: null,
                        isNewEntry: true,
                        lastValue: valueToProcess,
                        lastOperation: op,
                    });
                }

                let displayTape = '';
                if (state.calcMode === AppMode.DATE) {
                    if (valueToProcess > 10000000) {
                        displayTape = formatDate(new Date(valueToProcess));
                    } else {
                        displayTape = valueToProcess.toString();
                    }
                } else if (state.calcMode === AppMode.TIME) {
                    displayTape = formatTime(valueToProcess);
                } else {
                    displayTape = formatTapeValue(valueToProcess, state.decimalPlaces);
                }

                const tapeEntry: TapeEntry = {
                    ...createTapeEntry(0, operationToSymbol(op), state.decimalPlaces),
                    value: displayTape
                };

                get()._addEntries([...pendingEntries, tapeEntry]);
            } else {
                if (!state.isNewEntry && (state.currentOperation === Operation.MULTIPLY || state.currentOperation === Operation.DIVIDE)) {
                    const result = calculateBase(state.accumulator, currentValue, state.currentOperation);
                    if (isNaN(result)) {
                        set({ display: 'Erro', displayError: true, isNewEntry: true, accumulator: 0, currentOperation: null });
                        return;
                    }
                    set({
                        accumulator: result,
                        display: formatDisplay(result, state.decimalPlaces),
                        currentOperation: op,
                        isNewEntry: true
                    });
                    get()._addEntries([
                        createTapeEntry(currentValue, TapeSymbol.EQUALS, state.decimalPlaces),
                        createTapeEntry(result, TapeSymbol.TOTAL, state.decimalPlaces),
                        createTapeEntry('', '', state.decimalPlaces, false)
                    ]);
                    get()._addEntry(createTapeEntry(result, operationToSymbol(op), state.decimalPlaces));
                } else {
                    set({
                        accumulator: currentValue,
                        currentOperation: op,
                        isNewEntry: true,
                        display: formatDisplay(currentValue, state.decimalPlaces),
                        lastValue: currentValue,
                    });
                    get()._addEntry(createTapeEntry(currentValue, operationToSymbol(op), state.decimalPlaces));
                }
            }
        },

        calculate: () => {
            const state = get();
            if (state.displayError) return;
            set({ lastActionWasRecall: false });
            if (state.currentOperation === Operation.MULTIPLY || state.currentOperation === Operation.DIVIDE) {
                const currentValue = parseDisplayValue(state.display);
                const result = calculateBase(state.accumulator, currentValue, state.currentOperation);
                if (isNaN(result)) {
                    set({ display: 'Erro', displayError: true, isNewEntry: true, accumulator: 0, currentOperation: null });
                    return;
                }
                set({
                    display: formatDisplay(result, state.decimalPlaces),
                    accumulator: 0,
                    currentOperation: null,
                    isNewEntry: true,
                    lastValue: result,
                    lastOperation: null
                });
                get()._addEntry(createTapeEntry(currentValue, TapeSymbol.EQUALS, state.decimalPlaces));
            } else {
                get().pressEnter();
            }
        },

        pressEnter: () => {
            const state = get();
            if (state.displayError) return;
            set({ lastActionWasRecall: false });
            const currentValue = parseDisplayValue(state.display);

            if (state.currentOperation === Operation.MULTIPLY || state.currentOperation === Operation.DIVIDE) {
                get().total();
                return;
            }

            const isRepeating = state.isNewEntry && state.lastOperation !== null;
            const valueToAdd = isRepeating ? state.lastValue : currentValue;

            let processedValue = valueToAdd;
            if (state.calcMode === AppMode.DATE && !isRepeating) {
                const date = parseDate(state.display, state.dateYearContext);
                if (date) {
                    processedValue = date.getTime();
                    if (state.dateYearContext === null) set({ dateYearContext: date.getFullYear() });
                }
            } else if (state.calcMode === AppMode.TIME && !isRepeating) {
                const time = parseTime(state.display);
                if (time !== null) processedValue = time;
            }

            const sign = 1;
            const opToPrint = Operation.ADD;

            let result: number;
            if (state.calcMode === AppMode.DATE) {
                result = applyDateMath(state.accumulator, processedValue, Operation.ADD);
            } else if (state.calcMode === AppMode.TIME) {
                result = applyTimeMath(state.accumulator, processedValue, Operation.ADD);
            } else {
                result = state.accumulator + processedValue;
            }

            let displayVal = '';
            if (state.calcMode === AppMode.DATE) {
                if (result > 10000000) displayVal = formatDate(new Date(result));
                else displayVal = formatDisplay(result, 0);
            } else if (state.calcMode === AppMode.TIME) {
                displayVal = formatTime(result);
            } else {
                displayVal = formatDisplay(result, state.decimalPlaces);
            }

            set({
                display: displayVal,
                accumulator: result,
                isNewEntry: true,
                lastValue: processedValue,
                lastOperation: opToPrint,
            });

            let tapeDisplay = '';
            if (state.calcMode === AppMode.DATE) {
                if (processedValue > 10000000) tapeDisplay = formatDate(new Date(processedValue));
                else tapeDisplay = processedValue.toString();
            } else if (state.calcMode === AppMode.TIME) {
                tapeDisplay = formatTime(processedValue);
            } else {
                tapeDisplay = formatTapeValue(processedValue, state.decimalPlaces);
            }

            get()._addEntry({
                ...createTapeEntry(0, operationToSymbol(opToPrint), state.decimalPlaces),
                value: tapeDisplay
            });
        },

        total: () => {
            const state = get();
            if (state.displayError) return;
            set({ lastActionWasRecall: false });
            let finalValue = state.accumulator;
            const pendingEntries: TapeEntry[] = [];

            if (state.currentOperation === Operation.MULTIPLY || state.currentOperation === Operation.DIVIDE) {
                const currentValue = parseDisplayValue(state.display);
                const calcResult = calculateBase(state.accumulator, currentValue, state.currentOperation);
                if (isNaN(calcResult)) {
                    set({ display: 'Erro', displayError: true, isNewEntry: true, accumulator: 0, currentOperation: null });
                    return;
                }
                finalValue = calcResult;
                pendingEntries.push(createTapeEntry(currentValue, TapeSymbol.EQUALS, state.decimalPlaces));
            }

            let displayVal = '';
            let tapeValText = '';
            if (state.calcMode === AppMode.DATE) {
                if (finalValue > 1000000) {
                    displayVal = formatDate(new Date(finalValue));
                    tapeValText = displayVal;
                } else {
                    displayVal = formatDisplay(finalValue, 0);
                    tapeValText = displayVal;
                }
            } else if (state.calcMode === AppMode.TIME) {
                displayVal = formatTime(finalValue);
                tapeValText = displayVal;
            } else {
                displayVal = formatDisplay(finalValue, state.decimalPlaces);
                tapeValText = formatTapeValue(finalValue, state.decimalPlaces);
            }

            set({
                display: displayVal,
                accumulator: 0,
                currentOperation: null,
                isNewEntry: true,
                lastValue: 0,
                lastOperation: null,
            });

            const totalEntry: TapeEntry = {
                ...createTapeEntry(0, TapeSymbol.TOTAL, state.decimalPlaces),
                value: tapeValText
            };

            get()._addEntries([
                ...pendingEntries,
                createTapeEntry('', '', state.decimalPlaces, true),
                totalEntry,
                createTapeEntry('', '', state.decimalPlaces, false),
                createTapeEntry('', '', state.decimalPlaces, false),
            ]);
        },

        subtotal: () => {
            const state = get();
            if (state.displayError) return;
            set({ lastActionWasRecall: false });
            let subVal = state.accumulator;

            if (state.currentOperation === Operation.MULTIPLY || state.currentOperation === Operation.DIVIDE) {
                const currentValue = parseDisplayValue(state.display);
                subVal = calculateBase(state.accumulator, currentValue, state.currentOperation);
            }

            let displayVal = '';
            let tapeValText = '';
            if (state.calcMode === AppMode.DATE) {
                if (subVal > 1000000) {
                    displayVal = formatDate(new Date(subVal));
                    tapeValText = displayVal;
                } else {
                    displayVal = formatDisplay(subVal, 0);
                    tapeValText = displayVal;
                }
            } else if (state.calcMode === AppMode.TIME) {
                displayVal = formatTime(subVal);
                tapeValText = displayVal;
            } else {
                displayVal = formatDisplay(subVal, state.decimalPlaces);
                tapeValText = formatTapeValue(subVal, state.decimalPlaces);
            }

            set({
                display: displayVal,
                isNewEntry: true,
            });

            const subtotalEntry: TapeEntry = {
                ...createTapeEntry(0, TapeSymbol.SUBTOTAL, state.decimalPlaces),
                value: tapeValText
            };

            get()._addEntry(subtotalEntry);
        },

        percent: () => {
            const state = get();
            if (state.displayError) return;
            set({ lastActionWasRecall: false });
            const currentValue = parseDisplayValue(state.display);

            if (state.currentOperation === null) {
                const result = currentValue / 100;
                set({ display: formatDisplay(result, state.decimalPlaces), isNewEntry: true });
            } else {
                let result: number;
                let operandValue: number;

                if (state.currentOperation === Operation.MULTIPLY || state.currentOperation === Operation.DIVIDE) {
                    operandValue = currentValue / 100;
                    result = calculateBase(state.accumulator, operandValue, state.currentOperation);
                } else {
                    operandValue = (state.accumulator * currentValue) / 100;
                    result = state.accumulator + operandValue;
                }

                if (isNaN(result)) {
                    set({ display: 'Erro', displayError: true, isNewEntry: true, accumulator: 0, currentOperation: null });
                    return;
                }

                set({
                    display: formatDisplay(result, state.decimalPlaces),
                    accumulator: 0,
                    currentOperation: null,
                    isNewEntry: true,
                    lastValue: result,
                    lastOperation: null,
                });
                get()._addEntries([
                    createTapeEntry(currentValue, TapeSymbol.PERCENT, state.decimalPlaces),
                    createTapeEntry('', '', state.decimalPlaces, true),
                    createTapeEntry(result, TapeSymbol.TOTAL, state.decimalPlaces),
                    createTapeEntry('', '', state.decimalPlaces, false),
                ]);
            }
        },

        toggleSign: () => {
            const state = get();
            if (state.displayError) return;
            const currentVal = parseDisplayValue(state.display);
            if (currentVal === 0) return;

            const newVal = currentVal * -1;
            set({
                display: formatDisplay(newVal, state.decimalPlaces),
                lastActionWasRecall: false
            });
        },

        clear: () => {
            const state = get();
            const currentValue = parseDisplayValue(state.display);
            if (!state.displayError && (currentValue !== 0 || state.accumulator !== 0)) {
                get()._addEntries([
                    createTapeEntry(0, TapeSymbol.CANCEL, state.decimalPlaces),
                    createTapeEntry('', '', state.decimalPlaces, false),
                ]);
            }
            // Re-read state after entries were added to preserve them
            const freshState = get();
            const updatedTapes = freshState.tapes.map(t =>
                t.id === freshState.activeTapeId ? { ...t, memory: 0, hasMemory: false } : t
            );
            set({ ...initialCalculatorState, tapes: updatedTapes, displayError: false });
        },

        clearEntry: () => set({ display: '0', isNewEntry: true, lastActionWasRecall: false, displayError: false }),

        backspace: () => {
            const state = get();
            if (state.displayError) return;
            set({ lastActionWasRecall: false });
            if (state.isNewEntry) return;
            if (state.display.length <= 1) set({ display: '0' });
            else set({ display: state.display.slice(0, -1) });
        },
    };
}
