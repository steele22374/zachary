export const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n))

type World = {
  gravity: number, maxSpeed: number, restitution: number, left: number, right: number,
  floor: number, radius: number, startY: number, startSpeed: number, timeScale: number
}
type Ramp = { x: number, y: number, dx: number, dy: number, half: number, radius: number }
const step = 1 / 120

// Fixed steps make the replay independent of the display refresh rate.
export function simulate(world: World, startX: number, ramps: Ramp[]) {
  let x = startX, y = world.startY, vx = 0, vy = world.startSpeed
  const points = [{ x, y }]
  for (let i = 0; i < 1200 && y < world.floor; i++) {
    vy = Math.min(world.maxSpeed, vy + world.gravity * step)
    x += vx * step
    y += vy * step
    for (const b of ramps) {
      const along = clamp((x - b.x) * b.dx + (y - b.y) * b.dy, -b.half, b.half)
      const rx = x - b.x - along * b.dx, ry = y - b.y - along * b.dy
      const distance = Math.hypot(rx, ry)
      const clearance = world.radius + b.radius
      if (distance >= clearance || distance === 0) continue
      const nx = rx / distance, ny = ry / distance
      x += nx * (clearance - distance)
      y += ny * (clearance - distance)
      const speed = vx * nx + vy * ny
      if (speed < 0) {
        const bounce = speed < -65 ? world.restitution : 0
        vx -= (1 + bounce) * speed * nx
        vy -= (1 + bounce) * speed * ny
      }
    }
    if (x < world.left || x > world.right) {
      x = clamp(x, world.left, world.right)
      vx *= -.7
    }
    y = Math.min(y, world.floor)
    points.push({ x, y })
  }
  return { points, ms: (points.length - 1) * step * 1000 * world.timeScale }
}

export function ray(y: number, ramps: Ramp[], boundary: number) {
  let end = boundary
  for (const b of ramps) {
    // Intersect the horizontal beam with the rounded ends and sloped sides.
    for (const sign of [-1, 1]) {
      const h = y - b.y - sign * b.half * b.dy
      if (Math.abs(h) <= b.radius) end = Math.max(end, b.x + sign * b.half * b.dx + Math.sqrt(b.radius*b.radius - h * h))
      const along = (y - b.y - sign * b.radius * b.dx) / b.dy
      if (Math.abs(along) <= b.half) end = Math.max(end, b.x + along * b.dx - sign * b.radius * b.dy)
    }
  }
  return end
}
