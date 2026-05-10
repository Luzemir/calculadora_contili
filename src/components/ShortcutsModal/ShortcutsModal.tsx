import { FC, useEffect } from 'react';
import styles from './ShortcutsModal.module.css';

interface ShortcutsModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const shortcuts = [
    { category: 'Dígitos & Entrada', items: [
        { key: '0-9', action: 'Inserir dígito' },
        { key: ', (vírgula)', action: 'Separador decimal' },
        { key: 'Backspace', action: 'Apagar último dígito' },
        { key: 'Delete', action: 'Limpar entrada (CE)' },
    ]},
    { category: 'Operações', items: [
        { key: '+ - * /', action: 'Operações aritméticas' },
        { key: '%', action: 'Porcentagem' },
        { key: 'Enter', action: 'Calcular / Adicionar' },
    ]},
    { category: 'Totais', items: [
        { key: 'PageDown', action: 'Total (*)' },
        { key: 'Ctrl+Enter', action: 'Total (*)' },
        { key: 'PageUp', action: 'Subtotal (◇)' },
        { key: 'Shift+Enter', action: 'Subtotal (◇)' },
    ]},
    { category: 'Controle', items: [
        { key: 'Esc', action: 'Cancelar (imprime na fita)' },
        { key: 'C', action: 'Limpar fita' },
        { key: '↓ (Seta)', action: 'Pular linha na fita' },
    ]},
    { category: 'Ações', items: [
        { key: 'Ctrl+C', action: 'Copiar valor do display' },
        { key: 'Ctrl+V', action: 'Colar valor' },
        { key: 'Ctrl+P', action: 'Exportar PDF da fita' },
        { key: 'Ctrl+H', action: 'Ativar modo Data/Hora' },
        { key: 'F1', action: 'Abrir/fechar atalhos' },
    ]},
];

const ShortcutsModal: FC<ShortcutsModalProps> = ({ isOpen, onClose }) => {
    useEffect(() => {
        if (!isOpen) return;
        const handler = (e: KeyboardEvent) => {
            if (e.key === 'Escape' || e.key === 'F1') {
                e.preventDefault();
                e.stopPropagation();
                onClose();
            }
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                <div className={styles.header}>
                    <h2 className={styles.title}>⌨️ Atalhos de Teclado</h2>
                    <button className={styles.closeBtn} onClick={onClose} aria-label="Fechar">×</button>
                </div>
                <div className={styles.content}>
                    {shortcuts.map((group) => (
                        <div key={group.category} className={styles.group}>
                            <h3 className={styles.groupTitle}>{group.category}</h3>
                            <div className={styles.items}>
                                {group.items.map((item) => (
                                    <div key={item.key} className={styles.item}>
                                        <kbd className={styles.kbd}>{item.key}</kbd>
                                        <span className={styles.action}>{item.action}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default ShortcutsModal;
