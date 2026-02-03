// ==================== ENUMS ====================
export enum Operation {
    ADD = 'ADD',
    SUBTRACT = 'SUBTRACT',
    MULTIPLY = 'MULTIPLY',
    DIVIDE = 'DIVIDE',
    PERCENT = 'PERCENT',
}

export enum TapeSymbol {
    ADD = '+',
    SUBTRACT = '-',
    MULTIPLY = 'x', // Mudado para 'x' conforme solicitado
    DIVIDE = '÷',
    PERCENT = '%',
    TOTAL = '*',
    SUBTOTAL = '◇', // Símbolo comum para subtotal em calculadoras de mesa
    EQUALS = '=',
    MEMORY_ADD = 'M+',
    MEMORY_SUBTRACT = 'M-',
    MEMORY_RECALL = 'MR',
    MEMORY_CLEAR = 'MC',
}

// ==================== INTERFACES ====================
export interface TapeEntry {
    id: string;
    value: string;
    symbol: TapeSymbol | ''; // Vazio para linhas de separação se necessário
    isSeparator?: boolean;
    isMemory?: boolean;
    timestamp: number;
}

export interface CalculatorState {
    display: string;
    accumulator: number;
    currentOperation: Operation | null;
    isNewEntry: boolean;
    lastValue: number;
    lastOperation: Operation | null;
    memory: number;
    hasMemory: boolean;
    lastActionWasRecall: boolean; // Para detectar cliques duplos em MR
}

export interface SettingsState {
    theme: 'light' | 'dark';
    alwaysOnTop: boolean;
    decimalPlaces: number | null; // 0-6 ou null para float
    keepHistory: boolean;
    isCompactMode: boolean; // Novo: Esconde o teclado
}

export interface AppState extends CalculatorState, SettingsState {
    tape: TapeEntry[];
    // Actions
    inputDigit: (digit: string) => void;
    inputDecimal: () => void;
    setOperation: (op: Operation) => void;
    calculate: () => void;
    pressEnter: () => void;
    subtotal: () => void;
    total: () => void;
    clear: () => void;
    clearEntry: () => void;
    backspace: () => void;
    percent: () => void;
    toggleSign: () => void;
    memoryAdd: () => void;
    memorySubtract: () => void;
    memoryRecall: () => void; // Transformado em MR/C no store
    skipLine: () => void;
    clearTape: () => void;
    toggleTheme: () => void;
    toggleAlwaysOnTop: () => void;
    toggleKeepHistory: () => void;
    toggleCompactMode: () => void;
    setDecimalPlaces: (places: number | null) => void;
}
