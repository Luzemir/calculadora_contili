import { describe, it, expect, beforeEach } from 'vitest';
import { useCalculatorStore } from '../../store/calculator-store';

function resetStore() {
    useCalculatorStore.getState().clear();
    useCalculatorStore.getState().clearTape();
}

describe('Memory Operations', () => {
    beforeEach(() => {
        resetStore();
    });

    it('adds value to memory with M+', () => {
        const store = useCalculatorStore.getState();
        store.inputDigit('1');
        store.inputDigit('0');
        store.inputDigit('0');
        store.memoryAdd();
        const tape = useCalculatorStore.getState().tapes.find(
            t => t.id === useCalculatorStore.getState().activeTapeId
        );
        expect(tape?.memory).toBe(100);
        expect(tape?.hasMemory).toBe(true);
    });

    it('subtracts value from memory with M-', () => {
        const store = useCalculatorStore.getState();
        store.inputDigit('5');
        store.inputDigit('0');
        store.memoryAdd();
        store.inputDigit('2');
        store.inputDigit('0');
        store.memorySubtract();
        const tape = useCalculatorStore.getState().tapes.find(
            t => t.id === useCalculatorStore.getState().activeTapeId
        );
        expect(tape?.memory).toBe(30);
    });

    it('recalls memory with MR', () => {
        const store = useCalculatorStore.getState();
        store.inputDigit('4');
        store.inputDigit('2');
        store.memoryAdd();
        store.inputDigit('0');
        store.memoryRecall();
        expect(useCalculatorStore.getState().display).toBe('42,00');
    });

    it('double MR clears memory', () => {
        const store = useCalculatorStore.getState();
        store.inputDigit('1');
        store.inputDigit('0');
        store.memoryAdd();
        store.memoryRecall(); // First: recall
        store.memoryRecall(); // Second: clear
        const tape = useCalculatorStore.getState().tapes.find(
            t => t.id === useCalculatorStore.getState().activeTapeId
        );
        expect(tape?.hasMemory).toBe(false);
        expect(tape?.memory).toBe(0);
    });

    it('memory is isolated per tape', () => {
        const store = useCalculatorStore.getState();
        store.inputDigit('5');
        store.inputDigit('0');
        store.memoryAdd();

        store.addTape('Test Tape');
        store.inputDigit('2');
        store.inputDigit('0');
        store.memoryAdd();

        const tapes = useCalculatorStore.getState().tapes;
        expect(tapes[0].memory).toBe(50);
        expect(tapes[1].memory).toBe(20);
    });
});
