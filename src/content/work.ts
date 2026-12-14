export type Shot = { asset: string; alt: string; caption: string }
export type Project = {
  id: 'skillion' | 'scamshield'
  title: string
  subtitle: string
  summary: string
  repo: string
  live: string
  overview: string
  backend: number
  chromium: number
  tech: string[]
  hero: Shot
}
export const projects: Project[] = [
  {
    id: 'skillion',
    title: 'Skillion',
    subtitle: 'Placement Readiness Intelligence Platform',
    summary:
      'A practice platform that shows students which topics need work, how their score was calculated and what to study next.',
    repo: 'https://github.com/susheel169/Skillion',
    live: 'https://skillion-rdtv.onrender.com',
    tech: ['React', 'TypeScript', 'FastAPI', 'Python', 'PostgreSQL', 'SQLAlchemy', 'Docker'],
    backend: 130,
    chromium: 15,
    overview:
      'Built timed assessments, mock recruitment rounds and performance reports with 390 MCQs across 13 topics. Explainable scores and skill gaps guide adaptive practice and personalized learning plans. Secure sessions control access to student and faculty dashboards and placement analytics.',
    hero: {
      asset: 'skillion',
      alt: 'Skillion student dashboard with a role benchmark, evidence coverage and suggested SQL practice.',
      caption: 'Student dashboard · Synthetic assessment records',
    },
  },
  {
    id: 'scamshield',
    title: 'ScamShield',
    subtitle: 'Intelligent Digital Fraud Detection Platform',
    summary:
      'Seven ways to check a suspicious request, with each warning tied to the evidence, its limits and a practical next step.',
    repo: 'https://github.com/susheel169/ScamShield',
    live: 'https://scamshield-ygyr.onrender.com',
    tech: ['React', 'TypeScript', 'FastAPI', 'Python', 'PostgreSQL', 'Machine Learning'],
    backend: 127,
    chromium: 21,
    overview:
      'Built seven scanners for URLs, SMS/WhatsApp, emails, job offers, UPI requests, screenshots (OCR) and QR codes. Two trained models support evidence-based reports that explain warnings, limitations and next steps. Added secure accounts and sessions, private scan history and community report submission, moderation, publication and withdrawal.',
    hero: {
      asset: 'scamshield',
      alt: 'ScamShield dashboard showing seven scan options and a summary of three demo analyses.',
      caption: 'Security overview · Local test account with synthetic messages',
    },
  },
]
export const workUrl = (p: Project) => '/work/' + p.id

export const projectTests = projects.reduce((total, p) => total + p.backend + p.chromium, 0)
export function release(p: Project) {
  return (
    p.backend +
    ' backend tests and ' +
    p.chromium +
    ' Chromium end-to-end tests' +
    (p.id === 'scamshield' ? ', plus type checking and linting' : '') +
    '. Deployed on Render with Neon PostgreSQL.'
  )
}
