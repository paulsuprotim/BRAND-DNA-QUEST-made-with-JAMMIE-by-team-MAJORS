import { ArchetypeId, ArchetypePalette, ShareFormat } from '../types/quiz';

export interface ShareCardExportData {
  primaryName: string;
  secondaryName: string;
  headline: string;
  description: string;
  keywords: [string, string, string];
  palette: ArchetypePalette;
  motif: ArchetypeId;
  filenameSlug: string;
  referralUrl: string;
  format: ShareFormat;
}

export const SHARE_FORMAT_SPECS: Record<
  ShareFormat,
  { width: number; height: number; label: string; dimensionsText: string; aspectClass: string }
> = {
  story: {
    width: 1080,
    height: 1920,
    label: 'Instagram Story',
    dimensionsText: '1080 × 1920',
    aspectClass: 'aspect-[9/16]',
  },
  feed: {
    width: 1080,
    height: 1350,
    label: 'Instagram Feed',
    dimensionsText: '1080 × 1350',
    aspectClass: 'aspect-[4/5]',
  },
  linkedin: {
    width: 1200,
    height: 1200,
    label: 'LinkedIn',
    dimensionsText: '1200 × 1200',
    aspectClass: 'aspect-square',
  },
};

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 6
): number {
  const words = text.split(' ');
  let line = '';
  let currentY = y;
  let lineCount = 0;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
      lineCount += 1;
      if (lineCount >= maxLines) {
        return currentY;
      }
    } else {
      line = testLine;
    }
  }
  if (line && lineCount < maxLines) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawCardMotif(
  ctx: CanvasRenderingContext2D,
  motif: ArchetypeId,
  palette: ArchetypePalette,
  centerX: number,
  centerY: number,
  scale: number
) {
  const { cardAccent, cardSecondary, cardText } = palette;
  ctx.save();
  ctx.translate(centerX - 60 * scale, centerY - 60 * scale);
  ctx.scale(scale, scale);

  switch (motif) {
    case 'disruptor': {
      ctx.strokeStyle = cardAccent;
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(60, 60, 46, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = cardAccent;
      ctx.beginPath();
      ctx.moveTo(68, 14);
      ctx.lineTo(34, 64);
      ctx.lineTo(58, 64);
      ctx.lineTo(50, 106);
      ctx.lineTo(88, 54);
      ctx.lineTo(62, 54);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = cardSecondary;
      ctx.beginPath();
      ctx.arc(92, 28, 7, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'visionary': {
      ctx.fillStyle = cardAccent;
      ctx.globalAlpha = 0.16;
      ctx.beginPath();
      ctx.arc(60, 60, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.strokeStyle = cardAccent;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(14, 60);
      ctx.bezierCurveTo(28, 34, 45, 24, 60, 24);
      ctx.bezierCurveTo(75, 24, 92, 34, 106, 60);
      ctx.bezierCurveTo(92, 86, 75, 96, 60, 96);
      ctx.bezierCurveTo(45, 96, 28, 86, 14, 60);
      ctx.stroke();

      ctx.fillStyle = cardSecondary;
      ctx.beginPath();
      ctx.arc(60, 60, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = cardText;
      ctx.beginPath();
      ctx.arc(60, 60, 7, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'connector': {
      ctx.globalAlpha = 0.88;
      ctx.fillStyle = cardAccent;
      ctx.beginPath();
      ctx.arc(44, 54, 24, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = cardSecondary;
      ctx.beginPath();
      ctx.arc(76, 54, 24, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 1;
      ctx.strokeStyle = cardText;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(60, 78, 22, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'innovator': {
      ctx.strokeStyle = cardAccent;
      ctx.lineWidth = 3.5;
      drawRoundedRect(ctx, 22, 22, 76, 76, 18);
      ctx.stroke();

      ctx.strokeStyle = cardSecondary;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(60, 14);
      ctx.lineTo(60, 36);
      ctx.moveTo(60, 84);
      ctx.lineTo(60, 106);
      ctx.moveTo(14, 60);
      ctx.lineTo(36, 60);
      ctx.moveTo(84, 60);
      ctx.lineTo(106, 60);
      ctx.stroke();

      ctx.fillStyle = cardAccent;
      ctx.beginPath();
      ctx.moveTo(60, 34);
      ctx.lineTo(86, 60);
      ctx.lineTo(60, 86);
      ctx.lineTo(34, 60);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = cardText;
      ctx.beginPath();
      ctx.arc(60, 60, 8, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'guardian': {
      ctx.fillStyle = cardSecondary;
      ctx.globalAlpha = 0.18;
      ctx.beginPath();
      ctx.moveTo(60, 14);
      ctx.lineTo(96, 28);
      ctx.lineTo(96, 56);
      ctx.bezierCurveTo(96, 81, 79, 98, 60, 106);
      ctx.bezierCurveTo(41, 98, 24, 81, 24, 56);
      ctx.lineTo(24, 28);
      ctx.closePath();
      ctx.fill();

      ctx.globalAlpha = 1;
      ctx.strokeStyle = cardAccent;
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.strokeStyle = cardSecondary;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(44, 60);
      ctx.lineTo(55, 71);
      ctx.lineTo(78, 46);
      ctx.stroke();
      break;
    }
    case 'creator': {
      ctx.fillStyle = cardAccent;
      ctx.beginPath();
      ctx.arc(38, 40, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = cardSecondary;
      drawRoundedRect(ctx, 58, 22, 38, 38, 10);
      ctx.fill();

      ctx.strokeStyle = cardText;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(24, 94);
      ctx.bezierCurveTo(24, 72, 44, 62, 64, 62);
      ctx.bezierCurveTo(84, 62, 96, 74, 96, 94);
      ctx.closePath();
      ctx.stroke();
      break;
    }
    case 'strategist': {
      ctx.fillStyle = cardAccent;
      drawRoundedRect(ctx, 20, 20, 34, 34, 6);
      ctx.fill();

      ctx.strokeStyle = cardText;
      ctx.lineWidth = 3.5;
      drawRoundedRect(ctx, 66, 20, 34, 34, 6);
      ctx.stroke();

      ctx.strokeStyle = cardSecondary;
      drawRoundedRect(ctx, 20, 66, 34, 34, 6);
      ctx.stroke();

      ctx.fillStyle = cardSecondary;
      ctx.beginPath();
      ctx.arc(83, 83, 17, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'explorer': {
      ctx.strokeStyle = cardText;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(60, 60, 44, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = cardAccent;
      ctx.beginPath();
      ctx.moveTo(60, 22);
      ctx.lineTo(72, 54);
      ctx.lineTo(102, 60);
      ctx.lineTo(72, 68);
      ctx.lineTo(60, 98);
      ctx.lineTo(48, 68);
      ctx.lineTo(18, 60);
      ctx.lineTo(48, 54);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = cardSecondary;
      ctx.beginPath();
      ctx.arc(60, 60, 9, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }

  ctx.restore();
}

export async function downloadShareCardPng(data: ShareCardExportData): Promise<void> {
  const spec = SHARE_FORMAT_SPECS[data.format];
  const { width, height } = spec;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize canvas context');
  }

  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed cleanly
    }
  }

  const { cardBg, cardAccent, cardSecondary, cardText, cardMutedText, badgeBg, badgeText } =
    data.palette;

  const isCompactHeight = height <= 1350;
  const padX = Math.round(width * 0.09);
  const contentWidth = width - padX * 2;

  ctx.fillStyle = cardBg;
  ctx.fillRect(0, 0, width, height);

  // Ambient geometric circles
  ctx.save();
  ctx.globalAlpha = 0.14;
  ctx.fillStyle = cardAccent;
  ctx.beginPath();
  ctx.arc(width * 0.88, height * 0.14, isCompactHeight ? 180 : 240, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = cardSecondary;
  ctx.beginPath();
  ctx.arc(width * 0.12, height * 0.85, isCompactHeight ? 200 : 280, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Outer frame
  ctx.strokeStyle = cardText;
  ctx.globalAlpha = 0.2;
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 48, 48, width - 96, height - 96, 44);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Header metadata
  const headerY = isCompactHeight ? 118 : 156;
  ctx.fillStyle = cardMutedText;
  ctx.font = '500 24px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('BRAND DNA QUEST', padX, headerY);

  ctx.fillStyle = cardAccent;
  ctx.textAlign = 'right';
  ctx.fillText('10 CHECKPOINTS · 10 SPARKS', width - padX, headerY);
  ctx.textAlign = 'left';

  // Emblem tile
  const emblemSize = isCompactHeight ? 150 : 220;
  const emblemY = isCompactHeight ? 160 : 220;
  ctx.save();
  ctx.fillStyle = data.palette.surfaceTint;
  drawRoundedRect(ctx, padX, emblemY, emblemSize, emblemSize, 36);
  ctx.fill();
  ctx.strokeStyle = cardText;
  ctx.globalAlpha = 0.16;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();

  drawCardMotif(
    ctx,
    data.motif,
    data.palette,
    padX + emblemSize / 2,
    emblemY + emblemSize / 2,
    isCompactHeight ? 1.15 : 1.6
  );

  // Secondary archetype tag beside emblem
  const badgeBoxX = padX + emblemSize + 30;
  ctx.fillStyle = cardMutedText;
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillText('PRIMARY ARCHETYPE', badgeBoxX, emblemY + 52);

  ctx.fillStyle = cardAccent;
  ctx.font = '700 28px "Hanken Grotesk", system-ui, sans-serif';
  ctx.fillText(`Secondary: ${data.secondaryName}`, badgeBoxX, emblemY + 98);

  // Accent bar
  const barY = emblemY + emblemSize + (isCompactHeight ? 28 : 42);
  ctx.fillStyle = cardAccent;
  drawRoundedRect(ctx, padX, barY, 118, 10, 5);
  ctx.fill();

  // Primary Archetype Title
  const titleSize = isCompactHeight ? 116 : 146;
  ctx.fillStyle = cardText;
  ctx.font = `900 ${titleSize}px "Sofia Sans Extra Condensed", "Arial Narrow", sans-serif`;
  let cursorY = wrapText(ctx, data.primaryName.toUpperCase(), padX, barY + titleSize * 0.96, contentWidth, titleSize * 0.9, 2);

  // Headline
  ctx.fillStyle = cardSecondary;
  ctx.font = `700 ${isCompactHeight ? 32 : 38}px "Hanken Grotesk", system-ui, sans-serif`;
  cursorY = wrapText(ctx, data.headline, padX, cursorY + (isCompactHeight ? 8 : 14), contentWidth, isCompactHeight ? 42 : 48, 2);

  // Description
  ctx.fillStyle = cardMutedText;
  ctx.font = `400 ${isCompactHeight ? 27 : 33}px "Hanken Grotesk", system-ui, sans-serif`;
  cursorY = wrapText(
    ctx,
    data.description,
    padX,
    cursorY + (isCompactHeight ? 16 : 26),
    contentWidth,
    isCompactHeight ? 38 : 46,
    4
  );

  // Keywords
  const footerTop = height - (isCompactHeight ? 326 : 410);
  const keywordsDividerY = Math.min(Math.max(cursorY + 22, footerTop - 160), footerTop - 135);

  ctx.strokeStyle = cardText;
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, keywordsDividerY);
  ctx.lineTo(width - padX, keywordsDividerY);
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.fillStyle = cardMutedText;
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillText('THREE PERSONALITY KEYWORDS', padX, keywordsDividerY + 44);

  ctx.fillStyle = cardText;
  ctx.font = `700 ${isCompactHeight ? 32 : 38}px "Hanken Grotesk", system-ui, sans-serif`;
  ctx.fillText(data.keywords.join('  ·  '), padX, keywordsDividerY + 94);

  // Bottom invitation & referral URL
  ctx.strokeStyle = cardText;
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, footerTop);
  ctx.lineTo(width - padX, footerTop);
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.fillStyle = cardAccent;
  ctx.font = `900 ${isCompactHeight ? 40 : 48}px "Fraunces", Georgia, serif`;
  ctx.fillText('Discover Your Brand DNA', padX, footerTop + 68);

  ctx.fillStyle = cardText;
  ctx.font = `500 ${isCompactHeight ? 26 : 32}px "Hanken Grotesk", system-ui, sans-serif`;
  ctx.fillText('10 Checkpoints · Team MAJORS · Next Bet 2026', padX, footerTop + 114);

  // CTA pill graphic + Made with Jammie (measured dynamically)
  const btnY = footerTop + (isCompactHeight ? 146 : 166);
  const ctaLabel = 'START YOUR JOURNEY →';
  ctx.font = `700 ${isCompactHeight ? 23 : 26}px "Hanken Grotesk", system-ui, sans-serif`;
  const ctaTextWidth = ctx.measureText(ctaLabel).width;
  const pillWidth = Math.min(contentWidth - 220, Math.ceil(ctaTextWidth + 64));
  const pillHeight = isCompactHeight ? 66 : 74;

  ctx.fillStyle = badgeBg;
  drawRoundedRect(ctx, padX, btnY, pillWidth, pillHeight, pillHeight / 2);
  ctx.fill();

  ctx.fillStyle = badgeText;
  ctx.textAlign = 'center';
  ctx.fillText(ctaLabel, padX + pillWidth / 2, btnY + (isCompactHeight ? 41 : 46));

  ctx.fillStyle = cardMutedText;
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText('MADE WITH JAMMIE', width - padX, btnY + (isCompactHeight ? 40 : 45));
  ctx.textAlign = 'left';

  // Tracked URL reference
  let shortRef = data.referralUrl;
  try {
    const u = new URL(data.referralUrl);
    shortRef = `${u.host}${u.search}`.slice(0, 64);
  } catch {
    shortRef = data.referralUrl.slice(0, 64);
  }
  ctx.fillStyle = cardMutedText;
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText(`REF: ${shortRef}`, padX, height - 84);

  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `brand-dna-quest-${data.filenameSlug}-${data.format}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
