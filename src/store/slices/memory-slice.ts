import { AppState, TapeSymbol } from '../types';
import { parseDisplayValue, formatDisplay } from '../../core/formatter';
import { createTapeEntry } from './tape-slice';

type StoreGet = () => AppState;
type StoreSet = (partial: Partial<AppState> | ((state: AppState) => Partial<AppState>)) => void;

export function createMemorySlice(set: StoreSet, get: StoreGet) {
    return {
        memoryAdd: () => {
            const val = parseDisplayValue(get().display);
            const state = get();
            const updatedTapes = state.tapes.map(t =>
                t.id === state.activeTapeId ? { ...t, memory: t.memory + val, hasMemory: true } : t
            );
            set({
                tapes: updatedTapes,
                lastActionWasRecall: false,
                isNewEntry: true
            });
            get()._addEntry(createTapeEntry(val, TapeSymbol.MEMORY_ADD, state.decimalPlaces, false, true));
        },

        memorySubtract: () => {
            const val = parseDisplayValue(get().display);
            const state = get();
            const activeTape = state.tapes.find(t => t.id === state.activeTapeId);
            if (!activeTape) return;

            const newMem = activeTape.memory - val;
            const updatedTapes = state.tapes.map(t =>
                t.id === state.activeTapeId ? { ...t, memory: newMem, hasMemory: newMem !== 0 } : t
            );

            set({
                tapes: updatedTapes,
                lastActionWasRecall: false,
                isNewEntry: true
            });
            get()._addEntry(createTapeEntry(val, TapeSymbol.MEMORY_SUBTRACT, state.decimalPlaces, false, true));
        },

        memoryRecall: () => {
            const state = get();
            const activeTape = state.tapes.find(t => t.id === state.activeTapeId);
            if (!activeTape || !activeTape.hasMemory) return;

            if (state.lastActionWasRecall) {
                const updatedTapes = state.tapes.map(t =>
                    t.id === state.activeTapeId ? { ...t, memory: 0, hasMemory: false } : t
                );
                set({
                    tapes: updatedTapes,
                    lastActionWasRecall: false,
                });
                get()._addEntry(createTapeEntry(0, TapeSymbol.MEMORY_CLEAR, state.decimalPlaces, false, true));
                get().skipLine();
            } else {
                set({
                    display: formatDisplay(activeTape.memory, state.decimalPlaces),
                    isNewEntry: true,
                    lastActionWasRecall: true,
                });
                get()._addEntry(createTapeEntry(activeTape.memory, TapeSymbol.MEMORY_RECALL, state.decimalPlaces, false, true));
            }
        },

        clearMemory: () => {
            const state = get();
            const updatedTapes = state.tapes.map(t =>
                t.id === state.activeTapeId ? { ...t, memory: 0, hasMemory: false } : t
            );
            set({
                tapes: updatedTapes,
                lastActionWasRecall: false
            });
            get()._addEntry(createTapeEntry(0, TapeSymbol.MEMORY_CLEAR, state.decimalPlaces, false, true));
            get().skipLine();
        },
    };
}
