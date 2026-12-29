import type { Post } from './posts';

type Curve = { formula: string; paths: string[] };
const TAU = Math.PI * 2;

const path = (points: number, at: (t: number) => [number, number]) =>
  'M' + Array.from({ length: points + 1 }, (_, i) => at(i / points).map((n) => n.toFixed(1)).join(' ')).join('L');

/** Every curve fits a 440 by 440 box around (0, 0). */
const lissajous = (a: number, b: number): Curve => ({
  formula: `x = sin ${a}t, y = sin ${b}t`,
  paths: [path(480, (t) => [200 * Math.sin(a * t * TAU), 200 * Math.sin(b * t * TAU)])],
});

/** One curve per subject, so a post's header says what kind of post it is. */
export const curves: Record<Post['data']['scene'] | 'lost', Curve> = {
  eye: lissajous(3, 2),
  brain: lissajous(9, 8),
  // Maurer rose: 361 straight lines between points on a rose
  sketch: {
    formula: 'r = sin 6θ, θ = 71°k',
    paths: [
      path(360, (t) => {
        const k = Math.round(t * 360) * 71 * (TAU / 360);
        const r = 205 * Math.sin(6 * k);
        return [r * Math.cos(k), r * Math.sin(k)];
      }),
    ],
  },
  jaw: {
    formula: 'y = Σ Aᵢ sin(kᵢx − φᵢ)',
    paths: Array.from({ length: 9 }, (_, n) =>
      path(160, (t) => {
        const swell = Math.sin(t * Math.PI) ** 2 * (1 - n * 0.2);
        return [t * 440 - 220, swell * (120 * Math.sin(t * 19) + 70 * Math.sin(t * 43 + 1))];
      }),
    ),
  },
  // Rings stacked like printed layers
  print: {
    formula: 'r = 1 + 0.12 sin 8θ',
    paths: Array.from({ length: 22 }, (_, n) => {
      const size = 95 + 45 * Math.sin(n / 4.2 + 0.4);
      return path(120, (t) => {
        const r = size * (1 + 0.12 * Math.sin(8 * t * TAU + n * 0.16));
        return [r * Math.cos(t * TAU), 178 - n * 17 + r * 0.24 * Math.sin(t * TAU)];
      });
    }),
  },
  faces: {
    formula: 'r = cos 4θ',
    paths: [1, 0.72, 0.44].map((s) => path(280, (t) => {
      const r = 205 * s * Math.cos(4 * t * TAU);
      return [r * Math.cos(t * TAU), r * Math.sin(t * TAU)];
    })),
  },
  lost: {
    formula: 'r = e^(0.18θ)',
    paths: [path(420, (t) => {
      const a = t * TAU * 5;
      const r = Math.exp(0.18 * a) * 0.85;
      return [r * Math.cos(a), r * Math.sin(a)];
    })],
  },
};
