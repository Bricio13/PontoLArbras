import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { TimeEntry, User } from './types';

export const exportToPDF = (title: string, columns: string[], data: any[][], fileName: string) => {
  const doc = new jsPDF();
  
  doc.setFontSize(18);
  doc.text(title, 14, 22);
  doc.setFontSize(11);
  doc.setTextColor(100);
  doc.text(`Gerado em: ${format(new Date(), 'dd/MM/yyyy HH:mm:ss', { locale: ptBR })}`, 14, 30);
  
  autoTable(doc, {
    startY: 35,
    head: [columns],
    body: data,
    theme: 'grid',
    headStyles: { fillColor: '#3b82f6' },
  });
  
  doc.save(`${fileName}.pdf`);
};

export const exportToExcel = (data: any[], fileName: string) => {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Relatório');
  XLSX.writeFile(workbook, `${fileName}.xlsx`);
};

export const generateEmployeeReportData = (entries: TimeEntry[], user: User) => {
  // Group entries by date
  const grouped = entries.reduce((acc, entry) => {
    if (!acc[entry.date]) acc[entry.date] = [];
    acc[entry.date].push(entry);
    return acc;
  }, {} as Record<string, TimeEntry[]>);

  const rows = Object.entries(grouped)
    .sort(([dateA], [dateB]) => dateB.localeCompare(dateA))
    .map(([date, dayEntries]) => {
      const entry = dayEntries.find(e => e.type === 'entry');
      const breakStart = dayEntries.find(e => e.type === 'break_start');
      const breakEnd = dayEntries.find(e => e.type === 'break_end');
      const exit = dayEntries.find(e => e.type === 'exit');

      let totalLabel = '--:--';
      if (entry && exit) {
        const start = new Date(entry.timestamp).getTime();
        const end = new Date(exit.timestamp).getTime();
        const diffMs = end - start;
        const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
        const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
        
        // Subtract break if both parts exist
        let totalMins = diffHrs * 60 + diffMins;
        if (breakStart && breakEnd) {
          const bStart = new Date(breakStart.timestamp).getTime();
          const bEnd = new Date(breakEnd.timestamp).getTime();
          const bMs = bEnd - bStart;
          totalMins -= Math.floor(bMs / (1000 * 60));
        }

        const h = Math.floor(totalMins / 60);
        const m = totalMins % 60;
        totalLabel = `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}h`;
      }

      return {
        Data: format(new Date(date), 'dd/MM/yyyy'),
        Entrada: entry ? format(new Date(entry.timestamp), 'HH:mm') : '--:--',
        'Início Intervalo': breakStart ? format(new Date(breakStart.timestamp), 'HH:mm') : '--:--',
        'Fim Intervalo': breakEnd ? format(new Date(breakEnd.timestamp), 'HH:mm') : '--:--',
        Saída: exit ? format(new Date(exit.timestamp), 'HH:mm') : '--:--',
        Total: totalLabel,
      };
    });

  return rows;
};
