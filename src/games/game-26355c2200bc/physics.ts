export type Beam = { t: number; y: number }
export type Shot = Beam & { lane: number; misses?: Beam[] }
export const ammo = 3
export type Match = { shots: Shot[]; lane: number; falling: boolean }
export const initial = (): Match => ({ shots: [], lane: -1, falling: false })
export const lanes = [0, 1, 2, 3, 4]
export const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n))
export const laneX = (lane: number) => 58 + lane * 95
const step = 1 / 120
const paths = new Map<number, { x: number; y: number }[]>()

export function valid(s: Match) {
  return !!s && Array.isArray(s.shots) && s.shots.length <= 10 &&
    Number.isInteger(s.lane) && s.lane >= -1 && s.lane <= 4 &&
    typeof s.falling === 'boolean' && (!s.falling || s.lane >= 0) &&
    s.shots.every(v => !!v && Number.isInteger(v.lane) && v.lane >= 0 && v.lane <= 4 &&
      Number.isFinite(v.t) && v.t >= 0 && v.t <= 1 && Number.isFinite(v.y) && v.y >= 0 && v.y <= 472 &&
      (v.misses === undefined || (Array.isArray(v.misses) && v.misses.length <= ammo &&
        v.misses.every(m => !!m && Number.isFinite(m.t) && m.t >= 0 && m.t <= v.t && Number.isFinite(m.y) && m.y >= 88 && m.y <= 472))))
}

// Leave both walls more than 51*cos(26°) + 42 + 32 units from the
// nearest ramp center so the ball can roll past its rounded end.
export function shields(round: number) {
  const patterns = [[365, 135, 248], [135, 365, 248], [365, 248, 135], [248, 135, 365], [135, 248, 365]]
  return patterns[round % patterns.length].map((x, i) => {
    const angle = (x === 135 || (x === 248 && round % 2 === 0)) ? 26 : -26
    const a = angle * Math.PI / 180
    return { x, y: 151 + i * 109, angle, dx: Math.cos(a), dy: Math.sin(a) }
  })
}

// Fixed steps keep bounces, aiming and online replays on the same path.
function trajectory(lane: number, round: number) {
  const key = round * 5 + lane
  const cached = paths.get(key)
  if (cached) return cached
  const ramps = shields(round)
  let x = laneX(lane), y = 53, vx = 0, vy = 55
  const points = [{ x, y }]
  for (let i = 0; i < 1200 && y < 444; i++) {
    vy = Math.min(265, vy + 390 * step)
    x += vx * step
    y += vy * step
    for (const b of ramps) {
      const along = clamp((x - b.x) * b.dx + (y - b.y) * b.dy, -51, 51)
      const rx = x - b.x - along * b.dx, ry = y - b.y - along * b.dy
      const distance = Math.hypot(rx, ry)
      if (distance >= 42 || distance === 0) continue
      const nx = rx / distance, ny = ry / distance
      x += nx * (42 - distance)
      y += ny * (42 - distance)
      const speed = vx * nx + vy * ny
      if (speed < 0) {
        const bounce = speed < -65 ? .48 : 0
        vx -= (1 + bounce) * speed * nx
        vy -= (1 + bounce) * speed * ny
      }
    }
    if (x < 32 || x > 468) {
      x = clamp(x, 32, 468)
      vx *= -.7
    }
    y = Math.min(y, 444)
    points.push({ x, y })
  }
  paths.set(key, points)
  return points
}

export function duration(lane: number, round: number) {
  return (trajectory(lane, round).length - 1) * step * 1300
}

export function position(lane: number, t: number, round: number) {
  const points = trajectory(lane, round)
  return points[Math.round(t * (points.length - 1))]
}

export function beamEnd(y: number, round: number) {
  let end = 10
  for (const b of shields(round)) {
    // Intersect the horizontal beam with the rounded ends and sloped sides.
    for (const sign of [-1, 1]) {
      const h = y - b.y - sign * 51 * b.dy
      if (Math.abs(h) <= 20) end = Math.max(end, b.x + sign * 51 * b.dx + Math.sqrt(400 - h * h))
      const along = (y - b.y - sign * 20 * b.dx) / b.dy
      if (Math.abs(along) <= 51) end = Math.max(end, b.x + along * b.dx - sign * 20 * b.dy)
    }
  }
  return end
}

export function hit(shot: Shot, round: number) {
  // Keep scores from matches started on the original flat board.
  if (shot.misses === undefined) {
    const rows = [[323, 126, 365], [180, 370, 244], [380, 240, 110], [255, 120, 375], [155, 350, 275]]
    const end = rows[round % 5].reduce((n, x, i) => Math.abs(146 + i * 109 - shot.y) <= 23 ? Math.max(n, x + 108) : n, 10)
    const x = laneX(shot.lane) + Math.sin(shot.t * Math.PI * 3) * (round % 2 ? -30 : 30)
    const y = 53 + 408 * (.72 * shot.t + .28 * shot.t * shot.t)
    return shot.y >= 88 && shot.t < 1 && Math.abs(y - shot.y) <= 32 && x + 17 >= end
  }
  const p = position(shot.lane, shot.t, round)
  return shot.y >= 88 && shot.t < 1 && Math.abs(p.y - shot.y) <= 32 && p.x + 17 >= beamEnd(shot.y, round)
}
