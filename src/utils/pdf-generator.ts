import jsPDF from 'jspdf';
import { TapeEntry } from '../store/types';

export function exportTapeToPDF(tapeEntries: TapeEntry[]): void {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;
    const pageHeight = doc.internal.pageSize.height;

    const margin = 10;
    const numCols = 3;
    const colWidth = (pageWidth - (margin * 2)) / numCols;

    // Header fixo na primeira página
    doc.setFont('courier', 'bold');
    doc.setFontSize(14);
    doc.text('C O N T I L I', pageWidth / 2, 15, { align: 'center' });

    doc.setFont('courier', 'normal');
    doc.setFontSize(9);
    doc.text('Calculadora de Mesa Profissional', pageWidth / 2, 21, { align: 'center' });

    const now = new Date();
    const dateStr = now.toLocaleString('pt-BR');
    doc.text(`Data: ${dateStr}`, pageWidth / 2, 26, { align: 'center' });

    doc.setDrawColor(200, 200, 200);
    doc.line(margin, 30, pageWidth - margin, 30);

    // Tape entries logic
    let currentY = 38;
    let currentCol = 0;
    const startY = 38;
    const maxY = pageHeight - 15;
    const lineHeight = 5; // Menor para fonte 10pt

    doc.setFontSize(10);

    tapeEntries.forEach((entry) => {
        // Verifica se precisa mudar de coluna ou de página
        if (currentY > maxY) {
            currentCol++;
            if (currentCol >= numCols) {
                doc.addPage();
                currentCol = 0;
                currentY = 15; // Inicia mais alto nas páginas seguintes
            } else {
                currentY = currentCol === 0 ? startY : (doc.internal.pageSize.height > pageHeight ? 15 : 38);
                // Ajuste: se for a primeira página, manter o header. Se for página nova, usar topo.
                // Simplificação: nas páginas seguintes ao header, o startY pode ser menor.
                const isFirstPage = doc.internal.pages.length === 2; // jsPDF inicia array em 1 e tem um extra? Verificação simples:
                currentY = isFirstPage ? 38 : 15;
            }
        }

        const colStartX = margin + (currentCol * colWidth);
        const colEndX = colStartX + colWidth - 5; // Margem interna da coluna

        if (entry.isSeparator) {
            doc.setDrawColor(200, 200, 200);
            doc.line(colStartX + 5, currentY - 2, colEndX, currentY - 2);
            return;
        }

        if (!entry.value && !entry.symbol) {
            currentY += lineHeight;
            return;
        }

        // Color handling
        const cleanValue = entry.value.replace(/\./g, '').replace(/,/g, '.').trim();
        const numValue = parseFloat(cleanValue);

        if (entry.isMemory) {
            doc.setTextColor(59, 130, 246);
        } else if (!isNaN(numValue) && numValue < 0) {
            doc.setTextColor(239, 68, 68);
        } else {
            doc.setTextColor(40, 40, 45);
        }

        doc.setFont('courier', 'normal');
        doc.setFontSize(10);

        // Render comment if exists
        if (entry.comment) {
            doc.setFontSize(7);
            doc.setTextColor(150, 150, 150);
            const truncatedComment = entry.comment.length > 15 ? entry.comment.slice(0, 12) + '...' : entry.comment;
            doc.text(truncatedComment, colStartX + 2, currentY);
            doc.setFontSize(10);
            doc.setTextColor(40, 40, 45);
        }

        // Valor e Símbolo
        doc.text(entry.value, colEndX - 6, currentY, { align: 'right' });
        doc.text(entry.symbol || '', colEndX, currentY, { align: 'right' });

        currentY += lineHeight;
    });

    // Footer
    doc.setTextColor(180, 180, 180);
    doc.setFontSize(7);
    doc.text('--- Fim da Fita ---', pageWidth / 2, pageHeight - 5, { align: 'center' });

    // Save
    const timestamp = Date.now();
    doc.save(`contili-fita-${timestamp}.pdf`);
}
