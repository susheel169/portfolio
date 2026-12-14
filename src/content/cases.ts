import { type Shot, type Project, projects, release } from './work'
type Section = { heading: string; text: string[]; image?: Shot }
type Case = { intro: string; flow: string[]; sections: Section[] }
export const cases: Record<Project['id'], Case> = {
  skillion: {
    intro:
      'After a mock test, I wanted to answer a simple question. Should I take another test, or go back and practise SQL? Skillion keeps the evidence behind that decision visible.',
    flow: [
      'React client',
      'FastAPI sessions',
      'Attempt snapshots',
      'Readiness engine',
      'Study plan',
    ],
    sections: [
      {
        heading: 'From an attempt to a plan',
        text: [
          'Students choose timed or practice mode from 390 MCQs across 13 topics. Six mock recruitment templates add round cutoffs. A report shows where an attempt ended, how many answers were missed and which topics appeared in that round.',
          'A missed cutoff alone can’t tell me whether the cause was timing, an unfamiliar question or a gap in understanding. Skillion uses the skill gaps in each report to adapt practice recommendations and build a personalized learning plan. It suggests a diagnostic when a topic has too little evidence.',
        ],
        image: {
          asset: 'mock',
          alt: 'A mock round report comparing 30 percent to a simulated 60 percent cutoff.',
          caption: 'Mock recruitment · A simulated cutoff and a breakdown of the attempt',
        },
      },
      {
        heading: 'When to show a score',
        text: [
          'Repeating one familiar question twenty times could make an average look convincing. I count its latest valid, finalized response once in a rolling 90-day window. Easy, medium and hard questions carry weights of 1, 1.25 and 1.5. A response loses half its weight every 60 days.',
          'For each topic, weighted correct answers divided by total weight gives proficiency. The engine divides that by the role target, caps the result at one, then averages it using the eligible role weights. The dashboard displays the result on a 100-point scale.',
          'The first policy requires 10 distinct questions per eligible topic, at least 30 across eligible topics, all critical topics and 70% of the role weight. These are design thresholds. If a check fails, the dashboard shows the missing evidence. The score describes progress toward internal practice targets. It cannot predict a job offer.',
        ],
        image: {
          asset: 'gaps',
          alt: 'Skill gaps view showing target proficiency against measured competency and evidence coverage.',
          caption: 'Skill gaps · A topic estimate beside the target for a selected role',
        },
      },
      {
        heading: 'Keeping the evidence intact',
        text: [
          'The React and TypeScript client collects answers. FastAPI verifies the session, timer, question set and ownership before scoring. PostgreSQL stores question and answer snapshots so later edits to the bank cannot change the evidence used by an earlier attempt.',
          'SQLAlchemy models link students, attempts and plans. Alembic versions the schema. Separate student and faculty dashboards use secure sessions. Faculty and placement officers get placement analytics for their own cohorts, with small groups suppressed for privacy. Argon2id protects passwords and the API enforces roles independently of the navigation.',
        ],
      },
      {
        heading: 'Release checks',
        text: [
          'The release passed ' +
            release(projects[0]) +
            ' The suite covered timed expiry, permissions, objective scoring, staff access and repeatable readiness calculations. The upgrade rehearsal compared all 37 tables before and after migration.',
        ],
      },
      {
        heading: 'What I’d test next',
        text: [
          'I’d compare personalized plans with general practice over the same amount of time, then use unseen questions of similar difficulty. That would help separate familiarity with the bank from progress on a topic.',
        ],
      },
    ],
  },
  scamshield: {
    intro:
      'A message can look urgent and still be legitimate. A useful warning should point to the specific request that deserves a second look, and say what the scanner could actually check.',
    flow: [
      'Seven inputs',
      'Local extraction',
      'Rules & models',
      'Evidence report',
      'Optional history',
    ],
    sections: [
      {
        heading: 'Different inputs, one report',
        text: [
          'A URL, an SMS or WhatsApp message, an email, a job offer, a UPI request, a screenshot and a QR code each need a different first step. The React workspace sends the selected input to FastAPI. Tesseract OCR extracts text from screenshots and ZXing decodes QR images in bounded subprocesses.',
          'Extracted content goes back through the same checks as pasted content. The service does not follow a submitted link. External lookups on direct URLs require configuration and explicit consent.',
        ],
        image: {
          asset: 'scanner',
          alt: 'URL input in the Scan center with an optional external lookup and a list of scanner modules.',
          caption: 'Scan center · Choosing an input and controlling optional lookups',
        },
      },
      {
        heading: 'Why a warning appeared',
        text: [
          'Two trained machine-learning models contribute signals. Logistic regression evaluates URL features and a linear support vector machine classifies English SMS spam. The server loads versioned weights locally. A spam signal on its own cannot establish fraud.',
          'Context changes the meaning of the same words. A warning to keep a code private and a demand to send it should produce different reports. The rules distinguish these cases, group the findings by signal family and show checks that could not run.',
        ],
        image: {
          asset: 'report',
          alt: 'ScamShield report for a synthetic request to disclose a secret, with evidence, source, limits and next step.',
          caption: 'Scan report · A synthetic message requesting a one-time passcode',
        },
      },
      {
        heading: 'What survives a scan',
        text: [
          'A report needs enough detail to be useful later. Keeping the original message would also keep any private text inside it. PostgreSQL stores structured findings and metadata for eligible scans. Raw messages, screenshots, excerpts and payment details stay out of history.',
          'Accounts use secure sessions. Members can turn retention off, set an expiry or remove a scan. Community reports use a separate submission with optional finding codes. A moderator can publish or dismiss it, and the author can withdraw it. The service blocks self-approval and rejects stale edits.',
        ],
      },
      {
        heading: 'Verification and limits',
        text: [
          'The release passed ' +
            release(projects[1]) +
            ' The suite exercised all seven scanner entry points, retention, session controls and the moderation flow. An upgrade rehearsal preserved 47 records across 18 tables.',
          'An unreadable image can hide important details. A decoded QR destination says nothing about who printed it. A low-risk report is never a guarantee. The two models were evaluated on separate tasks, so there is no single measured accuracy for the product.',
        ],
      },
      {
        heading: 'What I’d test next',
        text: [
          'I’d build a separate multilingual evaluation set with consent, including warnings and legitimate reminders. I’d track false alarms and missed requests per channel, and test the same screenshot at several compression levels.',
        ],
      },
    ],
  },
}
