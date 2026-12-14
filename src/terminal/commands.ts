import { modifier } from '../components/platform'
import { person as p, education } from '../content/profile'
import { projects, workUrl } from '../content/work'
import { files, listing, resolve, root } from './files'
import type { Output } from './files'
type Context = { cwd: string; history: string[]; theme: 'light' | 'dark'; started: number }
export type Result = Output & {
  cwd?: string
  action?: 'clear' | 'exit' | 'forget'
  theme?: 'light' | 'dark'
}
type Command = { help: string; run: (args: string[], ctx: Context) => Result }
const fail = (text: string): Result => ({ text, error: true })
const read = (key: string): Command => ({
  help: 'Show ' + key + ' information',
  run: () => files[root + '/' + key + '.txt']!,
})
const link = (label: string, href?: string): Command => ({
  help: 'Open ' + label,
  run: () =>
    href ? { text: label, links: [{ label: href, href }] } : { text: label + ' is unavailable.' },
})
const elapsed = (start: number) => Math.max(0, Math.floor((Date.now() - start) / 1000))
const duration = (start: number) => {
  const t = elapsed(start)
  return Math.floor(t / 3600) + 'h ' + Math.floor((t / 60) % 60) + 'm ' + (t % 60) + 's'
}
const registry: Record<string, Command> = {
  help: {
    help: 'List available commands',
    run: () => ({
      text:
        'PROFILE    whoami  about  skills  projects  experience\n           education  certificates  resume  contact\n           github  linkedin  neofetch\nFILES      pwd  ls  cd  cat\nSESSION    date  uptime  theme  echo  history  clear  exit\nGUIDE      help  man <command>\n\nTab completes names. ↑ and ↓ recall history.\nTry “cd projects”, then “ls”. ' +
        modifier() +
        ' + L clears the screen.',
    }),
  },
  whoami: {
    help: 'Show the owner of this workspace',
    run: () => ({ text: p.name + ' · ' + p.role + '\n' + p.location }),
  },
  about: read('about'),
  skills: read('skills'),
  experience: read('experience'),
  education: read('education'),
  resume: read('resume'),
  contact: read('contact'),
  certificates: read('certificates'),
  github: link('GitHub', p.github),
  linkedin: link('LinkedIn', p.linkedin),
  projects: {
    help: 'projects [skillion | scamshield] — browse case studies',
    run: ([id]) =>
      id
        ? (files[root + '/projects/' + id.toLowerCase() + '/README.md'] ??
          fail('Choose skillion or scamshield.'))
        : {
            text: projects.map((q) => q.title + ' · ' + q.subtitle).join('\n'),
            links: projects.map((q) => ({ label: q.title, href: workUrl(q) })),
          },
  },
  pwd: { help: 'Print the current virtual directory', run: (_, c) => ({ text: c.cwd }) },
  ls: {
    help: 'ls [-a] [path] — list files, including hidden ones with -a',
    run: (args, c) => {
      const path = resolve(c.cwd, args.find((a) => a !== '-a') || '.')
      if (files[path] === undefined) return fail('No such path. Try ls ~')
      return { text: files[path] === null ? listing(path, args.includes('-a')).join('   ') : path }
    },
  },
  cd: {
    help: 'cd [path] — navigate with .., /, ~ or a directory name',
    run: ([name = '~'], c) => {
      const path = resolve(c.cwd, name)
      return files[path] === null
        ? { text: '', cwd: path }
        : fail(files[path] ? 'That is a file. Try cat ' + name : 'No such directory. Try ls.')
    },
  },
  cat: {
    help: 'cat <file> — read a virtual file',
    run: ([name], c) => {
      if (!name) return fail('Usage · cat <file>')
      const file = files[resolve(c.cwd, name)]
      return (
        file ??
        fail(file === null ? 'That is a directory. Try ls ' + name : 'File not found. Try ls.')
      )
    },
  },
  date: {
    help: 'Show current date and time in India',
    run: () => ({
      text: new Date().toLocaleString('en-IN', {
        dateStyle: 'full',
        timeStyle: 'long',
        timeZone: p.timezone,
      }),
    }),
  },
  uptime: {
    help: 'Show how long this terminal session has been open',
    run: (_, c) => ({ text: 'Session uptime · ' + duration(c.started) }),
  },
  clear: {
    help: 'Clear the screen. Use history -c to forget saved commands.',
    run: () => ({ text: '', action: 'clear' }),
  },
  history: {
    help: 'history [-c] — show or delete command history in this tab',
    run: ([flag], c) =>
      flag === '-c'
        ? { text: 'History cleared.', action: 'forget' }
        : { text: c.history.map((h, i) => String(i + 1).padStart(3) + '  ' + h).join('\n') },
  },
  echo: { help: 'echo <text> — print literal text', run: (args) => ({ text: args.join(' ') }) },
  theme: {
    help: 'theme [dark | light | toggle] — show or switch appearance',
    run: ([name], c) => {
      if (!name) return { text: c.theme + ' · theme light | theme dark | theme toggle' }
      const theme = name === 'toggle' ? (c.theme === 'dark' ? 'light' : 'dark') : name
      return theme === 'dark' || theme === 'light'
        ? { text: 'Theme · ' + theme, theme }
        : fail('Choose dark, light or toggle.')
    },
  },
  neofetch: {
    help: 'Display a summary of this portfolio',
    run: (_, c) => ({
      art: true,
      text: [
        'susheel@portfolio',
        p.role,
        p.name,
        p.location,
        p.college + ' · ' + education[0].result,
        'Stack     React / FastAPI / PostgreSQL',
        'Shell     Virtual · browser only',
        'Theme     ' + c.theme,
        'Uptime    ' + duration(c.started),
      ].join('\n'),
    }),
  },
  man: {
    help: 'man <command> — command reference',
    run: ([name]) => ({
      text: Object.hasOwn(registry, name) ? registry[name].help : 'Try man ls or man projects.',
    }),
  },
  exit: { help: 'Close the terminal', run: () => ({ text: '', action: 'exit' }) },
}
const hidden: Record<string, Command> = {
  core: {
    help: 'Inside the Computational Core',
    run: () => ({
      text: 'Computational Core · WebGL 2\nSignal traces fan out from the central die across stacked, machined layers. Switch to wireframe to inspect the construction.',
      links: [{ label: 'Explore the core', href: '/' }],
    }),
  },
  konami: {
    help: 'A shortcut to the lab',
    run: () => ({
      text: '↑ ↑ ↓ ↓ ← → ← → B A\nThose moves are expensive. Can you find a shorter route?',
      links: [{ label: 'Open pathfinding', href: '/lab#pathfinding' }],
    }),
  },
  sudo: {
    help: 'An intentionally powerless command',
    run: () => ({ text: 'Permission denied. Even the owner only gets a virtual filesystem here.' }),
  },
}
export const names = Object.keys(registry)
export function parse(line: string) {
  const words: string[] = []
  let word = '',
    quote = '',
    escaped = false,
    has = false
  for (const c of line.trim()) {
    if (escaped) {
      word += c
      escaped = false
      has = true
    } else if (c === '\\' && quote !== "'") escaped = true
    else if (quote) {
      if (c === quote) quote = ''
      else word += c
    } else if (c === '"' || c === "'") {
      quote = c
      has = true
    } else if (/\s/.test(c)) {
      if (has) words.push(word)
      word = ''
      has = false
    } else {
      word += c
      has = true
    }
  }
  if (quote || escaped) throw Error('Close the quote or finish the escape sequence.')
  if (has) words.push(word)
  return words
}
function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (const c of a) {
    const next = [row[0] + 1]
    for (let j = 0; j < b.length; j++)
      next.push(Math.min(row[j + 1] + 1, next[j] + 1, row[j] + Number(c !== b[j])))
    row = next
  }
  return row[b.length]
}
export function execute(line: string, c: Context): Result {
  if (line.length > 512) return fail('Commands are limited to 512 characters.')
  let args: string[]
  try {
    args = parse(line)
  } catch (e) {
    return fail((e as Error).message)
  }
  const cmd = args.shift()?.toLowerCase()
  if (!cmd) return { text: '' }
  const command = Object.hasOwn(registry, cmd)
    ? registry[cmd]
    : Object.hasOwn(hidden, cmd)
      ? hidden[cmd]
      : undefined
  if (!command) {
    const best = [...names].sort((a, b) => distance(cmd, a) - distance(cmd, b))[0]
    return fail(
      'Unknown command “' +
        cmd +
        '”. ' +
        (distance(cmd, best) <= 3 ? 'Did you mean “' + best + '”?' : 'Type help for a list.'),
    )
  }
  return command.run(args, c)
}
export function complete(line: string, cwd: string) {
  const token = line.split(/\s/).at(-1) ?? '',
    prefix = line.slice(0, line.length - token.length),
    cmd = prefix.trim().split(/\s/)[0]
  let candidates: string[] = []
  if (!prefix.trim() || cmd === 'man') candidates = names
  else if (cmd === 'theme') candidates = ['light', 'dark', 'toggle']
  else if (cmd === 'projects') candidates = projects.map((p) => p.id)
  else if (['ls', 'cat', 'cd'].includes(cmd)) {
    const dir = token.slice(0, token.lastIndexOf('/') + 1)
    candidates = listing(resolve(cwd, dir || '.'), token.slice(dir.length).startsWith('.'))
      .filter((s) => cmd !== 'cd' || s.endsWith('/'))
      .map((name) => dir + name)
  }
  const found = candidates.filter((v) => v.toLowerCase().startsWith(token.toLowerCase())).sort()
  const match = found[0]
  return {
    line: found.length === 1 ? prefix + match + (match.endsWith('/') ? '' : ' ') : line,
    found,
  }
}
