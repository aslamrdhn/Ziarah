export type StoryCardVariant = 'karomah' | 'barokah_doa';

export interface StoryCardPayload {
  variant: StoryCardVariant;
  title: string;
  subtitle?: string;
  excerpt?: string;
  sourceLabel?: string;
  pagePath?: string;
}

const DEFAULT_ORIGIN = 'https://ziarahnusantara.my.id';

/**
 * Cleans article/karomah text into a readable excerpt suitable for a 9:16 Story card.
 * Strips HTML markers, markdown asterisks, and leading numbered section headings.
 */
export function cleanStoryExcerpt(raw?: string, maxChars = 230): string {
  if (!raw || typeof raw !== 'string') return '';

  const cleaned = raw
    .replace(/<!--more-->/gi, ' ')
    .replace(/^\s*\d+\.\s+[^\n]+\n+/g, '')
    .replace(/\n\s*\d+\.\s+[^\n]+\n+/g, ' ')
    .replace(/\*\*|\*|__|`/g, '')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return '';
  if (cleaned.length <= maxChars) return cleaned;

  const slice = cleaned.slice(0, maxChars);
  const lastSpace = slice.lastIndexOf(' ');
  const trimmed = lastSpace > Math.floor(maxChars * 0.65) ? slice.slice(0, lastSpace) : slice;
  return `${trimmed.replace(/[,;:\-–—]+$/, '').trim()}...`;
}

export function getDefaultStoryExcerpt(variant: StoryCardVariant, title: string): string {
  const safeTitle = (title || 'Waliyullah Nusantara').trim();
  if (variant === 'barokah_doa') {
    return `Alhamdulillah, telah menyelesaikan munajat, tawassul, dan ikhtiar doa di ${safeTitle}. Semoga Allah SWT melimpahkan ketenangan batin serta mengabulkan segala hajat kebaikan.`;
  }
  return `Meneladani akhlak, keteguhan ilmu, dan jejak dakwah ${safeTitle}. Semoga menjadi pengingat untuk selalu mendekat kepada Allah SWT.`;
}

export function buildStoryShareText(
  payload: StoryCardPayload,
  origin: string = DEFAULT_ORIGIN
): string {
  const cleanOrigin = (origin || DEFAULT_ORIGIN).replace(/\/+$/, '');
  const path = payload.pagePath
    ? payload.pagePath.startsWith('/')
      ? payload.pagePath
      : `/${payload.pagePath}`
    : '';
  const url = `${cleanOrigin}${path}`;

  const excerpt =
    cleanStoryExcerpt(payload.excerpt, 200) ||
    getDefaultStoryExcerpt(payload.variant, payload.title);
  const header =
    payload.variant === 'barokah_doa'
      ? `Munajat & Barokah Doa — ${payload.title}`
      : `Khazanah & Hikmah — ${payload.title}`;
  const locationLine = payload.subtitle ? ` (${payload.subtitle})` : '';

  return `${header}${locationLine}\n\n"${excerpt}"\n\nSegala hajat, rahmat, dan kesembuhan datang hanya dari Allah SWT.\n${url}`;
}

export function buildStoryWhatsAppUrl(
  payload: StoryCardPayload,
  origin: string = DEFAULT_ORIGIN
): string {
  return `https://wa.me/?text=${encodeURIComponent(buildStoryShareText(payload, origin))}`;
}

export function buildStoryFilename(payload: StoryCardPayload): string {
  const slug = (payload.title || 'ziarah')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const prefix = payload.variant === 'barokah_doa' ? 'barokah-doa' : 'karomah';
  return `ziarah-nusantara-${prefix}-${slug || 'story'}.png`;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    const candidate = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = word;
      if (lines.length === maxLines - 1) break;
    } else {
      currentLine = candidate;
    }
  }

  const consumedWords = lines.join(' ').split(/\s+/).filter(Boolean).length;
  const remainingWords = words.slice(consumedWords);
  if (remainingWords.length > 0 && lines.length < maxLines) {
    let lastLine = remainingWords.join(' ');
    if (ctx.measureText(lastLine).width > maxWidth) {
      while (lastLine.length > 3 && ctx.measureText(`${lastLine}...`).width > maxWidth) {
        lastLine = lastLine.slice(0, -1).trimEnd();
      }
      lastLine = `${lastLine}...`;
    }
    lines.push(lastLine);
  } else if (currentLine && lines.length < maxLines) {
    lines.push(currentLine);
  }

  return lines;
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

function drawDiamondOrnament(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  ctx.save();
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 180, cy);
  ctx.lineTo(cx - size - 22, cy);
  ctx.moveTo(cx + size + 22, cy);
  ctx.lineTo(cx + 180, cy);
  ctx.stroke();

  ctx.fillStyle = '#E2E8F0';
  ctx.beginPath();
  ctx.moveTo(cx, cy - size);
  ctx.lineTo(cx + size, cy);
  ctx.lineTo(cx, cy + size);
  ctx.lineTo(cx - size, cy);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Generates a crisp 1080×1920 (9:16) PNG Story card suitable for Instagram Stories
 * and WhatsApp Status. Never renders donor PII, nominal amounts, or receipts.
 */
export async function renderStoryCardCanvasBlob(payload: StoryCardPayload): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context tidak tersedia.');
  }

  // 1. Luxury obsidian-slate vertical gradient background
  const bg = ctx.createLinearGradient(0, 0, 0, 1920);
  bg.addColorStop(0, '#0B1117');
  bg.addColorStop(0.5, '#141920');
  bg.addColorStop(1, '#070A0D');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);

  // Subtle platinum radial glow
  const glow = ctx.createRadialGradient(540, 760, 40, 540, 760, 560);
  glow.addColorStop(0, 'rgba(226, 232, 240, 0.11)');
  glow.addColorStop(1, 'rgba(11, 17, 23, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1080, 1920);

  // 2. Architectural platinum double border
  ctx.save();
  drawRoundedRect(ctx, 48, 48, 984, 1824, 42);
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.28)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  drawRoundedRect(ctx, 68, 68, 944, 1784, 32);
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.12)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  // 3. Top eyebrow label
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#CBD5E1';
  ctx.font = '600 24px Inter, system-ui, -apple-system, sans-serif';
  const eyebrow =
    payload.variant === 'barokah_doa'
      ? 'ZIARAH NUSANTARA  ·  MUNAJAT & BAROKAH DOA'
      : 'ZIARAH NUSANTARA  ·  KHAZANAH & KAROMAH';
  ctx.fillText(eyebrow, 540, 185);

  drawDiamondOrnament(ctx, 540, 265, 9);

  // 4. Main serif title + location subtitle
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '700 58px Georgia, "Times New Roman", serif';
  const titleLines = wrapCanvasText(ctx, (payload.title || 'Ziarah Nusantara').trim(), 820, 3);
  let y = 345;
  for (const line of titleLines) {
    ctx.fillText(line, 540, y);
    y += 74;
  }

  if (payload.subtitle && payload.subtitle.trim()) {
    ctx.fillStyle = '#94A3B8';
    ctx.font = '500 30px Inter, system-ui, -apple-system, sans-serif';
    const subLines = wrapCanvasText(ctx, payload.subtitle.trim(), 780, 2);
    y += 18;
    for (const line of subLines) {
      ctx.fillText(line, 540, y);
      y += 42;
    }
  }

  // 5. Center Quote / Reflection Panel
  const excerptText =
    cleanStoryExcerpt(payload.excerpt, 240) ||
    getDefaultStoryExcerpt(payload.variant, payload.title);
  ctx.font = 'italic 42px Georgia, "Times New Roman", serif';
  const quoteLines = wrapCanvasText(ctx, `“${excerptText}”`, 740, 8);
  const quoteLineHeight = 64;
  const panelPaddingY = 68;
  const panelHeight = Math.max(360, quoteLines.length * quoteLineHeight + panelPaddingY * 2);
  const panelY = Math.max(y + 72, Math.round(920 - panelHeight / 2));

  ctx.save();
  drawRoundedRect(ctx, 112, panelY, 856, panelHeight, 28);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.2)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = '#F1F5F9';
  ctx.font = 'italic 42px Georgia, "Times New Roman", serif';
  let qy = panelY + panelPaddingY + Math.max(0, (panelHeight - panelPaddingY * 2 - quoteLines.length * quoteLineHeight) / 2);
  for (const line of quoteLines) {
    ctx.fillText(line, 540, qy);
    qy += quoteLineHeight;
  }

  // 6. Optional source label below card
  let footerCursorY = panelY + panelHeight + 56;
  if (payload.sourceLabel && payload.sourceLabel.trim()) {
    ctx.fillStyle = '#94A3B8';
    ctx.font = '500 24px Inter, system-ui, -apple-system, sans-serif';
    const srcLines = wrapCanvasText(ctx, `Rujukan: ${payload.sourceLabel.trim()}`, 780, 2);
    for (const line of srcLines) {
      ctx.fillText(line, 540, footerCursorY);
      footerCursorY += 34;
    }
  }

  // 7. Tauhid reminder & brand footer
  drawDiamondOrnament(ctx, 540, 1525, 8);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = 'italic 28px Georgia, "Times New Roman", serif';
  const tauhidText = 'Segala hajat, rahmat & kesembuhan hanya dari Allah SWT.';
  const tauhidLines = wrapCanvasText(ctx, tauhidText, 820, 2);
  let ty = 1575;
  for (const line of tauhidLines) {
    ctx.fillText(line, 540, ty);
    ty += 40;
  }

  ctx.fillStyle = '#F8FAFC';
  ctx.font = '600 32px Inter, system-ui, -apple-system, sans-serif';
  ctx.fillText('ziarahnusantara.my.id', 540, 1705);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '400 24px Inter, system-ui, -apple-system, sans-serif';
  ctx.fillText('Merawat Sanad Ulama, Menemukan Ketenangan Batin', 540, 1756);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Gagal membuat gambar PNG Story.'));
      },
      'image/png',
      0.95
    );
  });
}
