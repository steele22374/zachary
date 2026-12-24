// A scene can only emit named events. Scripts are bounded data, never JS.
export type Rule = {
  on: string
  player?: number
  add: number
  message: string
  move?: 'shuffle' | 'hide' | 'stay'
  minScore?: number
}
export type Rules = { goals: number[], rules: Rule[] }
export type Progress = { scores: number[], winner: number, message: string }

export function begin(game: Rules): Progress {
  return { scores: game.goals.map(() => 0), winner: -1, message: '' }
}

// The same reducer drives interactive scenes and replays of recorded inputs.
export function dispatch(game: Rules, state: Progress, event: string, actor = 0) {
  if (state.winner !== -1) return { state, move: 'stay' }
  const rule = game.rules.find(r => r.on === event && state.scores[actor] >= (r.minScore ?? 0))
  if (!rule) return { state, move: 'stay' }
  const player = rule.player ?? actor
  const scores = [...state.scores]
  scores[player] = Math.max(0, scores[player] + rule.add)
  const winner = scores[player] >= game.goals[player] ? player : -1
  return { state: { scores, winner, message: rule.message }, move: rule.move ?? 'stay' }
}

export type Sprite = {
  icon: string, label: string, event: string, x: number, y: number,
  vx?: number, vy?: number, target?: number
}
export type Scene = Rules & {
  version: 1, levels?: Scene[], instructions: string, colors: string[], seconds: number, sprites: Sprite[]
}

function record(value: unknown, keys: string) {
  return !!value && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).every(k => keys.split(' ').includes(k))
}
const int = (n: number, lo: number, hi: number) => Number.isInteger(n) && n >= lo && n <= hi
const label = (s: string, size: number) => typeof s === 'string' && !!s.trim() && s.length <= size
const list = (a: unknown, max: number) => Array.isArray(a) && a.length > 0 && a.length <= max

// Studio and the browser share the same allowlist and resource limits.
export function scene(value: unknown, child = false): Scene {
  const g = value as Scene
  if (!record(g, 'version instructions colors seconds sprites goals rules levels') || g.version !== 1 ||
      !label(g.instructions, 180) || !int(g.seconds, 0, 300) ||
      !list(g.colors, 2) || g.colors.length !== 2 || !g.colors.every(c => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c)) ||
      !list(g.goals, 2) || (g.goals.length===2 && g.seconds!==0) || !g.goals.every(n => int(n, 1, 100)) ||
      !list(g.sprites, 20) || !list(g.rules, 40) ||
      !g.rules.every(r => record(r, 'on add message move minScore') && label(r.on, 30) && int(r.add, -10, 10) &&
        label(r.message, 70) && (r.move === undefined || ['stay','hide','shuffle'].includes(r.move)) &&
        (r.minScore === undefined || int(r.minScore, 0, 99))) ||
      !g.sprites.every(s => record(s, 'icon label event x y vx vy target') && label(s.icon, 12) && label(s.label, 32) &&
        int(s.x, 9, 91) && int(s.y, 9, 91) && int(s.vx ?? 0, -60, 60) && int(s.vy ?? 0, -60, 60) &&
        (s.target === undefined || (int(s.target, 0, g.sprites.length-1) && g.sprites[s.target] !== s)) &&
        g.rules.some(r => r.on === s.event && !r.minScore)) ||
      (g.levels !== undefined && (child || g.goals.length !== 1 || !list(g.levels, 7) ||
        !g.levels.every(level => scene(level,true).goals.length === 1)))) {
    throw Error('Invalid game scene')
  }
  // Check the actual first-match rule at every score, including thresholds.
  for (let score=0; score<Math.max(...g.goals); score++) {
    if (!g.sprites.some(s => (g.rules.find(r => r.on === s.event && score >= (r.minScore ?? 0))?.add ?? 0)>0))
      throw Error('No scoring action')
  }
  return g
}

export function start(g: Scene) {
  return { ...begin(g), hidden: [] as number[], order: g.sprites.map((_,i) => i) }
}
export type Board = ReturnType<typeof start>

export function validBoard(g: Scene, b: Board) {
  const index = (n: number) => int(n,0,g.sprites.length-1)
  return !!b && Array.isArray(b.scores) && b.scores.length === g.goals.length &&
    b.scores.every(n => int(n,0,110)) && b.winner === b.scores.findIndex((n,i) => n >= g.goals[i]) &&
    Array.isArray(b.order) && b.order.length === g.sprites.length && b.order.every(index) &&
    new Set(b.order).size === b.order.length && Array.isArray(b.hidden) &&
    b.hidden.length <= b.order.length && b.hidden.every(index) &&
    (b.message === '' || g.rules.some(r => r.message === b.message))
}

export function activate(g: Scene, b: Board, actor: number, i: number, destination?: number): Board {
  const s = g.sprites[i]
  if (!s || b.winner !== -1 || b.hidden.includes(i) || !int(actor,0,g.goals.length-1)) return b
  if (s.target !== undefined && destination !== s.target) return { ...b, message: '' }
  const { state, move } = dispatch(g,b,s.event,actor)
  const order = [...b.order]
  let hidden = [...b.hidden]
  if (move === 'shuffle') {
    for (let k = order.length-1; k > 0; k--) {
      const j = Math.floor(Math.random()*(k+1))
      ;[order[j],order[k]] = [order[k],order[j]]
    }
  }
  if (move === 'hide') {
    hidden.push(i)
    // Deal a fresh board once no scoring action remains.
    if (!g.sprites.some((piece,k) => !hidden.includes(k) &&
      (piece.target === undefined || !hidden.includes(piece.target)) &&
      state.scores.some(score => (g.rules.find(r => r.on === piece.event && score >= (r.minScore ?? 0))?.add ?? 0)>0))) hidden = []
  }
  return { ...state, hidden, order }
}

export function coordinate(origin: number, speed: number, seconds: number) {
  const phase = ((origin-9+speed*seconds)%164+164)%164
  return 91-Math.abs(phase-82)
}
