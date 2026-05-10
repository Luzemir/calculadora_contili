import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AppState, AppMode } from './types';
import { createCalculatorSlice, initialCalculatorState } from './slices/calculator-slice';
import { createTapeSlice, createDefaultTape, createTapeEntry } from './slices/tape-slice';
import { createMemorySlice } from './slices/memory-slice';
import { createFinancialSlice, initialFinancialState } from './slices/financial-slice';
import { createTaxSlice } from './slices/tax-slice';
import { createDateTimeSlice } from './slices/datetime-slice';
import { createSettingsSlice } from './slices/settings-slice';

// ==================== ZUSTAND STORE ====================

export const useCalculatorStore = create<AppState>()(
    persist(
        (set, get) => ({
            ...initialCalculatorState,
            tapes: [createDefaultTape()],
            activeTapeId: 'default',
            financialState: initialFinancialState,
            taxRate: 0,
            theme: 'light',
            alwaysOnTop: false,
            decimalPlaces: 2,
            keepHistory: true,
            isCompactMode: false,
            showFinancialSidebar: false,
            calcMode: AppMode.NORMAL,
            dateYearContext: null,

            // Compose slices
            ...createTapeSlice(set, get),
            ...createCalculatorSlice(set, get),
            ...createMemorySlice(set, get),
            ...createFinancialSlice(set, get),
            ...createTaxSlice(set, get),
            ...createDateTimeSlice(set, get),
            ...createSettingsSlice(set, get),
        }),
        {
            name: 'contili-storage',
            onRehydrateStorage: () => (state, error) => {
                if (!error && state) {
                    const hydratedState = state as AppState;

                    if (!hydratedState.keepHistory) {
                        hydratedState.tapes = [createDefaultTape()];
                        hydratedState.activeTapeId = 'default';
                        return;
                    }

                    // @ts-ignore - Handle legacy field migration
                    if (hydratedState.tape && !hydratedState.tapes) {
                        hydratedState.tapes = [{
                            id: 'default',
                            name: 'Principal',
                            // @ts-ignore
                            entries: hydratedState.tape,
                            created: Date.now(),
                            memory: 0,
                            hasMemory: false,
                            display: '0',
                            accumulator: 0,
                            currentOperation: null,
                            isNewEntry: true,
                            lastValue: 0,
                            lastOperation: null,
                            lastActionWasRecall: false
                        }];
                        hydratedState.activeTapeId = 'default';
                    }

                    if (!hydratedState.tapes || hydratedState.tapes.length === 0) {
                        hydratedState.tapes = [createDefaultTape()];
                        hydratedState.activeTapeId = 'default';
                    }

                    hydratedState.tapes = hydratedState.tapes.map(t => ({
                        ...t,
                        memory: t.memory ?? 0,
                        hasMemory: t.hasMemory ?? false,
                        display: t.display ?? '0',
                        accumulator: t.accumulator ?? 0,
                        currentOperation: t.currentOperation ?? null,
                        isNewEntry: t.isNewEntry ?? true,
                        lastValue: t.lastValue ?? 0,
                        lastOperation: t.lastOperation ?? null,
                        lastActionWasRecall: t.lastActionWasRecall ?? false
                    }));

                    const activeTape = hydratedState.tapes.find(t => t.id === hydratedState.activeTapeId);
                    if (activeTape && activeTape.entries && activeTape.entries.length > 0) {
                        const last = activeTape.entries[activeTape.entries.length - 1];
                        if (last.value !== '' || last.symbol !== '') {
                            activeTape.entries.push(createTapeEntry('', '', hydratedState.decimalPlaces, false));
                        }
                    }
                }
            },
            partialize: (s) => ({
                theme: s.theme,
                alwaysOnTop: s.alwaysOnTop,
                tapes: s.tapes,
                activeTapeId: s.activeTapeId,
                decimalPlaces: s.decimalPlaces,
                keepHistory: s.keepHistory,
                isCompactMode: s.isCompactMode,
                showFinancialSidebar: s.showFinancialSidebar,
                financialState: s.financialState,
                taxRate: s.taxRate
            }),
        }
    )
);
