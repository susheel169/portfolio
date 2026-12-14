export function rank(label: string, input: string) {
  const q = input
    .normalize('NFD')
    .replace(/\p{M}|\s/gu, '')
    .toLowerCase()
  const s = label.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  if (!q) return 0
  if (s.startsWith(q)) return 1000
  if (s.includes(q)) return 500 - s.indexOf(q)
  let at = -1,
    score = 100
  for (const letter of q) {
    const next = s.indexOf(letter, at + 1)
    if (next === -1) return -Infinity
    score += next === at + 1 ? 4 : at - next
    at = next
  }
  return score
}
