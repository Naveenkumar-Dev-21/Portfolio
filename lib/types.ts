export interface SectionHeadingProps {
  number?: string
  title: string
  subtitle?: string
  badge?: string
  /** id for the <h2>, used by aria-labelledby on the section. */
  id?: string
}

export interface NavItem {
  label: string
  href: string
}

export interface SocialLink {
  label: string
  href: string
  icon: string
  primary?: boolean
}

export interface SkillGroup {
  label: string
  items: string[]
}

export interface ExperienceItem {
  id: string
  title: string
  organization: string
  location: string
  period: string
  authorization?: string
  highlights: string[]
  metrics: { label: string; value: string }[]
}

export interface LeadershipItem {
  role: string
  organization: string
  period: string
}

export interface Project {
  id: string
  name: string
  kind: string
  status: 'live' | 'lab' | 'wip'
  metric: string
  description: string
  /** My contribution to this project (restated from the project description; nothing invented). */
  contribution?: string
  tags: string[]
  href: string
  githubHref?: string
  liveHref?: string
  /** Local real screenshot in /public. Omitted when no screenshot exists. */
  screenshot?: string
  screenshotAlt?: string
  screenshotWidth?: number
  screenshotHeight?: number
  /** Architecture diagram (SVG) derived only from the project description — shown when no screenshot exists. */
  diagram?: string
  diagramAlt?: string
}

export interface CTFPlatform {
  name: string
  href: string
  handle: string
  status?: string
}

export interface Interest {
  number: string
  title: string
  description: string
  highlights?: string
}

export interface Certification {
  name: string
  issuer: string
  category?: string
  date?: string
  /** Official verification link. Only set when a real verification URL is known. */
  verifyUrl?: string
  /** Link to issuer page when no per-credential verification URL exists. */
  issuerUrl?: string
}

export interface Achievement {
  title: string
  organization?: string
  detail?: string
  href?: string
  category?: 'CTF' | 'Hackathon' | 'Competition' | 'Leadership'
}

export interface ResearchItem {
  id: string
  title: string
  area: string
  status?: string
  description: string
  href?: string
  linkLabel?: string
}

export interface Publication {
  title: string
  type: string
  venue?: string
  href?: string
  linkLabel?: string
  year?: string
}

export interface EducationItem {
  institution: string
  degree: string
  period: string
  detail: string
  location: string
}

export interface HeroStat {
  value: string
  label: string
  sublabel?: string
}

export interface SecurityProfileItem {
  label: string
  icon: string
  description?: string
}

export interface SecurityMetric {
  value: string
  label: string
}

export interface YouTubeChannel {
  name: string
  href: string
  tagline: string
}

export interface PersonalInfo {
  name: string
  /** Website identity alias. */
  alias: string
  /** Required designation line. */
  designation: string
  role: string
  location: string
  phone: string
  email: string
  bio: string
  availability: string
  avatar: string
  resume: string
}