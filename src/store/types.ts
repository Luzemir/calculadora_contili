// ==================== ENUMS ====================
export enum Operation {
    ADD = 'ADD',
    SUBTRACT = 'SUBTRACT',
    MULTIPLY = 'MULTIPLY',
    DIVIDE = 'DIVIDE',
    PERCENT = 'PERCENT',
}

export enum AppMode {
    NORMAL = 'NORMAL',
    DATE = 'DATE',
    TIME = 'TIME',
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
    CANCEL = 'C*',
    TAX_PLUS = 'T+',
    TAX_MINUS = 'T-',
    FIN_N = 'n',
    FIN_I = 'i',
    FIN_PV = 'p',
    FIN_PMT = 'pmt',
    FIN_FV = 'f',
    FIN_RESULT = '*',
}

// ==================== INTERFACES ====================
export interface TapeEntry {
    id: string;
    value: string;
    symbol: TapeSymbol | ''; // Vazio para linhas de separação se necessário
    isSeparator?: boolean;
    isMemory?: boolean;
    timestamp: number;
    comment?: string; // Novo: Comentário por linha
}

export interface Tape {
    id: string;
    name: string;
    entries: TapeEntry[];
    created: number;
    memory: number;
    hasMemory: boolean;
    // Estado isolado da calculadora por fita
    display: string;
    accumulator: number;
    currentOperation: Operation | null;
    isNewEntry: boolean;
    lastValue: number;
    lastOperation: Operation | null;
    lastActionWasRecall: boolean;
}

export interface FinancialState {
    pv: number; // Present Value
    fv: number; // Future Value
    i: number;  // Interest Rate
    n: number;  // Periods (Months)
    pmt: number; // Payment (Parcela)
}

export interface CalculatorState {
    display: string;
    displayError: boolean;
    accumulator: number;
    currentOperation: Operation | null;
    isNewEntry: boolean;
    lastValue: number;
    lastOperation: Operation | null;
    // Removido daqui para ser por fita: memory, hasMemory
    lastActionWasRecall: boolean; // Para detectar cliques duplos em MR
}

export interface SettingsState {
    theme: 'light' | 'dark';
    alwaysOnTop: boolean;
    decimalPlaces: number | null; // 0-6 ou null para float
    keepHistory: boolean;
    isCompactMode: boolean; // Novo: Esconde o teclado
    showFinancialSidebar: boolean; // Novo: Toggles financial panel
    calcMode: AppMode;
    dateYearContext: number | null; // For DDmm year propagation
}

export interface AppState extends CalculatorState, SettingsState {
    tapes: Tape[];
    activeTapeId: string;
    financialState: FinancialState;
    taxRate: number;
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
    clearMemory: () => void;
    skipLine: () => void;
    clearTape: () => void;
    toggleTheme: () => void;
    toggleAlwaysOnTop: () => void;
    toggleKeepHistory: () => void;
    toggleCompactMode: () => void;
    toggleFinancialSidebar: () => void;
    setDecimalPlaces: (places: number | null) => void;

    // Novas Ações - Multi-Fitas
    addTape: (name?: string) => void;
    deleteTape: (id: string) => void;
    switchTape: (id: string) => void;
    renameTape: (id: string, name: string) => void;
    updateEntryComment: (entryId: string, comment: string) => void;

    // Novas Ações - Financeiro
    setFinancialValue: (key: keyof FinancialState, value: number) => void;
    calculateFinancial: (target: keyof FinancialState) => void;
    clearFinancial: () => void; // Novo: Limpar campos financeiros

    // Novas Ações - Impostos
    applyTax: (positive: boolean) => void;
    setTaxRate: (rate: number) => void;

    // Novas Ações - Modo Data/Hora
    setCalcMode: (mode: AppMode) => void;
    addDayToTime: () => void;

    // Internal Helpers (exposed for store access)
    _addEntry: (entry: TapeEntry) => void;
    _addEntries: (newEntries: TapeEntry[]) => void;
}
