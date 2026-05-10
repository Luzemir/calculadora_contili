import { AppState, TapeEntry, TapeSymbol, Tape } from '../types';
import { formatTapeValue } from '../../core/formatter';

export function createTapeEntry(
    value: number | string,
    symbol: TapeSymbol | '',
    decimalPlaces: number | null,
    isSeparator: boolean = false,
    isMemory: boolean = false
): TapeEntry {
    return {
        id: crypto.randomUUID(),
        value: typeof value === 'number' ? formatTapeValue(value, decimalPlaces) : value,
        symbol,
        isSeparator,
        isMemory,
        timestamp: Date.now(),
    };
}

export const createDefaultTape = (): Tape => ({
    id: 'default',
    name: 'Fita Principal',
    entries: [],
    created: Date.now(),
    memory: 0,
    hasMemory: false,
    display: '0',
    accumulator: 0,
    currentOperation: null,
    isNewEntry: true,
    lastValue: 0,
    lastOperation: null,
    lastActionWasRecall: false,
});

type StoreGet = () => AppState;
type StoreSet = (partial: Partial<AppState> | ((state: AppState) => Partial<AppState>)) => void;

export function createTapeSlice(set: StoreSet, get: StoreGet) {
    return {
        _addEntry: (entry: TapeEntry) => {
            set((state: AppState) => ({
                tapes: state.tapes.map((t: Tape) =>
                    t.id === state.activeTapeId
                        ? { ...t, entries: [...t.entries, entry] }
                        : t
                )
            }));
        },

        _addEntries: (newEntries: TapeEntry[]) => {
            set((state: AppState) => ({
                tapes: state.tapes.map((t: Tape) =>
                    t.id === state.activeTapeId
                        ? { ...t, entries: [...t.entries, ...newEntries] }
                        : t
                )
            }));
        },

        skipLine: () => {
            get()._addEntry(createTapeEntry('', '', get().decimalPlaces, false));
        },

        clearTape: () => {
            set((state) => ({
                tapes: state.tapes.map(t =>
                    t.id === state.activeTapeId ? { ...t, entries: [] } : t
                )
            }));
        },

        addTape: (name?: string) => {
            const state = get();
            const updatedTapes = state.tapes.map(t => {
                if (t.id === state.activeTapeId) {
                    return {
                        ...t,
                        display: state.display,
                        accumulator: state.accumulator,
                        currentOperation: state.currentOperation,
                        isNewEntry: state.isNewEntry,
                        lastValue: state.lastValue,
                        lastOperation: state.lastOperation,
                        lastActionWasRecall: state.lastActionWasRecall,
                    };
                }
                return t;
            });

            const newTape: Tape = {
                id: `tape-${Date.now()}`,
                name: name || `Fita ${state.tapes.length + 1}`,
                entries: [],
                created: Date.now(),
                memory: 0,
                hasMemory: false,
                display: '0',
                accumulator: 0,
                currentOperation: null,
                isNewEntry: true,
                lastValue: 0,
                lastOperation: null,
                lastActionWasRecall: false,
            };

            set({
                tapes: [...updatedTapes, newTape],
                activeTapeId: newTape.id,
                display: '0',
                accumulator: 0,
                currentOperation: null,
                isNewEntry: true,
                lastValue: 0,
                lastOperation: null,
                lastActionWasRecall: false,
            });
        },

        deleteTape: (id: string) => {
            const state = get();
            if (state.tapes.length <= 1) return;

            const isDeletingActive = state.activeTapeId === id;
            const newTapes = state.tapes.filter(t => t.id !== id);

            if (isDeletingActive) {
                const nextTape = newTapes[0];
                set({
                    tapes: newTapes,
                    activeTapeId: nextTape.id,
                    display: nextTape.display,
                    accumulator: nextTape.accumulator,
                    currentOperation: nextTape.currentOperation,
                    isNewEntry: nextTape.isNewEntry,
                    lastValue: nextTape.lastValue,
                    lastOperation: nextTape.lastOperation,
                    lastActionWasRecall: nextTape.lastActionWasRecall,
                });
            } else {
                set({ tapes: newTapes });
            }
        },

        switchTape: (id: string) => {
            const state = get();
            if (state.activeTapeId === id) return;

            const updatedTapes = state.tapes.map(t => {
                if (t.id === state.activeTapeId) {
                    return {
                        ...t,
                        display: state.display,
                        accumulator: state.accumulator,
                        currentOperation: state.currentOperation,
                        isNewEntry: state.isNewEntry,
                        lastValue: state.lastValue,
                        lastOperation: state.lastOperation,
                        lastActionWasRecall: state.lastActionWasRecall,
                    };
                }
                return t;
            });

            const targetTape = updatedTapes.find(t => t.id === id);
            if (!targetTape) return;

            set({
                tapes: updatedTapes,
                activeTapeId: id,
                display: targetTape.display,
                accumulator: targetTape.accumulator,
                currentOperation: targetTape.currentOperation,
                isNewEntry: targetTape.isNewEntry,
                lastValue: targetTape.lastValue,
                lastOperation: targetTape.lastOperation,
                lastActionWasRecall: targetTape.lastActionWasRecall,
            });
        },

        renameTape: (id: string, name: string) => {
            set((state) => ({
                tapes: state.tapes.map(t => t.id === id ? { ...t, name } : t)
            }));
        },

        updateEntryComment: (entryId: string, comment: string) => {
            set((state) => ({
                tapes: state.tapes.map(t => ({
                    ...t,
                    entries: t.entries.map(e => e.id === entryId ? { ...e, comment } : e)
                }))
            }));
        },
    };
}
