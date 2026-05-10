import { describe, it, expect, beforeEach } from 'vitest';
import { useCalculatorStore } from '../../store/calculator-store';
import { Operation } from '../../store/types';

function resetStore() {
    useCalculatorStore.getState().clear();
    // Clear the cancellation entries from clear()
    useCalculatorStore.getState().clearTape();
}

describe('Calculator Basic Operations', () => {
    beforeEach(() => {
        resetStore();
    });

    it('inputs digits correctly', () => {
        const store = useCalculatorStore.getState();
        store.inputDigit('5');
        expect(useCalculatorStore.getState().display).toBe('5');
        store.inputDigit('0');
        expect(useCalculatorStore.getState().display).toBe('50');
    });

    it('does not allow leading double zeros', () => {
        const store = useCalculatorStore.getState();
        store.inputDigit('0');
        store.inputDigit('0');
        expect(useCalculatorStore.getState().display).toBe('0');
    });

    it('handles decimal input', () => {
        const store = useCalculatorStore.getState();
        store.inputDigit('3');
        store.inputDecimal();
        store.inputDigit('1');
        store.inputDigit('4');
        expect(useCalculatorStore.getState().display).toBe('3,14');
    });

    it('prevents double decimal', () => {
        const store = useCalculatorStore.getState();
        store.inputDigit('3');
        store.inputDecimal();
        store.inputDecimal();
        store.inputDigit('5');
        expect(useCalculatorStore.getState().display).toBe('3,5');
    });

    it('performs addition via pressEnter', () => {
        const store = useCalculatorStore.getState();
        store.inputDigit('1');
        store.inputDigit('0');
        store.pressEnter();
        store.inputDigit('2');
        store.inputDigit('0');
        store.pressEnter();
        expect(useCalculatorStore.getState().accumulator).toBe(30);
    });

    it('performs subtraction', () => {
        const store = useCalculatorStore.getState();
        store.inputDigit('5');
        store.inputDigit('0');
        store.setOperation(Operation.ADD);
        store.inputDigit('2');
        store.inputDigit('0');
        store.setOperation(Operation.SUBTRACT);
        // At this point accumulator should be 50+20=70... but wait, 
        // setOperation with ADD adds to accumulator
        // Then 20 with SUBTRACT subtracts from accumulator
        const state = useCalculatorStore.getState();
        expect(state.accumulator).toBe(30);
    });

    it('performs multiplication', () => {
        const store = useCalculatorStore.getState();
        store.inputDigit('6');
        store.setOperation(Operation.MULTIPLY);
        store.inputDigit('7');
        store.calculate();
        expect(useCalculatorStore.getState().display).toBe('42,00');
    });

    it('performs division', () => {
        const store = useCalculatorStore.getState();
        store.inputDigit('1');
        store.inputDigit('0');
        store.inputDigit('0');
        store.setOperation(Operation.DIVIDE);
        store.inputDigit('4');
        store.calculate();
        expect(useCalculatorStore.getState().display).toBe('25,00');
    });

    it('shows error on division by zero', () => {
        const store = useCalculatorStore.getState();
        store.inputDigit('1');
        store.inputDigit('0');
        store.setOperation(Operation.DIVIDE);
        store.inputDigit('0');
        store.calculate();
        const state = useCalculatorStore.getState();
        expect(state.display).toBe('Erro');
        expect(state.displayError).toBe(true);
    });

    it('blocks input while in error state', () => {
        const store = useCalculatorStore.getState();
        store.inputDigit('1');
        store.setOperation(Operation.DIVIDE);
        store.inputDigit('0');
        store.calculate();
        // Now in error state
        store.inputDigit('5');
        expect(useCalculatorStore.getState().display).toBe('Erro');
    });

    it('clears error state with clear()', () => {
        const store = useCalculatorStore.getState();
        store.inputDigit('1');
        store.setOperation(Operation.DIVIDE);
        store.inputDigit('0');
        store.calculate();
        store.clear();
        const state = useCalculatorStore.getState();
        expect(state.display).toBe('0');
        expect(state.displayError).toBe(false);
    });

    it('clears error state with clearEntry()', () => {
        const store = useCalculatorStore.getState();
        store.inputDigit('1');
        store.setOperation(Operation.DIVIDE);
        store.inputDigit('0');
        store.calculate();
        store.clearEntry();
        expect(useCalculatorStore.getState().displayError).toBe(false);
    });

    it('backspace removes last digit', () => {
        const store = useCalculatorStore.getState();
        store.inputDigit('1');
        store.inputDigit('2');
        store.inputDigit('3');
        store.backspace();
        expect(useCalculatorStore.getState().display).toBe('12');
    });

    it('toggle sign negates value', () => {
        const store = useCalculatorStore.getState();
        store.inputDigit('5');
        store.inputDigit('0');
        store.toggleSign();
        // After toggleSign, the display should be formatted
        expect(useCalculatorStore.getState().display).toBe('-50,00');
    });
});

describe('Calculator Tape Cancellation', () => {
    beforeEach(() => {
        resetStore();
    });

    it('prints cancellation on tape when clearing non-zero display', () => {
        const store = useCalculatorStore.getState();
        // Start fresh
        store.clearTape();
        store.inputDigit('4');
        store.inputDigit('2');
        store.clear();
        const tapes = useCalculatorStore.getState().tapes;
        const activeTape = tapes.find(t => t.id === useCalculatorStore.getState().activeTapeId);
        const cancelEntries = activeTape?.entries.filter(e => e.symbol === 'C*') || [];
        expect(cancelEntries.length).toBe(1);
    });

    it('does not print cancellation when display is zero', () => {
        const store = useCalculatorStore.getState();
        // Display is already 0
        store.clear();
        const tapes = useCalculatorStore.getState().tapes;
        const activeTape = tapes.find(t => t.id === useCalculatorStore.getState().activeTapeId);
        const cancelEntries = activeTape?.entries.filter(e => e.symbol === 'C*') || [];
        expect(cancelEntries.length).toBe(0);
    });
});

describe('Calculator Percentage', () => {
    beforeEach(() => {
        resetStore();
    });

    it('calculates standalone percentage', () => {
        const store = useCalculatorStore.getState();
        store.inputDigit('5');
        store.inputDigit('0');
        store.percent();
        expect(useCalculatorStore.getState().display).toBe('0,50');
    });
});

describe('Calculator Repeat Operations', () => {
    beforeEach(() => {
        resetStore();
    });

    it('repeats addition when pressing + repeatedly', () => {
        const store = useCalculatorStore.getState();
        store.inputDigit('1');
        store.inputDigit('0');
        store.setOperation(Operation.ADD); // acc=10
        store.setOperation(Operation.ADD); // acc=20 (repeat +10)
        store.setOperation(Operation.ADD); // acc=30 (repeat +10)
        expect(useCalculatorStore.getState().accumulator).toBe(30);
    });

    it('repeats subtraction when pressing - repeatedly', () => {
        const store = useCalculatorStore.getState();
        store.inputDigit('1');
        store.inputDigit('0');
        store.inputDigit('0');
        store.setOperation(Operation.ADD); // acc=100
        store.inputDigit('1');
        store.inputDigit('0');
        store.setOperation(Operation.SUBTRACT); // acc=90
        store.setOperation(Operation.SUBTRACT); // acc=80 (repeat -10)
        store.setOperation(Operation.SUBTRACT); // acc=70 (repeat -10)
        expect(useCalculatorStore.getState().accumulator).toBe(70);
    });

    it('switches between + and - preserving lastValue', () => {
        const store = useCalculatorStore.getState();
        store.inputDigit('1');
        store.inputDigit('0');
        store.setOperation(Operation.ADD); // acc=10
        store.setOperation(Operation.ADD); // acc=20 (+10)
        store.setOperation(Operation.SUBTRACT); // acc=10 (-10)
        store.setOperation(Operation.SUBTRACT); // acc=0 (-10)
        expect(useCalculatorStore.getState().accumulator).toBe(0);
    });

    it('adds instead of subtracting via Enter after subtract', () => {
        const store = useCalculatorStore.getState();
        store.inputDigit('1');
        store.inputDigit('0');
        store.inputDigit('0');
        store.setOperation(Operation.ADD); // acc=100
        store.inputDigit('1');
        store.inputDigit('0');
        store.setOperation(Operation.SUBTRACT); // acc=90
        store.pressEnter(); // acc=100 (adds 10)
        store.pressEnter(); // acc=110 (adds 10)
        expect(useCalculatorStore.getState().accumulator).toBe(110);
    });
});
