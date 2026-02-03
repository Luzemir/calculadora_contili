import jsPDF from 'jspdf';
import { TapeEntry } from '../store/types';

export function exportTapeToPDF(tapeEntries: TapeEntry[]): void {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;
    const center = pageWidth / 2;
    const tapeWidth = 80; // Largura simulada da bobina
    const leftMargin = center - (tapeWidth / 2);
    const rightMargin = center + (tapeWidth / 2);

    // Header
    doc.setFont('courier', 'bold');
    doc.setFontSize(16);
    doc.text('C O N T I L I', center, 20, { align: 'center' });

    doc.setFont('courier', 'normal');
    doc.setFontSize(10);
    doc.text('Calculadora de Mesa Profissional', center, 28, { align: 'center' });

    const now = new Date();
    const dateStr = now.toLocaleString('pt-BR');
    doc.text(`Data: ${dateStr}`, center, 36, { align: 'center' });

    // Initial Line separator
    doc.setDrawColor(220, 220, 220);
    doc.line(center - 50, 42, center + 50, 42);

    // Tape entries
    let y = 50;
    const lineHeight = 7;
    const pageHeight = doc.internal.pageSize.height;

    tapeEntries.forEach((entry) => {
        // Check if need new page
        if (y > pageHeight - 30) {
            doc.addPage();
            y = 20;
        }

        if (entry.isSeparator) {
            // Desenha linha de separação fina (ex: antes do Total)
            doc.setDrawColor(180, 180, 180);
            doc.line(leftMargin + 10, y - 3, rightMargin - 10, y - 3);
            return;
        }

        if (!entry.value && !entry.symbol) {
            // Salto de linha (espaço vazio na fita)
            y += lineHeight;
            return;
        }

        // Color handling
        const cleanValue = entry.value.replace(/\./g, '').replace(/,/g, '.').trim();
        const numValue = parseFloat(cleanValue);

        if (entry.isMemory) {
            doc.setTextColor(59, 130, 246); // Azul (var --text-memory)
        } else if (!isNaN(numValue) && numValue < 0) {
            doc.setTextColor(239, 68, 68); // Vermelho (var --btn-memory)
        } else {
            doc.setTextColor(40, 40, 45); // Quase preto
        }

        doc.setFont('courier', 'normal');
        doc.setFontSize(12);

        // Alinhamento profissional: Valor à direita, símbolo logo após
        // entry.value é o número formatado (ex: "1.234,50")
        doc.text(entry.value, rightMargin - 15, y, { align: 'right' });
        doc.text(entry.symbol || '', rightMargin - 5, y, { align: 'right' });

        y += lineHeight;
    });

    // Footer
    y += 10;
    doc.setTextColor(150, 150, 150);
    doc.setFontSize(8);
    doc.text('--- Fim da Fita ---', center, y, { align: 'center' });

    // Save
    const timestamp = Date.now();
    doc.save(`contili-fita-${timestamp}.pdf`);
}
