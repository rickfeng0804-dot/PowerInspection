import { InspectionReport } from '../types';

// Declare jspdf types locally since we are using CDN
declare global {
  interface Window {
    jspdf: any;
  }
}

export const generatePDF = (report: InspectionReport) => {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  const primaryColor = [41, 128, 185]; // Blue

  // Header
  doc.setFillColor(...primaryColor);
  doc.rect(0, 0, 210, 40, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.text("Hao Feng Tech - Inspection Report", 105, 20, { align: 'center' });
  doc.setFontSize(12);
  doc.text(`Date: ${new Date().toLocaleDateString()}`, 105, 30, { align: 'center' });

  // Meta Info
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(10);
  doc.text(`Report ID: ${report.id}`, 14, 50);
  doc.text(`Inspector: ${report.inspectorName}`, 14, 56);
  doc.text(`Supervisor: ${report.supervisorName}`, 14, 62);
  doc.text(`Start Time: ${new Date(report.startTime).toLocaleString()}`, 120, 50);
  doc.text(`End Time: ${report.endTime ? new Date(report.endTime).toLocaleString() : 'N/A'}`, 120, 56);

  let yPos = 75;

  // Table Data
  const tableData: any[] = [];

  report.locations.forEach((loc) => {
    // Location Header Row
    // Note: PDF standard fonts don't support Chinese characters easily without loading custom fonts.
    // We keep loc.name as is, but if the user entered Chinese names, they will show as garbled in the standard PDF unless we load a font.
    // For this implementation, we assume English/Numeric names or accept the limitation of standard jsPDF.
    tableData.push([{ content: `Location: ${loc.name} (Check-in: ${loc.checkInTime || 'N/A'})`, colSpan: 3, styles: { fillColor: [220, 220, 220], fontStyle: 'bold' } }]);
    
    // Devices
    loc.devices.forEach((dev) => {
        tableData.push([
            dev.name,
            dev.value || 'N/A',
            dev.status.toUpperCase()
        ]);
    });
  });

  // Use autoTable plugin
  (doc as any).autoTable({
    startY: yPos,
    head: [['Device', 'Reading', 'Status']],
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: primaryColor },
    margin: { top: 70 },
    didDrawPage: (data: any) => {
       // Header is drawn manually above
    }
  });

  // Signatures
  let finalY = (doc as any).lastAutoTable.finalY + 20;

  // Check for page overflow
  if (finalY > 250) {
      doc.addPage();
      finalY = 30;
  }

  doc.text("Signatures:", 14, finalY);
  finalY += 10;

  // Inspector Sig
  if (report.inspectorSignature) {
      doc.text("Inspector:", 20, finalY);
      doc.addImage(report.inspectorSignature, 'PNG', 20, finalY + 5, 50, 25);
  }

  // Supervisor Sig
  if (report.supervisorSignature) {
      doc.text("Supervisor:", 120, finalY);
      doc.addImage(report.supervisorSignature, 'PNG', 120, finalY + 5, 50, 25);
  }

  // Save
  doc.save(`Inspection_Report_${report.id}.pdf`);
  
  // Return blob URL for potential emailing
  return doc.output('bloburl');
};