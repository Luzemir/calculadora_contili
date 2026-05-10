import { AppState, TapeSymbol } from '../types';
import { formatDisplay, parseDisplayValue } from '../../core/formatter';
import { createTapeEntry } from './tape-slice';

type StoreGet = () => AppState;
type StoreSet = (partial: Partial<AppState> | ((state: AppState) => Partial<AppState>)) => void;

export function createTaxSlice(set: StoreSet, get: StoreGet) {
    return {
        setTaxRate: (rate: number) => set({ taxRate: rate }),

        applyTax: (positive: boolean) => {
            const state = get();
            const currentVal = parseDisplayValue(state.display);
            const taxAmount = (currentVal * state.taxRate) / 100;
            const result = positive ? currentVal + taxAmount : currentVal - taxAmount;

            set({
                display: formatDisplay(result, state.decimalPlaces),
                isNewEntry: true,
                accumulator: 0,
                currentOperation: null
            });

            get()._addEntries([
                createTapeEntry(currentVal, '', state.decimalPlaces),
                createTapeEntry(taxAmount, positive ? TapeSymbol.TAX_PLUS : TapeSymbol.TAX_MINUS, state.decimalPlaces),
                createTapeEntry('', '', state.decimalPlaces, true),
                createTapeEntry(result, TapeSymbol.TOTAL, state.decimalPlaces),
                createTapeEntry('', '', state.decimalPlaces, false)
            ]);
        },
    };
}
