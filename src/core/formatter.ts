/**
 * Formata número para exibição no display
 * Padrão brasileiro: 1.234.567,89
 */
export function formatDisplay(value: number | string, decimalPlaces: number | null = 2): string {
    const numValue = typeof value === 'string' ? parseFloat(value) : value;

    if (isNaN(numValue)) return '0,00';

    const options: Intl.NumberFormatOptions = {
        minimumFractionDigits: decimalPlaces === null ? 0 : decimalPlaces,
        maximumFractionDigits: decimalPlaces === null ? 20 : decimalPlaces,
    };

    return numValue.toLocaleString('pt-BR', options);
}

/**
 * Formata número para a fita (tape)
 * Formato: "  1.234,56" (alinhado à direita)
 */
export function formatTapeValue(value: number, decimalPlaces: number | null = 2): string {
    const formatted = formatDisplay(value, decimalPlaces);
    return formatted.padStart(12, ' ');
}

/**
 * Parse string do display para número
 */
export function parseDisplayValue(display: string): number {
    // Remove pontos de milhar e converte vírgula para ponto
    const cleanValue = display.replace(/\./g, '').replace(/,/g, '.');
    const parsed = parseFloat(cleanValue);
    return isNaN(parsed) ? 0 : parsed;
}

