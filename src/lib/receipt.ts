export type ReceiptData = {
  orderId: string;
  date: string;
  listingTitle: string;
  sellerName: string;
  amount: number;
  paymentStatus: string;
  orderStatus: string;
  shippingAddress: string;
  buyerName?: string;
};

const PAGE_WIDTH = 595;
const PAGE_HEIGHT = 842;
const MARGIN = 50;
const MAX_LINE_CHARS = 86;

/** Convert arbitrary receipt text into safe ASCII for PDF Type 1 fonts. */
function sanitize(value: string): string {
  return value
    .replace(/৳/g, "BDT ")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function escapePdfText(value: string): string {
  return sanitize(value)
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function wrapText(value: string, maxChars = MAX_LINE_CHARS): string[] {
  const clean = sanitize(value);
  if (!clean) return ["-"];
  const words = clean.split(" ");
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if (word.length > maxChars) {
      if (current) {
        lines.push(current);
        current = "";
      }
      for (let i = 0; i < word.length; i += maxChars) {
        lines.push(word.slice(i, i + maxChars));
      }
      continue;
    }
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > maxChars) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function buildReceiptPdf(data: ReceiptData): string {
  const commands: string[] = [];
  const shortId = data.orderId.slice(-8).toUpperCase();

  // Header band
  commands.push("q");
  commands.push("0.16 0.09 0.05 rg");
  commands.push(`0 ${PAGE_HEIGHT - 92} ${PAGE_WIDTH} 92 re f`);
  commands.push("Q");

  commands.push("BT");
  commands.push("/F2 22 Tf");
  commands.push("1 1 1 rg");
  commands.push(`50 ${PAGE_HEIGHT - 50} Td`);
  commands.push("(Bechedaw.com) Tj");
  commands.push("ET");

  commands.push("BT");
  commands.push("/F1 10 Tf");
  commands.push("1 1 1 rg");
  commands.push(`50 ${PAGE_HEIGHT - 70} Td`);
  commands.push("(Community Buy & Sell Marketplace) Tj");
  commands.push("ET");

  commands.push("BT");
  commands.push("/F2 11 Tf");
  commands.push("1 1 1 rg");
  commands.push(`405 ${PAGE_HEIGHT - 52} Td`);
  commands.push("(PAYMENT RECEIPT) Tj");
  commands.push("ET");

  let y = PAGE_HEIGHT - 132;

  const addText = (
    text: string,
    options: { size?: number; bold?: boolean; color?: string; x?: number } = {}
  ) => {
    const size = options.size ?? 11;
    const font = options.bold ? "/F2" : "/F1";
    const x = options.x ?? MARGIN;
    commands.push("BT");
    commands.push(`${font} ${size} Tf`);
    commands.push(`${options.color ?? "0.12 0.10 0.09"} rg`);
    commands.push(`${x} ${y} Td`);
    commands.push(`(${escapePdfText(text)}) Tj`);
    commands.push("ET");
  };

  const addSectionTitle = (title: string) => {
    y -= 8;
    addText(title.toUpperCase(), {
      size: 9,
      bold: true,
      color: "0.72 0.35 0.08",
    });
    y -= 8;
    commands.push("q");
    commands.push("0.88 0.84 0.78 RG");
    commands.push(`0.75 w`);
    commands.push(`${MARGIN} ${y} m ${PAGE_WIDTH - MARGIN} ${y} l S`);
    commands.push("Q");
    y -= 16;
  };

  const addField = (label: string, value: string) => {
    addText(label, { size: 9, color: "0.42 0.38 0.34" });
    y -= 14;
    for (const line of wrapText(value)) {
      addText(line, { size: 11, bold: false });
      y -= 15;
    }
    y -= 4;
  };

  addField("Receipt Number", `BCH-RCPT-${shortId}`);
  addField("Order ID", data.orderId);
  addField("Date", data.date);
  if (data.buyerName) addField("Billed To", data.buyerName);

  addSectionTitle("Order Summary");
  addField("Item", data.listingTitle);
  addField("Seller", data.sellerName);
  addField("Order Status", data.orderStatus.toUpperCase());
  addField("Payment Status", data.paymentStatus.toUpperCase());
  addField("Shipping Address", data.shippingAddress || "No address provided");

  addSectionTitle("Payment");
  y -= 4;
  commands.push("q");
  commands.push("0.98 0.95 0.90 rg");
  commands.push(`${MARGIN} ${y - 14} ${PAGE_WIDTH - MARGIN * 2} 42 re f`);
  commands.push("Q");
  commands.push("BT");
  commands.push("/F2 12 Tf");
  commands.push("0.16 0.09 0.05 rg");
  commands.push(`${MARGIN + 14} ${y} Td`);
  commands.push("(Amount Paid) Tj");
  commands.push("ET");
  commands.push("BT");
  commands.push("/F2 15 Tf");
  commands.push("0.16 0.09 0.05 rg");
  commands.push(`${PAGE_WIDTH - MARGIN - 165} ${y} Td`);
  commands.push(
    `(BDT ${escapePdfText(data.amount.toLocaleString("en-US"))}) Tj`
  );
  commands.push("ET");
  y -= 46;

  addText("Thank you for shopping on Bechedaw.com!", {
    size: 11,
    bold: true,
    color: "0.16 0.09 0.05",
  });
  y -= 16;
  addText(
    "This receipt was generated automatically for a verified Stripe payment.",
    { size: 9, color: "0.42 0.38 0.34" }
  );
  y -= 13;
  addText("Questions? Contact support@bechedaw.com", {
    size: 9,
    color: "0.42 0.38 0.34",
  });

  y -= 24;
  commands.push("q");
  commands.push("0.88 0.84 0.78 RG");
  commands.push(`0.5 w`);
  commands.push(`${MARGIN} ${Math.max(40, y)} m ${PAGE_WIDTH - MARGIN} ${Math.max(40, y)} l S`);
  commands.push("Q");

  commands.push("BT");
  commands.push("/F1 8 Tf");
  commands.push("0.55 0.50 0.46 rg");
  commands.push(`${MARGIN} 30 Td`);
  commands.push("(Bechedaw.com - Buy & sell pre-owned goods, together.) Tj");
  commands.push("ET");

  const content = commands.join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  objects.forEach((body, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${body}\nendobj\n`;
  });

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i < offsets.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\n`;
  pdf += `startxref\n${xrefOffset}\n%%EOF\n`;
  return pdf;
}

/** Generate and download a real PDF receipt for a paid order. */
export function downloadReceiptPdf(data: ReceiptData): void {
  const pdf = buildReceiptPdf(data);
  const blob = new Blob([pdf], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `bechedaw-receipt-${data.orderId.slice(-8).toUpperCase()}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
