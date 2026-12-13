import { formatAmount, statusLabel } from "@/lib/ledger";

// jsPDF's built-in fonts have no cedi sign, so the PDF spells out GHS.
const ghs = (amount) => `GHS ${formatAmount(amount)}`;

const HEAD = [["Date", "Items", "Order", "Quantity", "Amount", "Status"]];

const toPdfRow = (entry) => [
  `${entry.date} ${entry.time}`,
  entry.name,
  `#${entry.orderNumber}`,
  entry.quantity,
  ghs(entry.totalPrice),
  statusLabel(entry.status),
];

/**
 * Saves the given ledger entries as ledger.pdf, headed with whose ledger it
 * is, which dates and statuses it covers and the sales it adds up to.
 * The PDF library is fetched on the first download, not with the page.
 */
export async function downloadLedgerPdf({ entries, farmerName, period, status, sales }) {
  const [{ jsPDF }, { autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
  const doc = new jsPDF();

  doc.setFontSize(16);
  doc.text("Sales & Transaction Ledger", 14, 18);
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Farmer: ${farmerName || "—"}`, 14, 26);
  doc.text(`Period: ${period}`, 14, 32);
  doc.text(`Status: ${status}`, 14, 38);
  doc.text(`Sales: ${ghs(sales)}`, 14, 44);

  autoTable(doc, { head: HEAD, body: entries.map(toPdfRow), startY: 50, styles: { fontSize: 9 } });
  doc.save("ledger.pdf");
}
