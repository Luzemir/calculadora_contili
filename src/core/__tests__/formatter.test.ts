import { describe, it, expect } from 'vitest';
import {
    formatDisplay,
    formatLiveInput,
    formatTapeValue,
    parseDisplayValue,
    parseDate,
    formatDate,
    parseTime,
    formatTime,
} from '../formatter';

describe('formatDisplay', () => {
    it('formats zero with default 2 decimals', () => {
        expect(formatDisplay(0)).toBe('0,00');
    });

    it('formats positive numbers with thousands separator', () => {
        expect(formatDisplay(1234.56)).toBe('1.234,56');
    });

    it('formats large numbers', () => {
        expect(formatDisplay(1234567.89)).toBe('1.234.567,89');
    });

    it('formats negative numbers', () => {
        expect(formatDisplay(-1234.56)).toBe('-1.234,56');
    });

    it('respects decimal places 0', () => {
        expect(formatDisplay(1234.56, 0)).toBe('1.235');
    });

    it('respects decimal places 4', () => {
        expect(formatDisplay(1.23456, 4)).toBe('1,2346');
    });

    it('handles null decimal places (float)', () => {
        const result = formatDisplay(1.5, null);
        expect(result).toBe('1,5');
    });

    it('handles NaN input', () => {
        expect(formatDisplay(NaN)).toBe('0,00');
    });

    it('handles string input', () => {
        expect(formatDisplay('1.234,56')).toBe('1.234,56');
    });
});

describe('formatLiveInput', () => {
    it('formats empty as 0', () => {
        expect(formatLiveInput('')).toBe('0');
    });

    it('adds thousands separators', () => {
        expect(formatLiveInput('1234567')).toBe('1.234.567');
    });

    it('preserves decimal part', () => {
        expect(formatLiveInput('1234,56')).toBe('1.234,56');
    });

    it('preserves trailing comma', () => {
        expect(formatLiveInput('1234,')).toBe('1.234,');
    });
});

describe('parseDisplayValue', () => {
    it('parses Brazilian format', () => {
        expect(parseDisplayValue('1.234,56')).toBe(1234.56);
    });

    it('parses negative values', () => {
        expect(parseDisplayValue('-1.234,56')).toBe(-1234.56);
    });

    it('parses zero', () => {
        expect(parseDisplayValue('0')).toBe(0);
    });

    it('returns 0 for non-numeric', () => {
        expect(parseDisplayValue('Erro')).toBe(0);
    });
});

describe('formatTapeValue', () => {
    it('pads to 12 characters', () => {
        const result = formatTapeValue(0);
        expect(result.length).toBe(12);
    });

    it('right-aligns values', () => {
        const result = formatTapeValue(1.5);
        expect(result.trim()).toBe('1,50');
        expect(result.endsWith('1,50')).toBe(true);
    });
});

describe('parseDate', () => {
    it('parses DDmm format with context year', () => {
        const date = parseDate('1503', 2026);
        expect(date).not.toBeNull();
        expect(date!.getDate()).toBe(15);
        expect(date!.getMonth()).toBe(2); // March (0-indexed)
        expect(date!.getFullYear()).toBe(2026);
    });

    it('parses DDmmAA format', () => {
        const date = parseDate('150325', null);
        expect(date).not.toBeNull();
        expect(date!.getFullYear()).toBe(2025);
    });

    it('parses DDmmAAAA format', () => {
        const date = parseDate('15032025', null);
        expect(date).not.toBeNull();
        expect(date!.getFullYear()).toBe(2025);
    });

    it('returns null for invalid date', () => {
        expect(parseDate('3213', null)).toBeNull(); // Day 32
    });

    it('returns null for odd-length input', () => {
        expect(parseDate('123', null)).toBeNull();
    });
});

describe('formatDate', () => {
    it('formats date as DD/MM/YYYY', () => {
        const date = new Date(2025, 2, 15); // March 15, 2025
        expect(formatDate(date)).toBe('15/03/2025');
    });
});

describe('parseTime', () => {
    it('parses 1-2 digits as minutes', () => {
        expect(parseTime('30')).toBe(30);
    });

    it('parses 3-4 digits as HHmm', () => {
        expect(parseTime('1430')).toBe(14 * 60 + 30);
    });

    it('parses 3 digits as Hmm', () => {
        expect(parseTime('930')).toBe(9 * 60 + 30);
    });

    it('returns null for invalid minutes >= 60', () => {
        expect(parseTime('1475')).toBeNull();
    });

    it('handles empty input', () => {
        expect(parseTime('')).toBe(0);
    });

    it('strips day indicators', () => {
        expect(parseTime('14:30 (+1d)')).toBe(14 * 60 + 30);
    });
});

describe('formatTime', () => {
    it('formats minutes as HH:mm', () => {
        expect(formatTime(90)).toBe('01:30');
    });

    it('shows day count for > 24h', () => {
        expect(formatTime(1500)).toBe('01:00 (+1d)');
    });

    it('handles negative time with day wrap', () => {
        const result = formatTime(-60);
        expect(result).toBe('23:00 (-1d)');
    });

    it('formats zero', () => {
        expect(formatTime(0)).toBe('00:00');
    });
});
