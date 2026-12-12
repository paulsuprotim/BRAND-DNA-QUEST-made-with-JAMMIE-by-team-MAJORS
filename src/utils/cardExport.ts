import { PersonalityArchetype } from '../types/quiz';

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(' ');
  let line = '';
  let currentY = y;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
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

function drawArchetypeEmblem(
  ctx: CanvasRenderingContext2D,
  archetype: PersonalityArchetype,
  centerX: number,
  centerY: number,
  scale: number
) {
  const { cardAccent, cardSecondary, cardText } = archetype.palette;
  ctx.save();
  ctx.translate(centerX - 60 * scale, centerY - 60 * scale);
  ctx.scale(scale, scale);

  switch (archetype.motif) {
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

/**
 * Renders a crisp 1080x1920 (9:16 Instagram Story) PNG for the archetype
 * using the Jammie typography and visual identity, then triggers download.
 */
export async function downloadResultCardPng(archetype: PersonalityArchetype): Promise<void> {
  const width = 1080;
  const height = 1920;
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
      // Proceed cleanly even if custom webfont loading failed offline
    }
  }

  const { cardBg, cardAccent, cardSecondary, cardText, cardMutedText, badgeBg, badgeText } =
    archetype.palette;

  // Base 9:16 background
  ctx.fillStyle = cardBg;
  ctx.fillRect(0, 0, width, height);

  // Subtle geometric ambient shapes
  ctx.save();
  ctx.globalAlpha = 0.14;
  ctx.fillStyle = cardAccent;
  ctx.beginPath();
  ctx.arc(width * 0.88, height * 0.14, 240, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = cardSecondary;
  ctx.beginPath();
  ctx.arc(width * 0.12, height * 0.84, 280, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Outer editorial frame hairline
  ctx.strokeStyle = cardText;
  ctx.globalAlpha = 0.2;
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 56, 56, width - 112, height - 112, 48);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Top JetBrains Mono micro label
  ctx.fillStyle = cardMutedText;
  ctx.font = '500 26px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('BRAND DNA', 112, 160);

  ctx.fillStyle = cardAccent;
  ctx.textAlign = 'right';
  ctx.fillText('BRAND ARCHETYPE', width - 112, 160);
  ctx.textAlign = 'left';

  // Emblem surface tile
  ctx.save();
  ctx.fillStyle = archetype.palette.surfaceTint;
  drawRoundedRect(ctx, 112, 240, 250, 250, 44);
  ctx.fill();
  ctx.strokeStyle = cardText;
  ctx.globalAlpha = 0.16;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();

  drawArchetypeEmblem(ctx, archetype, 237, 365, 1.8);

  // Accent bar under emblem
  ctx.fillStyle = cardAccent;
  drawRoundedRect(ctx, 112, 540, 128, 12, 6);
  ctx.fill();

  // Archetype Name (Sofia Sans Extra Condensed)
  ctx.fillStyle = cardText;
  ctx.font = '900 148px "Sofia Sans Extra Condensed", "Arial Narrow", sans-serif';
  ctx.fillText(archetype.name, 112, 695);

  // Tagline (Hanken Grotesk)
  ctx.fillStyle = cardSecondary;
  ctx.font = '700 42px "Hanken Grotesk", system-ui, sans-serif';
  let nextY = wrapText(ctx, archetype.tagline, 112, 785, width - 224, 54);

  // Description (Hanken Grotesk)
  ctx.fillStyle = cardMutedText;
  ctx.font = '400 37px "Hanken Grotesk", system-ui, sans-serif';
  nextY = wrapText(ctx, archetype.description, 112, nextY + 42, width - 224, 54);

  // Hairline divider before keywords
  const keywordsY = Math.max(nextY + 60, 1200);
  ctx.strokeStyle = cardText;
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(112, keywordsY);
  ctx.lineTo(width - 112, keywordsY);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Three Keywords
  ctx.fillStyle = cardMutedText;
  ctx.font = '500 24px "JetBrains Mono", monospace';
  ctx.fillText('THREE PERSONALITY KEYWORDS', 112, keywordsY + 56);

  ctx.fillStyle = cardText;
  ctx.font = '700 40px "Hanken Grotesk", system-ui, sans-serif';
  ctx.fillText(archetype.keywords.join('  ·  '), 112, keywordsY + 118);

  // Bottom viral loop & Jammie attribution + waitlist CTA pill
  ctx.strokeStyle = cardText;
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(112, 1495);
  ctx.lineTo(width - 112, 1495);
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.fillStyle = cardAccent;
  ctx.font = '900 50px "Fraunces", Georgia, serif';
  ctx.fillText("What's Your Brand DNA?", 112, 1585);

  ctx.fillStyle = cardText;
  ctx.font = '500 34px "Hanken Grotesk", system-ui, sans-serif';
  ctx.fillText('Discover yours in 60 seconds.', 112, 1645);

  // Waitlist CTA button graphic
  ctx.fillStyle = badgeBg;
  drawRoundedRect(ctx, 112, 1690, 520, 84, 42);
  ctx.fill();

  ctx.fillStyle = badgeText;
  ctx.font = '700 30px "Hanken Grotesk", system-ui, sans-serif';
  ctx.fillText('Join the Jammie Waitlist  →', 160, 1742);

  ctx.fillStyle = cardMutedText;
  ctx.font = '500 24px "JetBrains Mono", monospace';
  ctx.fillText('MADE WITH JAMMIE', 112, 1828);

  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `brand-dna-${archetype.id}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
