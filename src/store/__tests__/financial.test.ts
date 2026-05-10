import { describe, it, expect, beforeEach } from 'vitest';
import { useCalculatorStore } from '../../store/calculator-store';

function resetStore() {
    useCalculatorStore.getState().clear();
    useCalculatorStore.getState().clearTape();
    useCalculatorStore.getState().clearFinancial();
}

describe('Financial Calculator', () => {
    beforeEach(() => {
        resetStore();
    });

    it('calculates FV with rate 0', () => {
        const store = useCalculatorStore.getState();
        store.setFinancialValue('pv', -1000);
        store.setFinancialValue('pmt', 0);
        store.setFinancialValue('n', 12);
        store.setFinancialValue('i', 0);
        store.calculateFinancial('fv');
        const { financialState } = useCalculatorStore.getState();
        expect(financialState.fv).toBe(1000);
    });

    it('calculates FV with interest', () => {
        const store = useCalculatorStore.getState();
        store.setFinancialValue('pv', -1000);
        store.setFinancialValue('pmt', 0);
        store.setFinancialValue('n', 12);
        store.setFinancialValue('i', 1);
        store.calculateFinancial('fv');
        const { financialState } = useCalculatorStore.getState();
        // FV = 1000 * (1.01)^12 ≈ 1126.83
        expect(financialState.fv).toBeCloseTo(1126.83, 1);
    });

    it('calculates PMT (loan payment)', () => {
        const store = useCalculatorStore.getState();
        store.setFinancialValue('pv', -10000);
        store.setFinancialValue('fv', 0);
        store.setFinancialValue('n', 12);
        store.setFinancialValue('i', 1);
        store.calculateFinancial('pmt');
        const { financialState } = useCalculatorStore.getState();
        // Monthly payment for 10000 at 1% for 12 months ≈ 888.49
        expect(financialState.pmt).toBeCloseTo(888.49, 0);
    });

    it('calculates PV', () => {
        const store = useCalculatorStore.getState();
        store.setFinancialValue('fv', 1000);
        store.setFinancialValue('pmt', 0);
        store.setFinancialValue('n', 12);
        store.setFinancialValue('i', 1);
        store.calculateFinancial('pv');
        const { financialState } = useCalculatorStore.getState();
        // PV = -1000 / (1.01)^12 ≈ -887.45
        expect(financialState.pv).toBeCloseTo(-887.45, 0);
    });

    it('calculates N (periods)', () => {
        const store = useCalculatorStore.getState();
        store.setFinancialValue('pv', -1000);
        store.setFinancialValue('fv', 1126.83);
        store.setFinancialValue('pmt', 0);
        store.setFinancialValue('i', 1);
        store.calculateFinancial('n');
        const { financialState } = useCalculatorStore.getState();
        expect(financialState.n).toBe(12);
    });

    it('clears all financial values', () => {
        const store = useCalculatorStore.getState();
        store.setFinancialValue('pv', 1000);
        store.setFinancialValue('n', 12);
        store.clearFinancial();
        const { financialState } = useCalculatorStore.getState();
        expect(financialState.pv).toBe(0);
        expect(financialState.n).toBe(0);
    });
});
