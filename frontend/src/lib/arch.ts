export type Vec2 = [number, number]

/** Scalloped (multifoil) arch outline from the left springing to the right. */
export function multifoil(
  half: number,
  spring: number,
  apex: number,
  foils: number
): Vec2[] {
  const rise = apex - spring
  const steps = (foils + 1) / 2
  const left: Vec2[] = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const a = (t * Math.PI) / 2
    left.push([
      -half * Math.cos(a),
      spring + rise * (0.86 * Math.sin(a) + 0.14 * t ** 3),
    ])
  }
  const cusps: Vec2[] = [
    ...left,
    ...left
      .slice(0, -1)
      .reverse()
      .map(([x, y]): Vec2 => [-x, y]),
  ]
  const out: Vec2[] = []
  for (let i = 0; i < cusps.length - 1; i++) {
    const [ax, ay] = cusps[i]
    const [bx, by] = cusps[i + 1]
    const dx = bx - ax
    const dy = by - ay
    const len = Math.hypot(dx, dy)
    for (let k = 0; k <= 10; k++) {
      const t = k / 10
      const bulge = Math.sin(t * Math.PI) * len * 0.3
      out.push([
        ax + dx * t - (dy / len) * bulge,
        ay + dy * t + (dx / len) * bulge,
      ])
    }
  }
  return out
}

/** Points where two foils meet: garlands hang from these. */
export const cuspsOf = (outline: Vec2[]) =>
  outline.filter((_, i) => i > 0 && i % 11 === 0)
