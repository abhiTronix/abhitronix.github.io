export type Point = [number, number, number];
export const sigma = 10;
export const rho = 28;
export const beta = 8 / 3;

const flow = ([x, y, z]: Point): Point => [sigma * (y - x), x * (rho - z) - y, x * y - beta * z];
const add = (a: Point, b: Point, k: number): Point => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];

/** One fourth-order Runge-Kutta step. `maxSpeed` shortens the step where the flow is fast, so lines keep an even pace. */
export function step(p: Point, dt: number, maxSpeed = Infinity): Point {
  const a = flow(p);
  const h = dt * Math.min(1, maxSpeed / Math.hypot(...a));
  const b = flow(add(p, a, h / 2));
  const c = flow(add(p, b, h / 2));
  const d = flow(add(p, c, h));
  return p.map((v, i) => v + (h / 6) * (a[i] + 2 * b[i] + 2 * c[i] + d[i])) as Point;
}

export function trace(p: Point, steps: number, dt: number): Point[] {
  const points = [p];
  for (let i = 0; i < steps; i++) points.push((p = step(p, dt)));
  return points;
}

/** The shortest closed orbit: once around each wing. Start point and period from Viswanath (2003). */
const orbit = trace([-13.763610682134, -19.578751942452, 27], 90, 1.5586522107162 / 90);

/** The site's mark, drawn in a 32 by 32 box. */
export const markPath = `M${orbit.map(([x, , z]) => `${(16 + x * 0.76).toFixed(2)} ${(16 - (z - 26.5) * 0.62).toFixed(2)}`).join('L')}Z`;
