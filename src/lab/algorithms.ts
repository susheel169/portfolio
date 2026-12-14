export function layout(compact = false) {
  const cols = compact ? 11 : 17,
    rows = compact ? 8 : 11
  const middle = Math.floor(rows / 2) * cols
  return { cols, rows, total: cols * rows, start: middle + 1, goal: middle + cols - 2 }
}
export const desktop = layout()
export const { start, goal, cols } = desktop
export function preset(board = desktop) {
  const { rows, cols } = board,
    compact = cols === 11
  const walls = new Set<number>()
  for (let y = 0; y < rows; y++) {
    if (y !== 2 && y !== 3) walls.add((compact ? 3 : 4) + y * cols)
    if (y < (compact ? 5 : 7)) walls.add((compact ? 5 : 8) + y * cols)
    if (y !== (compact ? 3 : 5) && y !== rows - 2) walls.add((compact ? 7 : 12) + y * cols)
  }
  return walls
}
export type Mode = 'BFS' | 'A*'
/** A consistent Manhattan heuristic makes the first expansion of each node final. */
export function search(walls: Set<number>, mode: Mode, board = desktop) {
  const { start, goal, cols, total } = board
  const visited: number[] = [],
    path: number[] = [],
    closed = new Set<number>()
  const parent = new Map<number, number>(),
    cost = Array<number>(total).fill(Infinity)
  const frontier = new Set([start])
  cost[start] = 0
  const estimate = (v: number) =>
    mode === 'BFS'
      ? 0
      : Math.abs((v % cols) - (goal % cols)) +
        Math.abs(Math.floor(v / cols) - Math.floor(goal / cols))
  while (frontier.size) {
    const current = Array.from(frontier).sort(
      (a, b) => cost[a] + estimate(a) - cost[b] - estimate(b) || estimate(a) - estimate(b),
    )[0]
    frontier.delete(current)
    closed.add(current)
    visited.push(current)
    if (current === goal) {
      for (let node: number | undefined = goal; node !== undefined; node = parent.get(node))
        path.unshift(node)
      break
    }
    for (const n of [current + 1, current - cols, current + cols, current - 1]) {
      if (
        n < 0 ||
        n >= total ||
        Math.abs((n % cols) - (current % cols)) > 1 ||
        walls.has(n) ||
        closed.has(n) ||
        cost[current] + 1 >= cost[n]
      )
        continue
      cost[n] = cost[current] + 1
      parent.set(n, current)
      frontier.add(n)
    }
  }
  return { visited, path }
}

export type Policy = 'LRU' | 'FIFO'
export function simulate(keys: string[], capacity: number, policy: Policy) {
  const queue: string[] = []
  return keys.map((key) => {
    const idx = queue.indexOf(key),
      hit = idx !== -1
    let removed: string | undefined
    if (!hit || policy === 'LRU') {
      if (hit) queue.splice(idx, 1)
      else if (queue.length >= capacity) removed = queue.shift()
      queue.push(key)
    }
    return { key, hit, removed, queue: [...queue] }
  })
}
export function parseKeys(value: string) {
  const items = value
    .trim()
    .toUpperCase()
    .split(/[\s,]+/)
    .filter(Boolean)
  return items.length > 0 && items.length <= 24 && items.every((s) => /^[A-Z0-9]{1,3}$/.test(s))
    ? items
    : []
}
