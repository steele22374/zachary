import arena from './arena.json' with { type: 'json' }
import { simulate, ray } from '../../engine/physics.ts'
import { begin, dispatch } from '../../engine/runtime.ts'

export const { goals, ammo } = arena
export const rounds = goals[0]+goals[1]-1
export function tally(shots: Shot[]) {
  return shots.reduce((state, shot, i) =>
    dispatch(arena, state, hit(shot,i) ? 'zap' : 'land').state, begin(arena))
}

export type Beam = { t: number; y: number }
export type Shot = Beam & { lane: number; misses?: Beam[] }
export type Match = { shots: Shot[]; lane: number; falling: boolean }
export const initial = (): Match => ({ shots: [], lane: -1, falling: false })
export const lanes = arena.lanes.map((_,i) => i)
export const laneX = (lane: number) => arena.lanes[lane]
const paths = new Map<number, ReturnType<typeof simulate>>()

export function valid(s: Match) {
  return !!s && Array.isArray(s.shots) && s.shots.length <= rounds &&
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
  const patterns = arena.ramps
  return patterns[round % patterns.length].map((x, i) => {
    const angle = (x === 135 || (x === 248 && round % 2 === 0)) ? 26 : -26
    const a = angle * Math.PI / 180
    return { half:51, radius:20, x, y: 151 + i * 109, angle, dx: Math.cos(a), dy: Math.sin(a) }
  })
}

// Fixed steps keep bounces, aiming and online replays on the same path.
function trajectory(lane: number, round: number) {
  const key = round * lanes.length + lane
  const cached = paths.get(key)
  if (cached) return cached
  const ramps = shields(round)
  const path = simulate(arena.world, laneX(lane), ramps)
  paths.set(key, path)
  return path
}

export function duration(lane: number, round: number) {
  return trajectory(lane, round).ms
}

export function position(lane: number, t: number, round: number) {
  const { points } = trajectory(lane, round)
  return points[Math.round(t * (points.length - 1))]
}

export function beamEnd(y: number, round: number) {
  return ray(y, shields(round), 10)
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
