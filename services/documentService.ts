
import { 
  Document, 
  Packer, 
  Paragraph, 
  TextRun, 
  Table, 
  TableRow, 
  TableCell, 
  WidthType, 
  BorderStyle, 
  AlignmentType,
  HeadingLevel,
  VerticalAlign
} from "docx";
// Import file-saver using a default import to handle various ESM/UMD bundling behaviors
import FileSaver from "file-saver";
import { InvoiceData } from "../types";

export async function generateInvoiceWordDoc(data: InvoiceData) {
  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          // Header Section
          new Paragraph({
            text: data.vendorName || "INVOICE",
            heading: HeadingLevel.HEADING_1,
            alignment: AlignmentType.CENTER,
            spacing: { after: 200 },
          }),
          
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            children: [
              new TextRun({ text: `Invoice #: ${data.invoiceNumber}`, bold: true }),
              new TextRun({ text: `\nDate: ${data.date}`, break: 1 }),
              new TextRun({ text: `\nDue Date: ${data.dueDate}`, break: 1 }),
            ],
          }),

          new Paragraph({
            spacing: { before: 400, after: 200 },
            children: [
              new TextRun({ text: "From:", bold: true, size: 24 }),
              new TextRun({ text: `\n${data.vendorAddress || "N/A"}`, break: 1 }),
              new TextRun({ text: `\n${data.vendorEmail || ""}`, break: 1 }),
            ],
          }),

          new Paragraph({
            spacing: { before: 200, after: 400 },
            children: [
              new TextRun({ text: "Bill To:", bold: true, size: 24 }),
              new TextRun({ text: `\n${data.clientName || "N/A"}`, break: 1 }),
              new TextRun({ text: `\n${data.clientAddress || ""}`, break: 1 }),
            ],
          }),

          // Items Table
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              // Header Row
              new TableRow({
                children: [
                  createHeaderCell("Description"),
                  createHeaderCell("Qty", AlignmentType.CENTER),
                  createHeaderCell("Unit Price", AlignmentType.RIGHT),
                  createHeaderCell("Amount", AlignmentType.RIGHT),
                ],
              }),
              // Data Rows
              ...data.items.map(item => new TableRow({
                children: [
                  createCell(item.description),
                  createCell(item.quantity.toString(), AlignmentType.CENTER),
                  createCell(`${data.currency} ${item.unitPrice.toFixed(2)}`, AlignmentType.RIGHT),
                  createCell(`${data.currency} ${item.amount.toFixed(2)}`, AlignmentType.RIGHT),
                ],
              })),
            ],
          }),

          // Totals Section
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            spacing: { before: 400 },
            children: [
              new TextRun({ text: `Subtotal: ${data.currency} ${data.subtotal.toFixed(2)}`, size: 22 }),
              new TextRun({ text: `\nTax: ${data.currency} ${data.tax.toFixed(2)}`, break: 1, size: 22 }),
              new TextRun({ text: `\nTotal: ${data.currency} ${data.total.toFixed(2)}`, break: 1, bold: true, size: 28 }),
            ],
          }),

          // Notes
          ...(data.notes ? [
            new Paragraph({
              spacing: { before: 600 },
              children: [
                new TextRun({ text: "Notes:", bold: true }),
                new TextRun({ text: `\n${data.notes}`, break: 1 }),
              ],
            })
          ] : []),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  
  // Robust check for saveAs: some ESM wrappers export it as a property, others as the default itself
  const saveAs = (FileSaver as any).saveAs || FileSaver;
  
  if (typeof saveAs === 'function') {
    saveAs(blob, `Invoice_${data.invoiceNumber || 'Document'}.docx`);
  } else {
    // Ultimate fallback using native browser download logic if the module export fails
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Invoice_${data.invoiceNumber || 'Document'}.docx`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}

// Fix: Use any for the alignment parameter to avoid "refers to a value but is being used as a type" error
function createHeaderCell(text: string, alignment: any = AlignmentType.LEFT) {
  return new TableCell({
    children: [
      new Paragraph({
        children: [new TextRun({ text, bold: true })],
        alignment: alignment,
      }),
    ],
    shading: { fill: "f3f4f6" },
    verticalAlign: VerticalAlign.CENTER,
    margins: { top: 100, bottom: 100, left: 100, right: 100 },
  });
}

// Fix: Use any for the alignment parameter to avoid "refers to a value but is being used as a type" error
function createCell(text: string, alignment: any = AlignmentType.LEFT) {
  return new TableCell({
    children: [new Paragraph({ text, alignment: alignment })],
    verticalAlign: VerticalAlign.CENTER,
    margins: { top: 100, bottom: 100, left: 100, right: 100 },
    borders: {
      bottom: { style: BorderStyle.SINGLE, size: 1, color: "e5e7eb" },
      top: { style: BorderStyle.NONE },
      left: { style: BorderStyle.NONE },
      right: { style: BorderStyle.NONE },
    }
  });
}
