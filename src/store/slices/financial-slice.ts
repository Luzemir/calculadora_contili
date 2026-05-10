import { AppState, FinancialState, TapeEntry, TapeSymbol } from '../types';
import { formatDisplay } from '../../core/formatter';
import { createTapeEntry } from './tape-slice';

type StoreGet = () => AppState;
type StoreSet = (partial: Partial<AppState> | ((state: AppState) => Partial<AppState>)) => void;

export const initialFinancialState: FinancialState = {
    pv: 0,
    fv: 0,
    i: 0,
    n: 0,
    pmt: 0,
};

export function createFinancialSlice(set: StoreSet, get: StoreGet) {
    return {
        setFinancialValue: (key: keyof FinancialState, value: number) => {
            set((state) => ({
                financialState: { ...state.financialState, [key]: value }
            }));
        },

        calculateFinancial: (target: keyof FinancialState) => {
            const { n, i, pv, pmt, fv } = get().financialState;
            const rate = i / 100;
            let result = 0;

            try {
                if (rate === 0) {
                    switch (target) {
                        case 'pv': result = -(fv + pmt * n); break;
                        case 'fv': result = -(pv + pmt * n); break;
                        case 'n': result = pmt !== 0 ? -(fv + pv) / pmt : 0; break;
                        case 'pmt': result = n !== 0 ? -(fv + pv) / n : 0; break;
                        case 'i': result = 0; break;
                    }
                } else {
                    const powN = Math.pow(1 + rate, n);
                    switch (target) {
                        case 'pv':
                            result = -(fv / powN + (pmt * (1 - 1 / powN)) / rate);
                            break;
                        case 'fv':
                            result = -(pv * powN + (pmt * (powN - 1)) / rate);
                            break;
                        case 'pmt':
                            result = -(pv * rate * powN + fv * rate) / (powN - 1);
                            break;
                        case 'n':
                            result = Math.log((pmt - fv * rate) / (pmt + pv * rate)) / Math.log(1 + rate);
                            break;
                        case 'i': {
                            let r = 0.1;
                            for (let j = 0; j < 20; j++) {
                                const p = Math.pow(1 + r, n);
                                const f = pv * p + pmt * (p - 1) / r + fv;
                                const df = n * pv * Math.pow(1 + r, n - 1) + pmt * (n * r * Math.pow(1 + r, n - 1) - (p - 1)) / (r * r);
                                const nextR = r - f / df;
                                if (Math.abs(nextR - r) < 1e-10) break;
                                r = nextR;
                            }
                            result = r * 100;
                            break;
                        }
                    }
                }

                if (!isNaN(result) && isFinite(result)) {
                    const roundedResult = target === 'n' ? Math.round(result) : Math.round(result * 100) / 100;

                    const state = get();
                    state.setFinancialValue(target, roundedResult);
                    set({ display: formatDisplay(roundedResult, target === 'n' ? 0 : state.decimalPlaces), isNewEntry: true });

                    const inputEntries: TapeEntry[] = [];
                    if (target !== 'n' && n !== 0) inputEntries.push(createTapeEntry(n, TapeSymbol.FIN_N, 0));
                    if (target !== 'i' && i !== 0) inputEntries.push(createTapeEntry(i, TapeSymbol.FIN_I, state.decimalPlaces));
                    if (target !== 'pv' && pv !== 0) inputEntries.push(createTapeEntry(pv, TapeSymbol.FIN_PV, state.decimalPlaces));
                    if (target !== 'pmt' && pmt !== 0) inputEntries.push(createTapeEntry(pmt, TapeSymbol.FIN_PMT, state.decimalPlaces));
                    if (target !== 'fv' && fv !== 0) inputEntries.push(createTapeEntry(fv, TapeSymbol.FIN_FV, state.decimalPlaces));

                    const resultSymbol = target === 'n' ? TapeSymbol.FIN_N :
                        target === 'i' ? TapeSymbol.FIN_I :
                            target === 'pv' ? TapeSymbol.FIN_PV :
                                target === 'pmt' ? TapeSymbol.FIN_PMT :
                                    TapeSymbol.FIN_FV;

                    if (inputEntries.length > 0) {
                        state._addEntries([
                            ...inputEntries,
                            createTapeEntry('', '', state.decimalPlaces, true)
                        ]);
                    }

                    state._addEntries([
                        createTapeEntry(roundedResult, resultSymbol, target === 'n' ? 0 : state.decimalPlaces),
                        createTapeEntry('', '', state.decimalPlaces, false),
                        createTapeEntry('', '', state.decimalPlaces, false)
                    ]);
                }
            } catch (e) {
                console.error('Financial calc error', e);
            }
        },

        clearFinancial: () => set({ financialState: initialFinancialState }),
    };
}
