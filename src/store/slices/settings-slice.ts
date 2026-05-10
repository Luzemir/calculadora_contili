import { AppState } from '../types';

type StoreGet = () => AppState;
type StoreSet = (partial: Partial<AppState> | ((state: AppState) => Partial<AppState>)) => void;

export function createSettingsSlice(set: StoreSet, get: StoreGet) {
    return {
        toggleTheme: () => {
            const t = get().theme === 'light' ? 'dark' : 'light';
            document.documentElement.setAttribute('data-theme', t);
            set({ theme: t });
        },

        toggleAlwaysOnTop: () => {
            const v = !get().alwaysOnTop;
            if (window.electron) window.electron.setAlwaysOnTop(v);
            set({ alwaysOnTop: v });
        },

        setDecimalPlaces: (p: number | null) => set({ decimalPlaces: p }),

        toggleCompactMode: () => {
            const nextState = !get().isCompactMode;
            set({ isCompactMode: nextState });

            if (window.electron) {
                if (nextState) {
                    window.electron.setWindowSize(300, 600);
                } else {
                    window.electron.setWindowSize(800, 650);
                }
            }
        },

        toggleKeepHistory: () => set({ keepHistory: !get().keepHistory }),

        toggleFinancialSidebar: () => set({ showFinancialSidebar: !get().showFinancialSidebar }),
    };
}
