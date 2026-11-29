interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

const GRAVITY = 160;
const LIFE = 0.55;

/** Confetti bursts for correct sorts. Compacts the array in place, no per-frame allocation. */
export class Particles {
  private list: Particle[] = [];

  burst(x: number, y: number, color: string, count = 14): void {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 60 + Math.random() * 140;
      this.list.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 40, life: LIFE, color });
    }
  }

  draw(ctx: CanvasRenderingContext2D, dt: number): void {
    if (this.list.length === 0) return;
    let alive = 0;
    for (const p of this.list) {
      p.life -= dt;
      if (p.life <= 0) continue;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += GRAVITY * dt;
      ctx.globalAlpha = Math.min(1, p.life * 2);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2);
      ctx.fill();
      this.list[alive++] = p;
    }
    this.list.length = alive;
    ctx.globalAlpha = 1;
  }
}
