import { sitePath } from '../paths'
export type Credential = {
  id: string
  title: string
  date: string
  issuer: string
  kind: 'Internship' | 'Course'
  detail: string
  preview?: string
}
const internship = (
  id: string,
  title: string,
  date: string,
  provider: string,
  weeks: number,
): Credential => ({
  id,
  title,
  date,
  issuer: 'AICTE / EduSkills',
  kind: 'Internship',
  detail: weeks + '-week virtual internship supported by ' + provider + '.',
  preview: sitePath('/proofs/' + id + '.webp'),
})
const course = (
  id: string,
  title: string,
  date: string,
  issuer = 'Cisco Networking Academy',
): Credential => ({
  id,
  title,
  date,
  issuer,
  kind: 'Course',
  detail: 'Certificate of course completion.',
  preview: sitePath('/proofs/' + id + '.webp'),
})
export const credentials: Credential[] = [
  internship(
    '22',
    'MERN full stack development with project',
    'Aug – Oct 2026',
    'EduSkills Academy',
    8,
  ),
  internship('23', 'DevOps & cloud automation', 'Jun – Aug 2026', 'EduSkills Academy', 8),
  course('21', 'Introduction to MongoDB for Students', 'Jul 2026', 'MongoDB'),
  internship('17', 'Zero Trust cloud security', 'Apr – Jun 2026', 'Zscaler', 8),
  course('19', 'Introduction to Cybersecurity', 'Jun 2026'),
  internship('16', 'Python full stack development', 'Jan – Mar 2026', 'EduSkills Academy', 10),
  internship('09', 'Java full stack development', 'Oct – Dec 2025', 'EduSkills Academy', 10),
  course('12', 'Introduction to Modern AI', 'Dec 2025'),
  course('13', 'Networking Basics', 'Dec 2025'),
  course('14', 'Data Analytics Essentials', 'Oct 2025'),
  internship('10', 'Networking cloud', 'Jul – Sep 2025', 'Juniper Networks', 10),
  internship('08', 'AI and machine learning', 'Jan – Mar 2025', 'Google for Developers', 10),
  internship('07', 'Process mining', 'Oct – Dec 2024', 'Celonis', 10),
  internship('06', 'Android development', 'Jul – Sep 2024', 'Google for Developers', 10),
  internship('05', 'Cybersecurity', 'Jan – Mar 2024', 'Palo Alto Networks', 10),
]
export const featured: Credential[] = [
  {
    id: 'servicenow',
    title: 'ServiceNow System Administrator',
    issuer: 'SmartBridge / APSCHE',
    kind: 'Internship',
    date: 'July 2026',
    detail:
      'Completed 120 hours of virtual internship training in ServiceNow platform administration and enterprise workflow fundamentals.',
  },
  {
    id: '09',
    title: 'Java Full Stack Developer',
    issuer: 'EduSkills / AICTE',
    kind: 'Internship',
    date: 'October 2025 – December 2025',
    detail:
      'Trained in Core Java, Spring Boot, REST APIs and MySQL and built a database-driven full-stack capstone project.',
  },
  {
    id: 'salesforce',
    title: 'Salesforce Developer',
    issuer: 'SmartBridge / APSCHE',
    kind: 'Internship',
    date: 'August 2025',
    detail:
      'Completed a two-month virtual internship in Salesforce platform development and CRM fundamentals.',
  },
]
