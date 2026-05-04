const PDFDocument = require('pdfkit');

// ── Color palette (matches frontend design system) ──
const COLORS = {
  primary:    '#001624',
  secondary:  '#006c49',
  moderate:   '#92400E',
  harmful:    '#991B1B',
  unknown:    '#73777d',
  surface:    '#f8f9ff',
  border:     '#c3c7cd',
  textMuted:  '#42474c',
  white:      '#ffffff',
  accent:     '#eaf1ff',
};

function statusColor(status) {
  if (status === 'Safe')     return COLORS.secondary;
  if (status === 'Moderate') return COLORS.moderate;
  if (status === 'Harmful')  return COLORS.harmful;
  return COLORS.unknown;
}

function scoreColor(score) {
  if (score >= 75) return COLORS.secondary;
  if (score >= 50) return COLORS.moderate;
  return COLORS.harmful;
}

function scoreLabel(score) {
  if (score >= 80) return 'EXCELLENT SAFETY MARGIN';
  if (score >= 60) return 'GOOD SAFETY MARGIN';
  if (score >= 40) return 'MODERATE RISK DETECTED';
  return 'HIGH RISK — REVIEW NOW';
}

/**
 * Generate a clinical analysis PDF report
 * @param {object} scanData  - scan result object
 * @param {object} userData  - user info { fullName, email, role, organization }
 * @returns {PDFDocument}    - pdfkit document (pipe to response)
 */
function generatePDF(scanData, userData = {}) {
  const doc = new PDFDocument({
    size: 'A4',
    margins: { top: 50, bottom: 50, left: 50, right: 50 },
    info: {
      Title:    `Atoxen Clinical Report — ${scanData.batchId || 'Report'}`,
      Author:   'Atoxen AI',
      Subject:  'Ingredient Safety Analysis',
      Creator:  'Atoxen v2.0',
    },
  });

  const W = doc.page.width  - 100; // usable width
  const L = 50;                     // left margin

  // ── Helper: horizontal rule ──
  const hr = (y, color = COLORS.border) => {
    doc.moveTo(L, y).lineTo(L + W, y).strokeColor(color).lineWidth(0.5).stroke();
  };

  // ── Helper: filled rect ──
  const rect = (x, y, w, h, color) => {
    doc.rect(x, y, w, h).fillColor(color).fill();
  };

  // ── Helper: pill badge ──
  const badge = (x, y, text, color) => {
    const tw = doc.fontSize(8).widthOfString(text);
    const bw = tw + 16;
    doc.roundedRect(x, y - 2, bw, 14, 4).fillColor(color).fillOpacity(0.12).fill();
    doc.fillColor(color).fillOpacity(1).fontSize(8).font('Helvetica-Bold').text(text, x + 8, y + 1);
  };

  // ══════════════════════════════════════════
  // HEADER
  // ══════════════════════════════════════════
  rect(0, 0, doc.page.width, 80, COLORS.primary);

  // Logo text
  doc.fillColor(COLORS.white).fontSize(20).font('Helvetica-Bold')
     .text('ATOXEN', L, 22);
  doc.fillColor(COLORS.secondary).fontSize(9).font('Helvetica')
     .text('PURE INGREDIENTS. SMARTER CHOICES.', L, 46);

  // Report title (right side)
  doc.fillColor(COLORS.white).fontSize(11).font('Helvetica-Bold')
     .text('CLINICAL ANALYSIS REPORT', 0, 22, { align: 'right', width: doc.page.width - 50 });
  doc.fillColor('#aecae2').fontSize(8).font('Helvetica')
     .text(`BATCH-ID: ${scanData.batchId || 'N/A'}`, 0, 40, { align: 'right', width: doc.page.width - 50 });

  // Green accent bar at bottom of header
  rect(0, 76, doc.page.width, 4, COLORS.secondary);

  let y = 100;

  // ══════════════════════════════════════════
  // META INFO ROW
  // ══════════════════════════════════════════
  doc.fillColor(COLORS.textMuted).fontSize(8).font('Helvetica');

  const scanDate = scanData.timestamp
    ? new Date(scanData.timestamp).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  const metaItems = [
    ['Date',         scanDate],
    ['Clinician',    userData.fullName || 'N/A'],
    ['Organization', userData.organization || 'N/A'],
    ['Product',      scanData.product || 'Unknown'],
  ];

  const colW = W / metaItems.length;
  metaItems.forEach(([label, value], i) => {
    const x = L + i * colW;
    doc.fillColor(COLORS.textMuted).fontSize(7).font('Helvetica-Bold')
       .text(label.toUpperCase(), x, y, { width: colW - 10 });
    doc.fillColor(COLORS.primary).fontSize(9).font('Helvetica')
       .text(value, x, y + 10, { width: colW - 10 });
  });

  y += 35;
  hr(y);
  y += 15;

  // ══════════════════════════════════════════
  // EXECUTIVE SUMMARY
  // ══════════════════════════════════════════
  doc.fillColor(COLORS.primary).fontSize(14).font('Helvetica-Bold')
     .text('Executive Summary', L, y);
  y += 22;

  // Score box (left)
  const scoreBoxW = 160;
  const scoreBoxH = 90;
  doc.roundedRect(L, y, scoreBoxW, scoreBoxH, 6)
     .fillColor(COLORS.accent).fillOpacity(0.6).fill();
  doc.fillOpacity(1);

  const sc = scoreColor(scanData.score);
  doc.fillColor(sc).fontSize(42).font('Helvetica-Bold')
     .text(String(scanData.score), L, y + 12, { width: scoreBoxW, align: 'center' });
  doc.fillColor(COLORS.textMuted).fontSize(8).font('Helvetica')
     .text('/ 100', L, y + 56, { width: scoreBoxW, align: 'center' });
  doc.fillColor(sc).fontSize(7).font('Helvetica-Bold')
     .text(scoreLabel(scanData.score), L, y + 70, { width: scoreBoxW, align: 'center' });

  // Risk distribution bars (right of score box)
  const barX = L + scoreBoxW + 20;
  const barW = W - scoreBoxW - 20;
  const summary = scanData.summary || {};
  const total   = summary.total || 1;

  const bars = [
    { label: 'Safe Components',  count: summary.safe     || 0, color: COLORS.secondary },
    { label: 'Moderate Concern', count: summary.moderate || 0, color: COLORS.moderate  },
    { label: 'Flagged Hazards',  count: summary.harmful  || 0, color: COLORS.harmful   },
    { label: 'Unclassified',     count: summary.unknown  || 0, color: COLORS.unknown   },
  ];

  let barY = y + 5;
  bars.forEach(({ label, count, color }) => {
    const pct = Math.round((count / total) * 100);
    doc.fillColor(COLORS.textMuted).fontSize(8).font('Helvetica')
       .text(`${label}`, barX, barY)
       .text(`${pct}%  (${count})`, barX + barW - 60, barY, { width: 60, align: 'right' });
    barY += 12;
    // Track
    doc.roundedRect(barX, barY, barW, 6, 3).fillColor('#e5eeff').fill();
    // Fill
    if (pct > 0) {
      doc.roundedRect(barX, barY, Math.max(6, (pct / 100) * barW), 6, 3).fillColor(color).fill();
    }
    barY += 14;
  });

  y += scoreBoxH + 20;
  hr(y);
  y += 15;

  // ══════════════════════════════════════════
  // INGREDIENT INTELLIGENCE TABLE
  // ══════════════════════════════════════════
  doc.fillColor(COLORS.primary).fontSize(14).font('Helvetica-Bold')
     .text('Ingredient Intelligence', L, y);
  y += 20;

  // Table header
  rect(L, y, W, 18, COLORS.primary);
  const cols = [
    { label: 'INGREDIENT',     x: L + 6,       w: 140 },
    { label: 'HAZARD',         x: L + 150,      w: 65  },
    { label: 'CLINICAL INSIGHT', x: L + 220,    w: W - 175 },
  ];

  doc.fillColor(COLORS.white).fontSize(7).font('Helvetica-Bold');
  cols.forEach(({ label, x, w }) => doc.text(label, x, y + 5, { width: w }));
  y += 20;

  // Rows
  const ingredients = scanData.ingredients || [];
  ingredients.forEach((ing, idx) => {
    const rowH = 22;
    const insight = ing.explanation || ing.description || '—';
    const insightLines = Math.ceil(doc.fontSize(8).widthOfString(insight) / (W - 175)) + 1;
    const dynamicH = Math.max(rowH, insightLines * 10 + 8);

    // Check page break
    if (y + dynamicH > doc.page.height - 80) {
      doc.addPage();
      y = 50;
    }

    // Alternating row background
    if (idx % 2 === 0) {
      rect(L, y, W, dynamicH, COLORS.surface);
    }

    // Ingredient name
    doc.fillColor(COLORS.primary).fontSize(8).font('Helvetica-Bold')
       .text(ing.name || '—', L + 6, y + 6, { width: 138 });

    // Status badge
    const sc = statusColor(ing.status);
    badge(L + 150, y + 6, ing.status || 'Unknown', sc);

    // Clinical insight
    doc.fillColor(COLORS.textMuted).fontSize(7.5).font('Helvetica')
       .text(insight.slice(0, 200), L + 220, y + 6, { width: W - 175, lineGap: 1 });

    y += dynamicH;

    // Row border
    doc.moveTo(L, y).lineTo(L + W, y).strokeColor(COLORS.border).lineWidth(0.3).stroke();
  });

  y += 20;

  // ══════════════════════════════════════════
  // METHODOLOGY
  // ══════════════════════════════════════════
  if (y + 80 > doc.page.height - 80) { doc.addPage(); y = 50; }

  rect(L, y, W, 70, COLORS.accent);
  doc.fillColor(COLORS.primary).fontSize(11).font('Helvetica-Bold')
     .text('Methodology & Data Provenance', L + 10, y + 10);
  doc.fillColor(COLORS.textMuted).fontSize(8).font('Helvetica')
     .text(
       'Atoxen clinical evaluations are cross-referenced against the FDA Inactive Ingredient Database (IID), ' +
       'the European Chemicals Agency (ECHA), and the Cosmetic Ingredient Review (CIR) expert panel reports. ' +
       'Risk profiles are dynamically adjusted based on concentration limits and application vectors.',
       L + 10, y + 26, { width: W - 20, lineGap: 2 }
     );

  y += 80;

  // ══════════════════════════════════════════
  // FOOTER
  // ══════════════════════════════════════════
  const footerY = doc.page.height - 45;
  rect(0, footerY, doc.page.width, 45, COLORS.primary);

  doc.fillColor('#aecae2').fontSize(7).font('Helvetica')
     .text(
       '⚠  This report is AI-generated for informational purposes only. Not a substitute for professional medical advice.',
       L, footerY + 8, { width: W - 100 }
     );
  doc.fillColor(COLORS.secondary).fontSize(7).font('Helvetica-Bold')
     .text('atoxen.ai', 0, footerY + 8, { align: 'right', width: doc.page.width - 50 });
  doc.fillColor('#aecae2').fontSize(7).font('Helvetica')
     .text(`© ${new Date().getFullYear()} Atoxen Inc.`, 0, footerY + 22, { align: 'right', width: doc.page.width - 50 });

  doc.end();
  return doc;
}

module.exports = { generatePDF };
