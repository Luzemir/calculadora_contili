import { AppState, AppMode, Operation, TapeSymbol } from '../types';
import { parseTime, formatTime } from '../../core/formatter';
import { createTapeEntry } from './tape-slice';

type StoreGet = () => AppState;
type StoreSet = (partial: Partial<AppState> | ((state: AppState) => Partial<AppState>)) => void;

export function applyDateMath(acc: number, val: number, op: Operation | null): number {
    if (acc === 0 || val > 10000000) {
        if (acc !== 0 && val > 10000000 && (op === Operation.ADD || op === Operation.SUBTRACT)) {
            return Math.abs(acc - val) / (24 * 60 * 60 * 1000);
        }
        return val;
    }
    const ms = val * 24 * 60 * 60 * 1000;
    return op === Operation.SUBTRACT ? acc - ms : acc + ms;
}

export function applyTimeMath(acc: number, val: number, op: Operation | null): number {
    if (acc === 0) return val;
    return op === Operation.SUBTRACT ? acc - val : acc + val;
}

export function createDateTimeSlice(set: StoreSet, get: StoreGet) {
    return {
        setCalcMode: (mode: AppMode) => set({
            calcMode: mode,
            display: '0',
            accumulator: 0,
            currentOperation: null,
            isNewEntry: true,
            dateYearContext: null
        }),

        addDayToTime: () => {
            const state = get();
            if (state.calcMode !== AppMode.TIME) return;

            const currentVal = parseTime(state.display) || 0;
            const nextDayVal = currentVal + 1440;

            set({
                display: formatTime(nextDayVal),
                isNewEntry: true
            });

            state._addEntry(createTapeEntry(1440, TapeSymbol.ADD, 0));
        },
    };
}
