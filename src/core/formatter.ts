/**
 * Formata número para exibição no display
 * Padrão brasileiro: 1.234.567,89
 */
export function formatDisplay(value: number | string, decimalPlaces: number | null = 2): string {
    const numValue = typeof value === 'string' ? parseFloat(value.replace(/\./g, '').replace(/,/g, '.')) : value;

    if (isNaN(numValue)) return '0,00';

    const options: Intl.NumberFormatOptions = {
        minimumFractionDigits: decimalPlaces === null ? 0 : decimalPlaces,
        maximumFractionDigits: decimalPlaces === null ? 20 : decimalPlaces,
    };

    return numValue.toLocaleString('pt-BR', options);
}

/**
 * Formata entrada em tempo real (live input)
 * Mantém a vírgula do usuário e adiciona pontos de milhar
 */
export function formatLiveInput(input: string): string {
    if (!input) return '0';

    // Separa parte inteira e decimal
    const [integerPart, decimalPart] = input.split(',');

    // Remove qualquer ponto existente da parte inteira para reformatar
    const cleanInteger = integerPart.replace(/\./g, '');
    const num = parseInt(cleanInteger);

    if (isNaN(num)) return input; // Se não for número (ex: apenas vírgula), mantém

    const formattedInteger = num.toLocaleString('pt-BR');

    // Se digitou vírgula, preserva o decimal (mesmo que vazio)
    return input.includes(',') ? `${formattedInteger},${decimalPart || ''}` : formattedInteger;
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

/**
 * Parse string do display para data
 * DDmm -> DD/MM/CurrentYear
 * DDmmAA -> DD/MM/20AA
 * DDmmAAAA -> DD/MM/AAAA
 */
export function parseDate(input: string, contextYear?: number | null): Date | null {
    const clean = input.replace(/\D/g, '');
    let d: number, m: number, y: number;

    const currentYear = contextYear || new Date().getFullYear();

    if (clean.length === 4) {
        d = parseInt(clean.substring(0, 2));
        m = parseInt(clean.substring(2, 4)) - 1;
        y = currentYear;
    } else if (clean.length === 6) {
        d = parseInt(clean.substring(0, 2));
        m = parseInt(clean.substring(2, 4)) - 1;
        y = 2000 + parseInt(clean.substring(4, 6));
    } else if (clean.length === 8) {
        d = parseInt(clean.substring(0, 2));
        m = parseInt(clean.substring(2, 4)) - 1;
        y = parseInt(clean.substring(4, 8));
    } else {
        return null;
    }

    const date = new Date(y, m, d);
    if (isNaN(date.getTime()) || date.getDate() !== d || date.getMonth() !== m) return null;
    return date;
}

export function formatDate(date: Date): string {
    const d = date.getDate().toString().padStart(2, '0');
    const m = (date.getMonth() + 1).toString().padStart(2, '0');
    const y = date.getFullYear();
    return `${d}/${m}/${y}`;
}

export function addDaysToDate(date: Date, days: number): Date {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
}

export function diffDays(date1: Date, date2: Date): number {
    const diffTime = Math.abs(date2.getTime() - date1.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Parse string do display para minutos
 * HH -> HH * 60
 * Hmm -> H * 60 + mm
 * HHmm -> HH * 60 + mm
 */
export function parseTime(input: string): number | null {
    // Remove tudo após o primeiro espaço ou parêntese (indicadores de dia)
    const base = input.split(/[ (]/)[0];
    const clean = base.replace(/\D/g, '');
    if (!clean) return 0;

    const val = parseInt(clean);

    if (clean.length <= 2) {
        // 1 ou 2 dígitos -> Trata como MINUTOS
        return val;
    } else {
        // 3 ou 4 dígitos -> Trata como HHMM
        const h = Math.floor(val / 100);
        const m = val % 100;
        if (m >= 60) return null;
        return h * 60 + m;
    }
}

export function formatTime(totalMinutes: number): string {
    // Lógica de Relógio: Pegamos o complemento do dia para resultados negativos
    let displayMinutes = totalMinutes % 1440;
    if (displayMinutes < 0) displayMinutes += 1440;

    const h = Math.floor(displayMinutes / 60).toString().padStart(2, '0');
    const m = (displayMinutes % 60).toString().padStart(2, '0');

    let result = `${h}:${m}`;

    // Contagem de dias usando floor (ex: -1 min = -1d, indicando dia anterior)
    const dayCount = Math.floor(totalMinutes / 1440);
    if (dayCount > 0) result += ` (+${dayCount}d)`;
    else if (dayCount < 0) result += ` (${dayCount}d)`;

    return result;
}

export function minutesToTimeValue(totalMinutes: number): number {
    return totalMinutes;
}
