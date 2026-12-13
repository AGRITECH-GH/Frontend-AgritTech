import jsPDF from "jspdf";
import "jspdf-autotable";
import { formatCedis } from "@/lib/ledger";

const HEAD = [["Date", "Transaction", "TRX ID", "Quantity", "Total Price", "Status"]];

const toPdfRow = (entry) => [
  `${entry.date} ${entry.time}`,
  entry.name,
  entry.trxId,
  entry.quantity,
  `₵${entry.totalPrice.toFixed(2)}`,
  entry.status.toUpperCase(),
];

/** Saves the given ledger entries as ledger.pdf. */
export function downloadLedgerPdf({ entries, period, total }) {
  const doc = new jsPDF();

  doc.setFontSize(16);
  doc.text("Sales & Transaction Ledger", 14, 18);
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Period: ${period}`, 14, 26);
  doc.text(`Farmer: Farmer`, 14, 32);
  doc.text(`Total: ${formatCedis(total)}`, 14, 38);

  doc.autoTable({ head: HEAD, body: entries.map(toPdfRow), startY: 44, styles: { fontSize: 9 } });
  doc.save("ledger.pdf");
}
