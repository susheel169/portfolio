export type Person = {
  name: string
  given: string
  family: string
  headline: string
  role: string
  location: string
  timezone: string
  github: string
  linkedin?: string
  email?: string
  pdf?: string
  degree: string
  college: string
  years: string
  introduction: string
}
export const person: Person = {
  name: 'Gottipalli Susheel Kumar',
  given: 'Susheel Kumar',
  family: 'Gottipalli',
  headline: 'Entry-level Software Developer',
  role: 'Final-year Computer Science Student | Entry-level Software Developer',
  location: 'Kakinada, Andhra Pradesh, India',
  timezone: 'Asia/Kolkata',
  github: 'https://github.com/susheel169',
  linkedin: 'https://linkedin.com/in/susheel-kumar-gottipalli',
  email: 'susheel14905@gmail.com',
  pdf: '/Susheel-Kumar-Gottipalli.pdf',
  degree: 'B.Tech, Computer Science and Engineering',
  college: 'Ideal Institute of Technology, Kakinada',
  years: '2023–2027',
  introduction:
    'I’m a final-year Computer Science and Engineering student building tools for placement preparation and digital safety.',
}
export const education = [
  { school: person.college, program: person.degree, date: person.years, result: 'CGPA 7.4/10' },
  { school: 'Narayana Junior College', program: 'Intermediate', date: '2023', result: '84%' },
  { school: 'MGMCH School', program: 'Class X', date: '2021', result: '98%' },
]
export const skills = [
  [
    'Languages',
    'Python, Java, C, JavaScript, TypeScript, SQL, HTML, CSS',
    'I use TypeScript for interfaces, Python for services and SQL to query application data.',
  ],
  [
    'Frameworks and APIs',
    'React, FastAPI, Spring Boot, SQLAlchemy, REST APIs',
    'I built the project APIs in FastAPI and used Spring Boot during Java training.',
  ],
  [
    'Databases',
    'PostgreSQL, MySQL',
    'PostgreSQL stores assessment snapshots and scan findings. My Java capstone used MySQL.',
  ],
  [
    'Testing and DevOps',
    'Automated backend testing, end-to-end browser testing, Docker, Render, Neon',
    'I tested permissions and user flows before deploying both projects on Render with Neon PostgreSQL.',
  ],
  [
    'Fundamentals and Tools',
    'Data Structures, Object-Oriented Programming, Git, GitHub, VS Code',
    'In the Developer Lab, you can step through a graph search or compare two cache policies.',
  ],
] as const
export const portfolioTools = 'Vite, WebGL 2, Vitest, Playwright, axe-core and Lighthouse'
export const learning =
  'I want to learn how to test scoring rules on unseen questions and how to keep interactive graphics smooth on everyday laptops.'
