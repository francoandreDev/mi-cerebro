import { RIPPLE_END, RIPPLE_START, type Ripple } from './resonant-surface.audio';

export interface Stroke {
  readonly color: string;
  readonly alpha: number;
  readonly width: number;
}

/** Smooth closed line (Catmull-Rom) through `radii`, starting at the top. */
export function drawRing(
  ctx: CanvasRenderingContext2D,
  side: number,
  radii: readonly number[],
  stroke: Stroke,
): void {
  const n = radii.length;
  const at = (i: number): readonly [number, number] => {
    const k = (i + n) % n;
    const angle = (k / n) * Math.PI * 2 - Math.PI / 2;
    const r = (radii[k] ?? 0) * side;
    return [Math.cos(angle) * r, Math.sin(angle) * r];
  };
  ctx.beginPath();
  ctx.moveTo(...at(0));
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    ctx.bezierCurveTo(
      p1[0] + (p2[0] - p0[0]) / 6,
      p1[1] + (p2[1] - p0[1]) / 6,
      p2[0] - (p3[0] - p1[0]) / 6,
      p2[1] - (p3[1] - p1[1]) / 6,
      p2[0],
      p2[1],
    );
  }
  ctx.closePath();
  applyStroke(ctx, stroke);
}

export function drawRipples(
  ctx: CanvasRenderingContext2D,
  side: number,
  ripples: readonly Ripple[],
  color: string,
  scale: number,
): void {
  for (const ripple of ripples) {
    const r = RIPPLE_START + (RIPPLE_END - RIPPLE_START) * ripple.progress;
    ctx.beginPath();
    ctx.arc(0, 0, r * side, 0, Math.PI * 2);
    const alpha = ripple.alpha * (1 - ripple.progress) * 0.6;
    applyStroke(ctx, { color, alpha, width: ripple.width * scale });
  }
}

function applyStroke(ctx: CanvasRenderingContext2D, stroke: Stroke): void {
  ctx.globalAlpha = stroke.alpha;
  ctx.strokeStyle = stroke.color;
  ctx.lineWidth = stroke.width;
  ctx.stroke();
  ctx.globalAlpha = 1;
}
