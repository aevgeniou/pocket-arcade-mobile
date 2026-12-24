import type { Direction, MonsterInstance, TileType } from '../core/types.ts';

export function drawTile(
  ctx: CanvasRenderingContext2D,
  tile: TileType,
  px: number,
  py: number,
  size: number,
  timeMs: number
): void {
  // Base grass under everything
  ctx.fillStyle = '#58b858';
  ctx.fillRect(px, py, size, size);

  // Subtle grass blade detail
  ctx.fillStyle = '#4ca64c';
  ctx.fillRect(px + size * 0.2, py + size * 0.25, 3, 3);
  ctx.fillRect(px + size * 0.7, py + size * 0.65, 3, 3);

  switch (tile) {
    case 'path': {
      ctx.fillStyle = '#e5c07b';
      ctx.fillRect(px, py, size, size);
      ctx.fillStyle = '#d1ac66';
      ctx.fillRect(px + 4, py + 4, 4, 4);
      ctx.fillRect(px + size - 10, py + size - 10, 4, 4);
      break;
    }

    case 'tall_grass': {
      const sway = Math.sin(timeMs / 320 + px * 0.1) * 1.5;
      ctx.fillStyle = '#2d7a36';
      ctx.fillRect(px + 2, py + 4, size - 4, size - 6);
      ctx.fillStyle = '#1e5c26';
      for (let i = 0; i < 3; i++) {
        const bx = px + 6 + i * 9 + sway;
        ctx.fillRect(bx, py + 6, 4, size - 10);
        ctx.fillRect(bx - 2, py + 4, 4, 5);
      }
      break;
    }

    case 'water': {
      const wave = Math.sin(timeMs / 400 + (px + py) * 0.05) * 2;
      ctx.fillStyle = '#2589e6';
      ctx.fillRect(px, py, size, size);
      ctx.fillStyle = '#7cc4fa';
      ctx.fillRect(px + 5 + wave, py + 8, size * 0.45, 3);
      ctx.fillRect(px + 10 - wave, py + 20, size * 0.45, 3);
      break;
    }

    case 'tree': {
      ctx.fillStyle = '#6b4226';
      ctx.fillRect(px + size * 0.34, py + size * 0.62, size * 0.32, size * 0.35);
      ctx.fillStyle = '#1b5e20';
      ctx.beginPath();
      ctx.arc(px + size / 2, py + size * 0.45, size * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2e7d32';
      ctx.beginPath();
      ctx.arc(px + size / 2 - 2, py + size * 0.38, size * 0.33, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'building': {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(px + 1, py + 8, size - 2, size - 9);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(px, py, size, 12);
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(px, py + 10, size, 3);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(px + size * 0.28, py + 16, size * 0.44, 10);
      break;
    }

    case 'heal_pad': {
      ctx.fillStyle = '#e5c07b';
      ctx.fillRect(px, py, size, size);
      const pulse = 0.7 + 0.3 * Math.sin(timeMs / 200);
      ctx.fillStyle = `rgba(244, 63, 94, ${pulse})`;
      ctx.beginPath();
      ctx.arc(px + size / 2, py + size / 2, size * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(px + size / 2 - 3, py + size / 2 - 8, 6, 16);
      ctx.fillRect(px + size / 2 - 8, py + size / 2 - 3, 16, 6);
      break;
    }

    case 'mart_pad': {
      ctx.fillStyle = '#e5c07b';
      ctx.fillRect(px, py, size, size);
      const pulse = 0.75 + 0.25 * Math.sin(timeMs / 240);
      ctx.fillStyle = `rgba(37, 99, 235, ${pulse})`;
      ctx.beginPath();
      ctx.arc(px + size / 2, py + size / 2, size * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 14px monospace';
      ctx.fillText('$', px + size / 2 - 4, py + size / 2 + 5);
      break;
    }

    case 'gym_leader': {
      ctx.fillStyle = '#e5c07b';
      ctx.fillRect(px, py, size, size);
      const cx = px + size / 2;
      const cy = py + size / 2;
      // Leader Cape & Armor
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(cx - 9, cy - 2, 18, 12);
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(cx - 7, cy - 12, 14, 10);
      // Spiky Gold Hair / Crown
      ctx.fillStyle = '#facc15';
      ctx.fillRect(cx - 8, cy - 16, 16, 5);
      ctx.fillStyle = '#111827';
      ctx.fillRect(cx - 4, cy - 8, 2, 3);
      ctx.fillRect(cx + 2, cy - 8, 2, 3);
      break;
    }

    case 'sign': {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(px + size / 2 - 3, py + size * 0.55, 6, size * 0.38);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(px + 5, py + 6, size - 10, size * 0.52);
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(px + 8, py + 10, size - 16, 3);
      ctx.fillRect(px + 8, py + 15, size - 20, 3);
      break;
    }

    case 'grass':
    default:
      break;
  }
}

export function drawPlayer(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  size: number,
  dir: Direction,
  isMoving: boolean,
  timeMs: number
): void {
  const bounce = isMoving ? Math.abs(Math.sin(timeMs / 90)) * 3 : 0;
  const cx = px + size / 2;
  const cy = py + size / 2 - bounce;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.beginPath();
  ctx.ellipse(cx, py + size - 4, size * 0.3, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  const stride = isMoving ? Math.sin(timeMs / 75) * 3 : 0;
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(cx - 6, cy + 5 + stride, 5, 7);
  ctx.fillRect(cx + 1, cy + 5 - stride, 5, 7);

  ctx.fillStyle = '#2563eb';
  ctx.fillRect(cx - 8, cy - 3, 16, 10);

  ctx.fillStyle = '#fde68a';
  ctx.fillRect(cx - 7, cy - 12, 14, 10);

  ctx.fillStyle = '#ef4444';
  ctx.fillRect(cx - 8, cy - 15, 16, 6);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(cx - 4, cy - 13, 8, 2);

  ctx.fillStyle = '#111827';
  if (dir === 'down') {
    ctx.fillRect(cx - 4, cy - 8, 2, 3);
    ctx.fillRect(cx + 2, cy - 8, 2, 3);
  } else if (dir === 'left') {
    ctx.fillRect(cx - 6, cy - 8, 2, 3);
  } else if (dir === 'right') {
    ctx.fillRect(cx + 4, cy - 8, 2, 3);
  }
}

export function drawMonsterSprite(
  ctx: CanvasRenderingContext2D,
  monster: MonsterInstance,
  cx: number,
  cy: number,
  radius: number,
  timeMs: number,
  isBackSprite = false
): void {
  const bob = Math.sin(timeMs / 260) * 3;
  const y = cy + bob;
  const isEvolved = ['pyroclaw', 'hydroray', 'floravine', 'stormtail'].includes(
    monster.speciesId
  );
  const scale = isEvolved ? 1.15 : 1.0;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + radius * 0.85, radius * 1.05 * scale, radius * 0.32, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(cx, y);
  ctx.scale(isBackSprite ? -scale : scale, scale);

  if (monster.speciesId === 'embercub' || monster.speciesId === 'pyroclaw') {
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.arc(radius * 0.75, radius * 0.1, radius * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(radius * 0.8, radius * 0.05, radius * 0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (monster.speciesId === 'leafsprout' || monster.speciesId === 'floravine') {
    ctx.fillStyle = '#16a34a';
    ctx.beginPath();
    ctx.ellipse(0, -radius * 0.95, radius * 0.45, radius * 0.22, -0.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (monster.speciesId === 'voltmouse' || monster.speciesId === 'stormtail') {
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-radius * 0.65, -radius * 1.15, radius * 0.28, radius * 0.6);
    ctx.fillRect(radius * 0.35, -radius * 1.15, radius * 0.28, radius * 0.6);
    ctx.fillStyle = '#111827';
    ctx.fillRect(-radius * 0.65, -radius * 1.15, radius * 0.28, radius * 0.2);
    ctx.fillRect(radius * 0.35, -radius * 1.15, radius * 0.28, radius * 0.2);
  } else if (monster.speciesId === 'aquafin' || monster.speciesId === 'hydroray') {
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.moveTo(-6, -radius * 0.7);
    ctx.lineTo(4, -radius * 1.2);
    ctx.lineTo(12, -radius * 0.7);
    ctx.fill();
  }

  // Evolved Gold Crest
  if (isEvolved) {
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(-10, -radius * 0.72);
    ctx.lineTo(0, -radius * 1.18);
    ctx.lineTo(10, -radius * 0.72);
    ctx.fill();
  }

  ctx.fillStyle = monster.color;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.78, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#1e293b';
  ctx.stroke();

  ctx.fillStyle = monster.accentColor;
  ctx.beginPath();
  ctx.arc(-radius * 0.12, radius * 0.2, radius * 0.42, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(-radius * 0.32, -radius * 0.15, radius * 0.13, 0, Math.PI * 2);
  ctx.arc(radius * 0.12, -radius * 0.15, radius * 0.13, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-radius * 0.35, -radius * 0.19, radius * 0.05, 0, Math.PI * 2);
  ctx.arc(radius * 0.09, -radius * 0.19, radius * 0.05, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
