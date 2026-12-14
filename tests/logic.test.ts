import { describe, it, expect } from 'vitest'
import { parse, execute, complete, names } from '../src/terminal/commands'
import { root, listing, resolve, files } from '../src/terminal/files'
import { simulate, search, start, goal, cols, preset, parseKeys } from '../src/lab/algorithms'
import { rank } from '../src/components/search'
import { match } from '../src/routes'
const context = {
  cwd: root,
  history: ['date', 'whoami'],
  theme: 'dark' as const,
  started: Date.now(),
}
const command = (line: string) => execute(line, context)
describe('virtual shell', () => {
  it.each(names)('knows %s', (name) => {
    expect(command('man ' + name).text).not.toMatch(/Try man/)
    expect(command(name).text).not.toContain('Unknown command')
  })
  it('parses quotes and escapes', () => {
    expect(parse('echo "two words" three\\ four')).toEqual(['echo', 'two words', 'three four'])
    expect(command('echo "oops').error).toBe(true)
  })
  it('never evaluates code', () => {
    expect(command('echo $(date) && literal').text).toBe('$(date) && literal')
    expect(command('constructor').error).toBe(true)
    expect(command('cat /etc/passwd').error).toBe(true)
  })
  it('clamps paths', () => {
    expect(resolve(root, '../../../..')).toBe('/')
    expect(resolve('/', '~/projects/../lab/./')).toBe(root + '/lab')
  })
  it('restricts directory types', () => {
    expect(command('cd about.txt').error).toBe(true)
    expect(command('cat projects').error).toBe(true)
    expect(command('ls -a').text).toContain('.notes')
  })
  it('supports relative/absolute files', () => {
    expect(command('cat projects/skillion/README.md').text).toContain('Placement')
    expect(command('cd /').cwd).toBe('/')
    expect(command('projects scamshield').text).toMatch(/ScamShield/)
  })
  it('lists only direct children', () => {
    expect(listing('/')).toEqual(['home/'])
    expect(listing(root + '/lab')).toContain('cache.txt')
    expect(Object.values(files).length).toBeGreaterThan(12)
  })
  it('completes commands, nested paths and themes', () => {
    expect(complete('who', root).line).toBe('whoami ')
    expect(complete('cd proj', root).line).toBe('cd projects/')
    expect(complete('cat projects/skillion/r', root).line).toContain('README.md')
    expect(complete('theme l', root).line).toBe('theme light ')
  })
  it('reports ambiguity and suggests typos', () => {
    expect(complete('c', root).found.length).toBeGreaterThan(1)
    expect(command('skils').text).toContain('skills')
    expect(command('echo ' + 'x'.repeat(513)).error).toBe(true)
  })
  it('sends explicit session actions', () => {
    expect(command('theme toggle').theme).toBe('light')
    expect(command('theme bad').error).toBe(true)
    expect(command('history').text).toContain('whoami')
    expect(command('history -c').action).toBe('forget')
    expect(command('clear').action).toBe('clear')
    expect(command('exit').action).toBe('exit')
  })
  it('offers only intentional links', () => {
    expect(command('linkedin').links?.[0].href).toMatch(/^https:/)
    expect(command('contact').links?.[0].href).toMatch(/^mailto:/)
    expect(command('neofetch').art).toBe(true)
  })
})
describe('lab logic', () => {
  it('finds a shortest route on an open board', () => {
    const answer = search(new Set(), 'A*')
    expect(answer.path).toHaveLength(15)
    expect(answer.path[0]).toBe(start)
    expect(answer.path.at(-1)).toBe(goal)
  })
  it('detects unreachable goals', () => {
    expect(search(new Set([start - cols, start + cols, start - 1, start + 1]), 'BFS').path).toEqual(
      [],
    )
  })
  it('respects obstacles and matches BFS on varied boards', () => {
    for (let i = 1; i <= 50; i++) {
      const walls = preset()
      for (let j = 0; j < 180; j++)
        if (j !== start && j !== goal && (j * i + 11) % 23 < 3) walls.add(j)
      const a = search(walls, 'A*'),
        b = search(walls, 'BFS')
      expect(a.path.length).toBe(b.path.length)
      expect(a.path.every((k) => !walls.has(k))).toBe(true)
      expect(new Set(a.visited).size).toBe(a.visited.length)
    }
  })
  it('keeps distinct replacement orders on hits', () => {
    const data = parseKeys('a b c A d')
    expect(simulate(data, 3, 'LRU')[4].removed).toBe('B')
    expect(simulate(data, 3, 'FIFO')[4].removed).toBe('A')
  })
  it('rejects invalid sequences', () => {
    expect(parseKeys(' , ')).toEqual([])
    expect(parseKeys('abcdef')).toEqual([])
    expect(parseKeys('A,'.repeat(30))).toEqual([])
  })
})
it('ranks fuzzy and accented terms', () => {
  expect(rank('Résumé', 'resume')).toBeGreaterThan(0)
  expect(rank('Skillion', 'sln')).toBeGreaterThan(rank('Terminal', 'sln'))
})
it('resolves nested pages, trailing slashes and unknown routes', () => {
  expect(match('/work/skillion/').path).toBe('/work/skillion')
  expect(match('/secret').path).toBe('/404')
})
it('ignores malicious command syntax, including pipes and redirects', () => {
  for (const input of [
    'help | ls',
    'echo > /tmp/nope',
    'cd / && history',
    '__proto__',
    'pwd; ls',
    'echo $(pwd)',
  ]) {
    const out = command(input)
    expect(out.action).toBeUndefined()
    expect(out.theme).toBeUndefined()
  }
  expect(command('echo $(pwd)').text).toBe('$(pwd)')
})

describe('updated profile', () => {
  it('lists the three featured internships in reverse chronological order', () => {
    const text = command('experience').text
    expect(text).toMatch(
      /ServiceNow System Administrator[\s\S]*120 hours[\s\S]*Java Full Stack Developer[\s\S]*Spring Boot[\s\S]*Salesforce Developer[\s\S]*two-month/,
    )
    expect(command('certificates').text).toMatch(/MERN/)
  })
  it('shows all schools and the current grade in the shell', () => {
    expect(command('education').text).toMatch(
      /Ideal Institute.*7.4\/10[\s\S]*Narayana Junior College.*84%[\s\S]*MGMCH School.*98%/,
    )
    expect(command('neofetch').text).toContain('7.4/10')
    expect(command('whoami').text).toContain('Kakinada, Andhra Pradesh, India')
    expect(command('core').text).toContain('WebGL 2')
  })
  it('keeps project results with the correct deployment', () => {
    expect(command('projects skillion').text).toContain('130 backend tests and 15 Chromium')
    expect(command('projects scamshield').text).toContain('127 backend tests and 21 Chromium')
    expect(command('skills').text).toContain('Spring Boot')
    expect(command('skills').text).toContain('Object-Oriented Programming')
  })
})
