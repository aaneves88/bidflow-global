import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import html2canvas from 'html2canvas';
import QRCode from 'qrcode';
import orcaMarkMono from '@/assets/brand/orca-mark-mono.png';
import { formatCurrency, formatDate } from './format';
import { discountValue } from './discount';
import { readableOnLight, safeHexColor, safeImageSrc } from './brandSafety';

interface ProposalLike {
  id: string;
  title: string;
  description?: string | null;
  notes?: string | null;
  terms?: string | null;
  currency: string;
  total_amount: number | string;
  discount_amount?: number | string | null;
  discount_type?: string | null;
  valid_until?: string | null;
  public_code: string;
  clients?: {
    name?: string | null;
    company?: string | null;
    email?: string | null;
    phone?: string | null;
  } | null;
  proposal_statuses?: { name?: string | null; color?: string | null } | null;
}

interface ItemLike {
  description: string;
  quantity: number | string;
  unit_price: number | string;
  total: number | string;
  position?: number;
}

interface Options {
  companyName?: string;
  /** Optional short phrase shown under the company name (own-brand header). */
  tagline?: string;
  publicUrlBase?: string;
  logoDataUrl?: string;
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
  /** Free-tier proposals get a diagonal "Orca" watermark on every page. */
  watermark?: boolean;
  /** Small "Powered by Orca" line in the footer. Default on. */
  showPoweredBy?: boolean;
  /** Optional cover page (client name, project title, date, logo). */
  cover?: boolean;
  /** Optional short social-proof block ("Por que eu"). */
  whyMe?: {
    photoDataUrl?: string;
    credential?: string;
    testimonial?: string;
  };
  /** Owner's PIX BR Code — rendered as a QR block at the end of the document. */
  products?: { name: string; description?: string | null; imageUrls?: string[] }[];
  annexTitle?: string;
  annexProductLabel?: string;
  paymentLink?: { url: string; label?: string; title?: string };
  pix?: {
    payload: string;
    merchantName?: string;
    title?: string;
    instructions?: string;
  };
  labels?: {
    proposalFor?: string;
    description?: string;
    notes?: string;
    terms?: string;
    items?: string;
    qty?: string;
    unitPrice?: string;
    total?: string;
    grandTotal?: string;
    subtotal?: string;
    discount?: string;
    validUntil?: string;
    status?: string;
    publicLink?: string;
    generatedAt?: string;
    poweredBy?: string;
    watermark?: string;
    coverLabel?: string;
    coverPreparedFor?: string;
    whyMe?: string;
  };
}

const DEFAULT_LABELS = {
  proposalFor: 'Cliente',
  description: 'Descrição',
  notes: 'Observações',
  terms: 'Termos e condições',
  items: 'Itens',
  qty: 'Qtd',
  unitPrice: 'Valor unit.',
  total: 'Total',
  grandTotal: 'Total geral',
  subtotal: 'Subtotal',
  discount: 'Desconto',
  validUntil: 'Válida até',
  status: 'Status',
  publicLink: 'Link da proposta',
  generatedAt: 'Gerado em',
  poweredBy: 'Feito com Orca · orca-mento.app',
  watermark: 'Orca',
  coverLabel: 'Proposta comercial',
  coverPreparedFor: 'Preparada para',
  whyMe: 'Por que eu',
};

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Inject a hidden DOM node holding the hero markup so html2canvas can capture it. */
async function buildHeroCanvas(
  proposal: ProposalLike,
  options: Options,
  labels: typeof DEFAULT_LABELS,
  pxWidth: number,
): Promise<HTMLCanvasElement> {
  const primary = safeHexColor(options.primaryColor, '#3B82F6');
  const secondary = safeHexColor(options.secondaryColor, '#0F172A');
  const accent = safeHexColor(options.accentColor, '#22C55E');
  const totalAccent = readableOnLight(
    accent,
    readableOnLight(primary, readableOnLight(secondary, '#0F172A')),
  );
  const isFree = !!options.watermark;
  const companyName = options.companyName || '';
  const heroLogo = safeImageSrc(options.logoDataUrl);
  const tagline = options.tagline || '';

  const total = formatCurrency(Number(proposal.total_amount), proposal.currency);
  const status = proposal.proposal_statuses?.name || '';
  const validUntil = proposal.valid_until ? formatDate(proposal.valid_until) : '';
  const generatedAt = formatDate(new Date().toISOString());

  const client = proposal.clients;
  const clientLines: string[] = [];
  if (client?.name) clientLines.push(escapeHtml(client.name));
  if (client?.company) clientLines.push(escapeHtml(client.company));
  if (client?.email) clientLines.push(escapeHtml(client.email));
  if (client?.phone) clientLines.push(escapeHtml(client.phone));

  const brandHeader = isFree
    ? `
      <div style="display:flex;align-items:center;gap:12px;padding:18px 32px;background:${secondary};color:#fff;">
        <img src="${orcaMarkMono}" alt="" style="height:38px;width:auto;object-fit:contain;" />
        <div>
          <div style="font-size:16px;font-weight:700;letter-spacing:-0.2px;">Orca</div>
          <div style="font-size:11px;opacity:0.7;">Proposta criada com Orca</div>
        </div>
      </div>
    `
    : `
      <div style="display:flex;align-items:center;gap:16px;padding:24px 32px;background:${secondary};color:#fff;">
        ${heroLogo ? `<img src="${escapeHtml(heroLogo)}" alt="" style="height:52px;width:auto;max-width:200px;object-fit:contain;" crossorigin="anonymous" />` : ''}
        ${companyName || tagline ? `<div>
          ${companyName ? `<div style="font-size:20px;font-weight:700;color:#fff;letter-spacing:-0.3px;">${escapeHtml(companyName)}</div>` : ''}
          ${tagline ? `<div style="font-size:11px;color:#fff;opacity:0.7;margin-top:2px;">${escapeHtml(tagline)}</div>` : ''}
        </div>` : ''}
      </div>
    `;

  const meta = [
    status && `${labels.status}: ${escapeHtml(status)}`,
    validUntil && `${labels.validUntil} ${escapeHtml(validUntil)}`,
    `${labels.generatedAt} ${escapeHtml(generatedAt)}`,
  ]
    .filter(Boolean)
    .join('  ·  ');

  const html = `
    <div style="background:#fff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;color:#0f172a;">
      <div style="height:6px;background:${primary};"></div>
      ${brandHeader}
      <div style="padding:32px 32px 24px 32px;">
        <h1 style="font-size:34px;font-weight:800;letter-spacing:-0.8px;line-height:1.15;margin:0 0 12px 0;color:#0f172a;">
          ${escapeHtml(proposal.title)}
        </h1>
        <div style="font-size:12px;color:#64748b;margin-bottom:24px;">${meta}</div>

        <div style="display:flex;gap:16px;align-items:stretch;">
          ${
            clientLines.length
              ? `
            <div style="flex:1;background:#f8fafc;border:1px solid #e5e7eb;border-radius:10px;padding:16px 18px;">
              <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:${secondary};margin-bottom:8px;">
                ${escapeHtml(labels.proposalFor)}
              </div>
              <div style="font-size:14px;line-height:1.55;color:#1e293b;">
                ${clientLines.map((l, i) => `<div style="${i === 0 ? 'font-weight:600;' : 'color:#64748b;font-size:13px;'}">${l}</div>`).join('')}
              </div>
            </div>
          `
              : ''
          }
          <div style="min-width:200px;background:${totalAccent}14;border:1px solid ${totalAccent}55;border-radius:10px;padding:16px 20px;text-align:center;display:flex;flex-direction:column;justify-content:center;">
            <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:${totalAccent};margin-bottom:6px;">
              ${escapeHtml(labels.grandTotal)}
            </div>
            <div style="font-size:24px;font-weight:800;color:${totalAccent};letter-spacing:-0.4px;">${escapeHtml(total)}</div>
          </div>
        </div>
      </div>
    </div>
  `;

  const wrapper = document.createElement('div');
  wrapper.style.position = 'fixed';
  wrapper.style.left = '-99999px';
  wrapper.style.top = '0';
  wrapper.style.width = `${pxWidth}px`;
  wrapper.style.background = '#fff';
  wrapper.innerHTML = html;
  document.body.appendChild(wrapper);

  // Wait for logo to load if present
  const img = wrapper.querySelector('img') as HTMLImageElement | null;
  if (img) {
    try {
      if (img.complete && img.naturalWidth === 0) {
        // broken — ignore
      } else {
        await img.decode().catch(() => undefined);
      }
    } catch {
      /* noop */
    }
  }

  try {
    const canvas = await html2canvas(wrapper, {
      scale: 2,
      backgroundColor: '#ffffff',
      useCORS: true,
      logging: false,
    });
    return canvas;
  } finally {
    document.body.removeChild(wrapper);
  }
}

/** Relative luminance → decides light/dark text over a brand color. */
function isDark(hex: string): boolean {
  const [r, g, b] = hexToRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 < 0.6;
}

/** Full-bleed cover page: brand color band, big title, summary card. */
async function buildCoverCanvas(
  proposal: ProposalLike,
  options: Options,
  labels: typeof DEFAULT_LABELS,
  pxWidth: number,
  pxHeight: number,
): Promise<HTMLCanvasElement> {
  const primary = safeHexColor(options.primaryColor, '#3B82F6');
  const secondary = safeHexColor(options.secondaryColor, '#0F172A');
  const accent = safeHexColor(options.accentColor, '#22C55E');
  const isFree = !!options.watermark;
  const logo = safeImageSrc(isFree ? orcaMarkMono : options.logoDataUrl);
  const companyName = isFree ? options.companyName || 'Orca' : options.companyName || '';
  const tagline = options.tagline || '';
  const clientName = proposal.clients?.company || proposal.clients?.name || '';
  const generatedAt = formatDate(new Date().toISOString());
  const validUntil = proposal.valid_until ? formatDate(proposal.valid_until) : '';
  const total = formatCurrency(Number(proposal.total_amount), proposal.currency);

  const onDark = isDark(secondary);
  const fg = onDark ? '#ffffff' : '#0f172a';
  const fgMuted = onDark ? 'rgba(255,255,255,0.62)' : 'rgba(15,23,42,0.6)';
  const cardBg = onDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.05)';
  const cardBorder = onDark ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.12)';

  const metaCell = (label: string, value: string) => `
    <div style="flex:1;min-width:0;">
      <div style="font-size:10px;text-transform:uppercase;letter-spacing:1.4px;color:${fgMuted};margin-bottom:6px;">${escapeHtml(label)}</div>
      <div style="font-size:15px;font-weight:600;color:${fg};line-height:1.3;word-break:break-word;">${escapeHtml(value)}</div>
    </div>`;

  const html = `
    <div style="width:${pxWidth}px;height:${pxHeight}px;box-sizing:border-box;background:${secondary};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:${fg};display:flex;flex-direction:column;position:relative;overflow:hidden;">
      <div style="height:14px;background:${primary};"></div>

      <div style="padding:64px 72px 0 72px;display:flex;align-items:center;gap:18px;">
        ${logo ? `<img src="${escapeHtml(logo)}" alt="" style="height:60px;width:auto;max-width:240px;object-fit:contain;" crossorigin="anonymous" />` : ''}
        <div>
          ${companyName ? `<div style="font-size:20px;font-weight:700;letter-spacing:-0.3px;color:${fg};">${escapeHtml(companyName)}</div>` : ''}
          ${tagline ? `<div style="font-size:12px;color:${fgMuted};margin-top:3px;">${escapeHtml(tagline)}</div>` : ''}
        </div>
      </div>

      <div style="flex:1;display:flex;flex-direction:column;justify-content:center;padding:0 72px;">
        <div style="font-size:12px;text-transform:uppercase;letter-spacing:4px;color:${primary};font-weight:700;margin-bottom:20px;">
          ${escapeHtml(labels.coverLabel)}
        </div>
        <div style="font-size:60px;font-weight:800;letter-spacing:-1.6px;line-height:1.08;color:${fg};">
          ${escapeHtml(proposal.title)}
        </div>
        <div style="height:5px;width:96px;background:${accent};border-radius:3px;margin-top:32px;"></div>
      </div>

      <div style="padding:0 72px 64px 72px;">
        <div style="background:${cardBg};border:1px solid ${cardBorder};border-radius:16px;padding:28px 32px;">
          ${
            clientName
              ? `<div style="margin-bottom:22px;">
                  <div style="font-size:10px;text-transform:uppercase;letter-spacing:1.4px;color:${fgMuted};margin-bottom:6px;">${escapeHtml(labels.coverPreparedFor)}</div>
                  <div style="font-size:24px;font-weight:700;letter-spacing:-0.4px;color:${fg};">${escapeHtml(clientName)}</div>
                </div>`
              : ''
          }
          <div style="display:flex;gap:28px;align-items:flex-end;">
            ${metaCell(labels.generatedAt, generatedAt)}
            ${validUntil ? metaCell(labels.validUntil, validUntil) : ''}
            <div style="text-align:right;">
              <div style="font-size:10px;text-transform:uppercase;letter-spacing:1.4px;color:${fgMuted};margin-bottom:6px;">${escapeHtml(labels.grandTotal)}</div>
              <div style="font-size:32px;font-weight:800;letter-spacing:-0.8px;color:${accent};line-height:1.1;">${escapeHtml(total)}</div>
            </div>
          </div>
        </div>
      </div>

      <div style="height:10px;background:${accent};"></div>
    </div>
  `;

  const wrapper = document.createElement('div');
  wrapper.style.position = 'fixed';
  wrapper.style.left = '-99999px';
  wrapper.style.top = '0';
  wrapper.style.width = `${pxWidth}px`;
  wrapper.innerHTML = html;
  document.body.appendChild(wrapper);

  const img = wrapper.querySelector('img') as HTMLImageElement | null;
  if (img) await img.decode().catch(() => undefined);

  try {
    return await html2canvas(wrapper, { scale: 2, backgroundColor: secondary, useCORS: true, logging: false });
  } finally {
    document.body.removeChild(wrapper);
  }
}


function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function generateProposalPdf(
  proposal: ProposalLike,
  items: ItemLike[],
  options: Options = {},
) {
  const labels = { ...DEFAULT_LABELS, ...(options.labels || {}) };

  const primary = safeHexColor(options.primaryColor, '#3B82F6');
  const secondary = safeHexColor(options.secondaryColor, '#0F172A');
  const [pr, pg, pb] = hexToRgb(primary);
  const [sr, sg, sb] = hexToRgb(secondary);

  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 40;
  const contentWidth = pageWidth - margin * 2;
  const footerReserve = 36;

  // === Hero via html2canvas ===
  const heroPxWidth = 900; // virtual width; html2canvas scales x2
  const heroCanvas = await buildHeroCanvas(proposal, options, labels, heroPxWidth);
  const heroAspect = heroCanvas.height / heroCanvas.width;
  const heroHeightPt = contentWidth * heroAspect;
  const heroDataUrl = heroCanvas.toDataURL('image/jpeg', 0.92);

  let y = margin;

  // === Optional cover page (full bleed) ===
  if (options.cover) {
    const coverPxWidth = 900;
    const coverPxHeight = Math.round(coverPxWidth * (pageHeight / pageWidth));
    const coverCanvas = await buildCoverCanvas(proposal, options, labels, coverPxWidth, coverPxHeight);
    doc.addImage(
      coverCanvas.toDataURL('image/jpeg', 0.94),
      'JPEG',
      0,
      0,
      pageWidth,
      pageHeight,
      undefined,
      'FAST',
    );
    doc.addPage();
    y = margin;
  }


  doc.addImage(heroDataUrl, 'JPEG', margin, y, contentWidth, heroHeightPt, undefined, 'FAST');
  y += heroHeightPt + 18;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - footerReserve) {
      doc.addPage();
      y = margin;
    }
  };

  const renderTextSection = (label: string, text: string) => {
    ensureSpace(26);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(sr, sg, sb);
    doc.text(label, margin, y);
    y += 14;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(60, 60, 60);
    const wrapped = doc.splitTextToSize(text, contentWidth);
    for (const line of wrapped) {
      ensureSpace(14);
      doc.text(line, margin, y);
      y += 13;
    }
    y += 10;
  };

  if (proposal.description) {
    renderTextSection(labels.description, proposal.description);
  }

  // === Items table — native text ===
  ensureSpace(80);
  ensureSpace(0);
  autoTable(doc, {
    startY: y,
    head: [[labels.description, labels.qty, labels.unitPrice, labels.total]],
    body: items.map((i) => [
      i.description,
      String(i.quantity),
      formatCurrency(Number(i.unit_price), proposal.currency),
      formatCurrency(Number(i.total), proposal.currency),
    ]),
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontStyle: 'normal',
      fontSize: 10,
      cellPadding: 8,
      textColor: [30, 41, 59],
      lineColor: [226, 232, 240],
      lineWidth: 0.5,
      overflow: 'linebreak',
    },
    headStyles: {
      font: 'helvetica',
      fontStyle: 'bold',
      fillColor: [pr, pg, pb],
      textColor: [255, 255, 255],
      fontSize: 10,
      cellPadding: { top: 10, right: 8, bottom: 10, left: 8 },
      halign: 'left',
    },
    bodyStyles: {
      font: 'helvetica',
      fontStyle: 'normal',
    },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles: {
      0: { font: 'helvetica', fontStyle: 'normal' },
      1: { halign: 'right', cellWidth: 50, font: 'helvetica', fontStyle: 'normal' },
      2: { halign: 'right', cellWidth: 95, font: 'helvetica', fontStyle: 'normal' },
      3: { halign: 'right', cellWidth: 100, font: 'helvetica', fontStyle: 'bold' },
    },
    margin: { left: margin, right: margin, bottom: footerReserve },
  });

  // @ts-ignore
  y = doc.lastAutoTable.finalY + 12;

  // Subtotal / discount lines (only when a discount was applied)
  const pdfSubtotal = items.reduce((s, i) => s + Number(i.total || 0), 0);
  const pdfDiscount = discountValue(pdfSubtotal, proposal.discount_amount, proposal.discount_type);
  if (pdfDiscount > 0) {
    ensureSpace(34);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(80, 80, 80);
    const subText = formatCurrency(pdfSubtotal, proposal.currency);
    doc.text(`${labels.subtotal}:`, pageWidth - margin - doc.getTextWidth(subText) - 12, y, { align: 'right' });
    doc.setTextColor(15, 23, 42);
    doc.text(subText, pageWidth - margin, y, { align: 'right' });
    y += 14;

    const discLabel =
      proposal.discount_type === 'percent'
        ? `${labels.discount} (${Number(proposal.discount_amount)}%):`
        : `${labels.discount}:`;
    const discText = `- ${formatCurrency(pdfDiscount, proposal.currency)}`;
    doc.setTextColor(80, 80, 80);
    doc.text(discLabel, pageWidth - margin - doc.getTextWidth(discText) - 12, y, { align: 'right' });
    doc.setTextColor(15, 23, 42);
    doc.text(discText, pageWidth - margin, y, { align: 'right' });
    y += 16;
  }

  // Total line below table (mirrors hero card but native text, right-aligned)
  ensureSpace(28);
  const totalText = formatCurrency(Number(proposal.total_amount), proposal.currency);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(sr, sg, sb);
  const totalLabel = `${labels.grandTotal}:`;
  doc.text(totalLabel, pageWidth - margin - doc.getTextWidth(totalText) - 12, y, {
    align: 'right',
  });
  doc.setFontSize(13);
  doc.setTextColor(15, 23, 42);
  doc.text(totalText, pageWidth - margin, y, { align: 'right' });
  y += 24;

  // === Optional "Por que eu" block (short social proof) ===
  const whyMe = options.whyMe;
  if (whyMe && (whyMe.photoDataUrl || whyMe.credential || whyMe.testimonial)) {
    const photoSize = 56;
    ensureSpace(photoSize + 40);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(sr, sg, sb);
    doc.text(labels.whyMe, margin, y);
    y += 14;

    let textX = margin;
    let textWidth = contentWidth;
    const blockTop = y;
    if (whyMe.photoDataUrl) {
      try {
        doc.addImage(whyMe.photoDataUrl, 'JPEG', margin, y, photoSize, photoSize, undefined, 'FAST');
        textX = margin + photoSize + 14;
        textWidth = contentWidth - photoSize - 14;
      } catch {
        /* ignore broken photo */
      }
    }

    let ty = y + 4;
    if (whyMe.credential) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(60, 60, 60);
      for (const line of doc.splitTextToSize(whyMe.credential, textWidth)) {
        doc.text(line, textX, ty);
        ty += 13;
      }
    }
    y = Math.max(ty, blockTop + (whyMe.photoDataUrl ? photoSize : 0)) + 8;

    if (whyMe.testimonial) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(10);
      doc.setTextColor(90, 90, 90);
      for (const line of doc.splitTextToSize(`\u201C${whyMe.testimonial}\u201D`, contentWidth - 12)) {
        ensureSpace(14);
        doc.text(line, margin + 12, y);
        y += 13;
      }
      doc.setFont('helvetica', 'normal');
    }
    y += 12;
  }

  if (proposal.notes) renderTextSection(labels.notes, proposal.notes);
  if (proposal.terms) renderTextSection(labels.terms, proposal.terms);

  // === PIX QR code (owner's key — Orca does not process the payment) ===
  if (options.pix?.payload) {
    try {
      const qrDataUrl = await QRCode.toDataURL(options.pix.payload, { width: 512, margin: 1 });
      const qrSize = 110;
      ensureSpace(qrSize + 40);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(sr, sg, sb);
      doc.text(options.pix.title || 'Pagar com PIX', margin, y);
      y += 14;

      doc.addImage(qrDataUrl, 'PNG', margin, y, qrSize, qrSize, undefined, 'FAST');

      const textX = margin + qrSize + 16;
      const textWidth = contentWidth - qrSize - 16;
      let ty = y + 14;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(80, 80, 80);
      const intro = doc.splitTextToSize(
        options.pix.instructions ||
          'Escaneie o QR code no app do seu banco ou use o código PIX copia e cola abaixo.',
        textWidth,
      );
      for (const line of intro) {
        doc.text(line, textX, ty);
        ty += 12;
      }

      if (options.pix.merchantName) {
        ty += 4;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(30, 41, 59);
        doc.text(options.pix.merchantName, textX, ty);
        ty += 14;
      }

      doc.setFont('courier', 'normal');
      doc.setFontSize(6.5);
      doc.setTextColor(120, 120, 120);
      const payloadLines = doc.splitTextToSize(options.pix.payload, textWidth);
      for (const line of payloadLines) {
        doc.text(line, textX, ty);
        ty += 8;
      }

      y = Math.max(y + qrSize, ty) + 18;
    } catch {
      /* QR generation failure must not break the PDF */
    }
  }

  // === Owner's card payment link (Orca does not process the payment) ===
  if (options.paymentLink?.url) {
    ensureSpace(60);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(sr, sg, sb);
    doc.text(options.paymentLink.title || 'Pagar com cartão', margin, y);
    y += 14;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(80, 80, 80);
    for (const line of doc.splitTextToSize(options.paymentLink.label || '', contentWidth)) {
      doc.text(line, margin, y);
      y += 12;
    }
    doc.setTextColor(37, 99, 235);
    for (const line of doc.splitTextToSize(options.paymentLink.url, contentWidth)) {
      doc.textWithLink(line, margin, y, { url: options.paymentLink.url });
      y += 12;
    }
    y += 12;
  }

  // === Annex: products with technical description and images ===
  if (options.products?.length) {
    doc.addPage();
    y = margin;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(sr, sg, sb);
    doc.text(options.annexTitle || 'Anexo — Produtos', margin, y);
    y += 22;
    const imgSize = (contentWidth - 20) / 3;
    for (let i = 0; i < options.products.length; i++) {
      const p = options.products[i];
      ensureSpace(40);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(30, 41, 59);
      doc.text(`${options.annexProductLabel || 'Produto'} ${String.fromCharCode(65 + (i % 26))} — ${p.name}`, margin, y);
      y += 15;
      if (p.description) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.5);
        doc.setTextColor(60, 60, 60);
        for (const line of doc.splitTextToSize(p.description, contentWidth)) {
          ensureSpace(13);
          doc.text(line, margin, y);
          y += 12;
        }
      }
      if (p.imageUrls?.length) {
        y += 6;
        ensureSpace(imgSize + 10);
        let x = margin;
        for (const url of p.imageUrls.slice(0, 3)) {
          try {
            const dataUrl = await urlToJpegDataUrl(url);
            doc.addImage(dataUrl, 'JPEG', x, y, imgSize, imgSize, undefined, 'FAST');
          } catch { /* skip broken image */ }
          x += imgSize + 10;
        }
        y += imgSize + 10;
      }
      y += 12;
    }
  }



  // === Footer + watermark on every page (cover page stays clean) ===
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    if (options.cover && i === 1) continue;
    doc.setPage(i);



    if (options.watermark) {
      // @ts-ignore
      const gs = (doc as any).GState ? new (doc as any).GState({ opacity: 0.07 }) : null;
      if (gs) (doc as any).setGState(gs);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(120);
      doc.setTextColor(15, 23, 42);
      doc.text(labels.watermark, pageWidth / 2, pageHeight / 2, {
        align: 'center',
        angle: -28,
      });
      // reset opacity
      // @ts-ignore
      const gs2 = (doc as any).GState ? new (doc as any).GState({ opacity: 1 }) : null;
      if (gs2) (doc as any).setGState(gs2);
    }

    // Footer
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.5);
    doc.line(margin, pageHeight - 26, pageWidth - margin, pageHeight - 26);

    if (options.publicUrlBase) {
      const url = `${options.publicUrlBase}/p/${proposal.public_code}`;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(120, 120, 120);
      doc.text(url, margin, pageHeight - 14);
    }

    if (options.showPoweredBy !== false) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(150, 150, 150);
      doc.text(labels.poweredBy, pageWidth / 2, pageHeight - 14, { align: 'center' });
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(150, 150, 150);
    doc.text(`${i} / ${pageCount}`, pageWidth - margin, pageHeight - 14, { align: 'right' });
  }

  doc.save(`proposta-${proposal.public_code}.pdf`);
}

/** Loads an image URL and returns a square-cropped JPEG data URL for the PDF. */
async function urlToJpegDataUrl(url: string): Promise<string> {
  const blob = await (await fetch(url)).blob();
  const bmp = await createImageBitmap(blob);
  const side = Math.min(bmp.width, bmp.height);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = Math.min(side, 800);
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bmp, (bmp.width - side) / 2, (bmp.height - side) / 2, side, side, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.82);
}
