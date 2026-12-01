import { formatBRL } from '../constants/catalog';
import type { Product, ProductCategory } from '../types';

const loadImage = (src: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

const drawRoundedRect = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};

const wrapTextByWidth = (
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] => {
  const words = text.trim().split(/\s+/);
  if (words.length === 0) return [text];

  const lines: string[] = [];
  let currentLine = words[0];

  for (let i = 1; i < words.length; i += 1) {
    const candidate = `${currentLine} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      currentLine = candidate;
    } else {
      lines.push(currentLine);
      currentLine = words[i];
    }
  }
  lines.push(currentLine);
  return lines;
};

export async function generateStatusMenuImage(
  products: Product[],
  storeName: string,
  ownerName: string,
  catalogUrl: string,
): Promise<string> {
  const width = 1080;
  const height = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas não suportado neste navegador');

  // Fundo degradê turquesa da marca Dulka
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#4BBBC2');
  grad.addColorStop(0.55, '#359BA3');
  grad.addColorStop(1, '#267980');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Detalhes decorativos sutis
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.beginPath();
  ctx.arc(980, 140, 220, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(100, 1780, 260, 0, Math.PI * 2);
  ctx.fill();

  // Logo Dulka no topo
  try {
    const logo = await loadImage('/dulka-logo.svg');
    ctx.drawImage(logo, width / 2 - 115, 70, 230, 230);
  } catch {
    // Segue sem imagem se não carregar
  }

  // Título e data
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 62px system-ui, -apple-system, sans-serif';
  ctx.fillText(storeName.toUpperCase(), width / 2, 372);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.font = '700 32px system-ui, -apple-system, sans-serif';
  const today = new Date().toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
  });
  const formattedToday = today.charAt(0).toUpperCase() + today.slice(1);
  ctx.fillText(`Disponíveis hoje • ${formattedToday}`, width / 2, 424);

  // Cartão branco principal com os sabores
  const cardX = 64;
  const cardY = 475;
  const cardW = width - 128;
  const cardH = 1230;

  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.22)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 12;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 44);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  const available = products
    .filter((p) => p.stock > 0)
    .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));

  if (available.length === 0) {
    ctx.fillStyle = '#64748B';
    ctx.font = '700 40px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      'Em breve novos sabores fresquinhos!',
      width / 2,
      cardY + cardH / 2,
    );
  } else {
    const grouped: Partial<Record<ProductCategory, Product[]>> = {};
    available.forEach((p) => {
      if (!grouped[p.category]) grouped[p.category] = [];
      grouped[p.category]?.push(p);
    });

    let cursorY = cardY + 76;
    const maxY = cardY + cardH - 54;
    const leftX = cardX + 54;
    const rightX = cardX + cardW - 54;

    const entries = Object.entries(grouped) as [ProductCategory, Product[]][];
    let hiddenCount = 0;

    for (const [cat, items] of entries) {
      if (cursorY > maxY - 90) {
        hiddenCount += items.length;
        continue;
      }

      // Badge de categoria rosa Dulka
      drawRoundedRect(ctx, leftX, cursorY - 36, 260, 48, 24);
      ctx.fillStyle = '#F27B96';
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.font = '800 24px system-ui, -apple-system, sans-serif';
      ctx.fillText(cat.toUpperCase(), leftX + 130, cursorY - 4);
      cursorY += 46;

      for (const item of items) {
        const priceText = formatBRL(item.price);
        ctx.font = '900 32px system-ui, -apple-system, sans-serif';
        const priceWidth = ctx.measureText(priceText).width;

        // Largura real disponível para o nome sem encostar no preço
        const maxLabelWidth = rightX - leftX - priceWidth - 32;

        ctx.font = '700 31px system-ui, -apple-system, sans-serif';
        const star = item.featured ? '⭐ ' : '';
        const label = `${item.emoji} ${star}${item.name}`;
        const lines = wrapTextByWidth(ctx, label, maxLabelWidth);
        const lineHeight = 38;
        const itemBlockHeight = (lines.length - 1) * lineHeight;

        if (cursorY + itemBlockHeight > maxY - 30) {
          hiddenCount += 1;
          continue;
        }

        // Nome completo (em 1 ou mais linhas, sem cortar com "...")
        ctx.textAlign = 'left';
        ctx.fillStyle = '#0F172A';
        ctx.font = '700 31px system-ui, -apple-system, sans-serif';
        lines.forEach((line, lineIdx) => {
          ctx.fillText(line, leftX, cursorY + lineIdx * lineHeight);
        });

        // Preço alinhado à direita na primeira linha do item
        ctx.textAlign = 'right';
        ctx.fillStyle = '#0F766E';
        ctx.font = '900 32px system-ui, -apple-system, sans-serif';
        ctx.fillText(priceText, rightX, cursorY);

        const bottomY = cursorY + itemBlockHeight;

        // Linha divisória suave
        ctx.strokeStyle = '#E2E8F0';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(leftX, bottomY + 18);
        ctx.lineTo(rightX, bottomY + 18);
        ctx.stroke();

        cursorY = bottomY + 62;
      }

      cursorY += 24;
    }

    if (hiddenCount > 0) {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#475569';
      ctx.font = '700 28px system-ui, -apple-system, sans-serif';
      ctx.fillText(
        `+ ${hiddenCount} ${hiddenCount === 1 ? 'outro sabor' : 'outros sabores'} no catálogo online!`,
        width / 2,
        cardY + cardH - 36,
      );
    }
  }

  // Rodapé com chamada e link
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 36px system-ui, -apple-system, sans-serif';
  ctx.fillText(`Peça pelo WhatsApp • ${ownerName} ❄️`, width / 2, 1785);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.font = '600 28px system-ui, -apple-system, sans-serif';
  const cleanUrl = catalogUrl.replace(/^https?:\/\//, '');
  ctx.fillText(cleanUrl, width / 2, 1842);

  return canvas.toDataURL('image/png');
}
