export const personalInfo = {
  name: 'Naveenkumar Varatharajan',
  /** Website identity alias. */
  alias: 'FORESTRANGER',
  /** Required designation line. */
  designation: 'Security Researcher | Penetration Tester | Software Engineer',
  role: 'Penetration Tester & Security Researcher',
  location: 'Erode, Tamil Nadu, India',
  phone: '+91 9003801686',
  email: 'naveenkumar2006.kongu@gmail.com',
  bio: 'Information Technology student at Kongu Engineering College building a career at the intersection of offensive security and software engineering. I perform authorized penetration testing, research and responsibly disclose real vulnerabilities, and build dependable production software.',
  shortBio: 'Security researcher and software engineer. Authorized penetration testing, vulnerability research with responsible disclosure, Wazuh SIEM security monitoring, and production-grade software engineering.',
  availability: 'OPEN TO INTERNSHIPS & RESEARCH',
  avatar: '/profile-portrait.webp',
  resume: '/resume.pdf',
}

export const heroStats = [
  { value: '9+', label: 'Critical Vulnerabilities', sublabel: 'Discovered & reported' },
  { value: '9.8', label: 'Highest CVSS Rating', sublabel: 'Critical severity finding' },
  { value: '2', label: 'Production Applications', sublabel: 'Deployed & in active use' },
  { value: '100%', label: 'Remediated & Retested', sublabel: 'Validated post-patch' },
]

export const securityProfile = [
  { label: 'Penetration Testing', icon: 'lock', description: 'Network & Web App Assessments' },
  { label: 'Vulnerability Research', icon: 'search', description: 'Recon & Service Enumeration' },
  { label: 'Threat Intelligence', icon: 'radar', description: 'TTPs & Attack Surface Mapping' },
  { label: 'Security Monitoring', icon: 'activity', description: 'Wazuh SIEM & Log Analysis' },
]

export const securityMetrics = [
  { value: '9+', label: 'Critical Findings' },
  { value: '9.8', label: 'Peak CVSS' },
  { value: '100%', label: 'Remediated' },
]

export const socialLinks = [
  { label: 'GitHub', href: 'https://github.com/Naveenkumar-Dev-21', icon: 'github', primary: true },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/naveenkumarv-varatharajan', icon: 'linkedin', primary: true },
  { label: 'Email', href: 'mailto:naveenkumar2006.kongu@gmail.com', icon: 'mail', primary: true },
  { label: 'Blog', href: 'https://rangerblogs.hashnode.dev', icon: 'pen' },
  { label: 'TryHackMe', href: 'https://tryhackme.com/p/naveenkumar03585', icon: 'terminal' },
  { label: 'Cylab', href: 'https://learn.cylabacademy.org/users/ForestRanger', icon: 'award' },
]

export const youtube = {
  name: 'ForestRanger',
  href: 'https://www.youtube.com/channel/UCffZTsvM49AFjviY3RrtjRQ',
  tagline: 'Security walkthroughs, home-lab builds & CTF breakdowns',
}

export const navItems = [
  { label: 'About', href: '#about' },
  { label: 'Experience', href: '#experience' },
  { label: 'Projects', href: '#projects' },
  { label: 'Research', href: '#research' },
  { label: 'Skills', href: '#skills' },
  { label: 'Certifications', href: '#certifications' },
  { label: 'Contact', href: '#contact' },
]

export const skillGroups = [
  {
    label: 'Cybersecurity',
    items: [
      'Penetration Testing',
      'Vulnerability Assessment',
      'Web Vulnerability Scanning',
      'Reconnaissance',
      'Service Enumeration',
      'Privilege Escalation',
      'Security Monitoring',
      'Blue Team Fundamentals',
      'Nmap',
      'Nuclei',
      'Nikto',
      'Wazuh',
      'SSH',
      'Linux Security Utilities',
    ],
  },
  {
    label: 'Programming',
    items: [
      'Python',
      'Bash',
      'Java',
      'React',
      'Node.js',
      'Express.js',
    ],
  },
  {
    label: 'Infrastructure and DevOps',
    items: [
      'Linux Administration',
      'Docker',
      'Git',
      'GitHub',
      'AWS EC2',
      'AWS S3',
      'Self-Hosting',
      'MongoDB',
    ],
  },
  {
    label: 'AI and Research',
    items: [
      'Vulnerability Research',
      'Threat Intelligence',
      'CTF Analysis & Methodology',
      'Responsible Disclosure',
      'Technical Documentation',
      'AI-based CTF Solver Project',
    ],
  },
]

export const experience = [
  {
    id: 'exp-1',
    title: 'Penetration Tester / Security Researcher',
    organization: 'IT Penetration Testing Team',
    location: 'Kongu Engineering College, Erode',
    period: 'Authorized Internal Testing',
    authorization: 'All testing conducted under formal written authorization from the institution.',
    highlights: [
      'Co-founded and operationalized the IT Penetration Testing Team responsible for authorized proactive security testing of collegiate infrastructure.',
      'Identified and responsibly disclosed 9+ critical vulnerabilities across scoped environments, including exploits rated up to CVSS 9.8.',
      'Conducted end-to-end reconnaissance, service enumeration, automated vulnerability scans, and manual payload validation using Nmap, Nuclei, Nikto, and custom scripts.',
      'Formulated comprehensive technical remediation reports and collaborated directly with system administrators and developer teams.',
      'Verified security patches via systematic retesting to ensure complete remediation without regression.',
    ],
    metrics: [
      { label: 'Peak CVSS', value: '9.8' },
      { label: 'Critical Bugs', value: '9+' },
      { label: 'Resolution', value: 'Remediated' },
      { label: 'Validation', value: '100%' },
    ],
  },
]

export const leadership = [
  {
    role: 'Joint Secretary',
    organization: 'Computer Society of India — KEC Student Chapter',
    period: '2025 – 2026',
  },
  {
    role: 'Additional Secretary',
    organization: 'Computer Society of India — KEC Student Chapter',
    period: '2024 – 2025',
  },
]

export const projects = [
  {
    id: 'PRJ-001',
    name: 'Aadhiran Kids Collections',
    kind: 'Full-Stack E-Commerce',
    status: 'live' as const,
    metric: 'Production · Active Users',
    description: 'Full-stack MERN e-commerce web platform engineered and deployed for a retail commercial store. Built end-to-end with secure customer authentication, catalog browsing, shopping cart workflow, and responsive UI.',
    contribution: 'Engineered and deployed the full-stack MERN platform end-to-end, including secure customer authentication, catalog, cart workflow, and responsive UI.',
    tags: ['MongoDB', 'Express.js', 'React', 'Node.js', 'Tailwind CSS'],
    href: 'https://www.aadhirankidscollections.com',
    liveHref: 'https://www.aadhirankidscollections.com',
    githubHref: 'https://github.com/Naveenkumar-Dev-21',
    screenshot: '/projects/aadhiran-kids-collections.webp',
    screenshotAlt: 'Screenshot of the Aadhiran Kids Collections live e-commerce storefront',
    screenshotWidth: 1440,
    screenshotHeight: 900,
  },
  {
    id: 'PRJ-002',
    name: 'Retail Billing & Inventory Suite',
    kind: 'Desktop Business Application',
    status: 'live' as const,
    metric: 'Daily In-Store Operations',
    description: 'High-reliability desktop billing and stock management software built for retail store transactions. Features fast barcode lookups, invoice generation, customer history, and low-inventory alerts.',
    contribution: 'Designed and built the desktop billing and stock-management software for retail store transactions.',
    tags: ['Desktop', 'Billing', 'Inventory', 'Java', 'SQL'],
    href: 'https://github.com/Naveenkumar-Dev-21',
    githubHref: 'https://github.com/Naveenkumar-Dev-21',
    diagram: '/projects/retail-billing-architecture.svg',
    diagramAlt:
      'Architecture diagram: store counter barcode input feeds billing, invoice generation and customer history inside a Java desktop app, with stock management and low-inventory alerts backed by a SQL database',
  },
  {
    id: 'PRJ-003',
    name: 'Wazuh Enterprise SIEM Lab',
    kind: 'Blue Team Security Monitoring',
    status: 'lab' as const,
    metric: 'Self-Hosted Bare-Metal Server',
    description: 'Centralized security monitoring and log collection environment running Wazuh Manager & Indexer. Configured for real-time intrusion detection, agent log aggregation, rule fine-tuning, and alert triage.',
    contribution: 'Self-hosted and configured Wazuh Manager & Indexer, agent log aggregation, rule fine-tuning, and alert triage.',
    tags: ['Wazuh Manager', 'Wazuh Indexer', 'Elasticsearch', 'SIEM', 'Syslog'],
    href: 'https://github.com/Naveenkumar-Dev-21',
    githubHref: 'https://github.com/Naveenkumar-Dev-21',
    diagram: '/projects/wazuh-siem-lab-architecture.svg',
    diagramAlt:
      'Architecture diagram: Wazuh agents and Syslog sources feed the Wazuh Manager on a self-hosted bare-metal server, which sends alerts to the Elasticsearch-based Wazuh Indexer for analyst triage and rule fine-tuning',
  },
  {
    id: 'PRJ-004',
    name: 'Self-Hosted Home Lab Architecture',
    kind: 'Infrastructure & Virtualization',
    status: 'lab' as const,
    metric: '24/7 Linux Server',
    description: 'Custom home-lab infrastructure configured for hosting internal services, remote access, secure file storage, containerized workloads, and isolated networking environments for CTF simulations.',
    contribution: 'Configured custom infrastructure for internal services, remote access, secure file storage, containerized workloads, and isolated networking for CTF simulations.',
    tags: ['Linux Server', 'Docker', 'Self-Hosting', 'SSH', 'Networking'],
    href: 'https://github.com/Naveenkumar-Dev-21',
    githubHref: 'https://github.com/Naveenkumar-Dev-21',
  },
  {
    id: 'PRJ-005',
    name: 'CTF Challenge Analysis Framework',
    kind: 'Security Education Tooling',
    status: 'wip' as const,
    metric: 'Under Active Development',
    description: 'A dedicated platform and methodology framework for documenting vulnerability exploitation patterns, solving web and binary challenges, and sharing reproducible exploit writeups.',
    contribution: 'Designing a methodology framework for documenting exploitation patterns and sharing reproducible exploit writeups.',
    tags: ['Python', 'CTF', 'Offensive Security', 'Documentation'],
    href: 'https://github.com/Naveenkumar-Dev-21',
    githubHref: 'https://github.com/Naveenkumar-Dev-21',
  },
]

export const ctfPlatforms = [
  { 
    name: 'TryHackMe', 
    href: 'https://tryhackme.com/p/naveenkumar03585', 
    handle: '@naveenkumar03585',
    status: 'Active Lab Practice'
  },
  { 
    name: 'Cylab Academy', 
    href: 'https://learn.cylabacademy.org/users/ForestRanger', 
    handle: '@ForestRanger',
    status: 'Security Academy'
  },
  { 
    name: 'OverTheWire', 
    href: 'https://overthewire.org/wargames/bandit/', 
    handle: 'Bandit Wargame',
    status: 'Completed Series'
  },
]

export const interests = [
  { 
    number: '01', 
    title: 'Penetration Testing', 
    description: 'Methodical offensive assessments targeting network services and modern web applications to identify exploitable attack vectors.' 
  },
  { 
    number: '02', 
    title: 'Threat Intelligence', 
    description: 'Tracking adversarial tactics, techniques, and procedures (TTPs) through MITRE ATT&CK to stay ahead of evolving threats.' 
  },
  { 
    number: '03', 
    title: 'Digital Forensics', 
    description: 'Artifact extraction, memory analysis, and disk inspection to piece together timelines and post-breach evidence.' 
  },
  { 
    number: '04', 
    title: 'Incident Response', 
    description: 'Rapid containment strategies, malicious payload analysis, and hardening blueprints to minimize operational impact.' 
  },
]

export const certifications = [
  { 
    name: 'AWS Certified Cloud Practitioner', 
    issuer: 'Amazon Web Services',
    category: 'Cloud Architecture & Security',
    date: 'Verified',
  },
  { 
    name: 'Oracle Java SE 17 Developer', 
    issuer: 'Oracle Corporation',
    category: 'Software Engineering',
    date: 'Verified',
  },
  { 
    name: 'Introduction to the Threat Landscape', 
    issuer: 'Fortinet',
    category: 'Threat Analysis',
    date: 'Verified',
  },
  { 
    name: 'SOC Analyst / Team Member', 
    issuer: 'LetsDefend',
    category: 'Blue Team Operations',
    date: 'Verified',
  },
]

export const education = [
  {
    institution: 'Kongu Engineering College',
    degree: 'B.Tech in Information Technology',
    period: '2023 – 2027',
    detail: 'CGPA: 7.73 / 10.0',
    location: 'Perundurai, Erode, Tamil Nadu',
  },
  {
    institution: 'KGM Higher Secondary School',
    degree: 'Higher Secondary Certificate (HSC) — Computer Science',
    period: '2021 – 2023',
    detail: 'Score: 93.17%',
    location: 'Erode, Tamil Nadu',
  },
  {
    institution: 'SVMS Matriculation School',
    degree: 'Secondary School Leaving Certificate (SSLC)',
    period: '2016 – 2021',
    detail: 'Score: 93.17%',
    location: 'Erode, Tamil Nadu',
  },
]

export const aboutMe = 'Beyond offensive security and software engineering, I have a deep passion for storytelling, world-building, and mythology. I authored "Twin Protocol", an original hacker-themed comic that blends real-world cybersecurity concepts with dramatic fiction. I believe strong storytelling sharpens both analytical problem-solving and technical communication.'

export const siteConfig = {
  name: 'FORESTRANGER',
  subtitle: 'THE LOST SIGNAL',
  title: 'FORESTRANGER — The Lost Signal | Naveenkumar Varatharajan',
  description: 'FORESTRANGER — The Lost Signal. Interactive 3D exploration portfolio of Naveenkumar Varatharajan: security researcher, penetration tester, and software engineer.',
  url: 'https://forestranger.dev',
  ogImage: '/og-image.svg',
  productionUrl: 'https://forestranger.dev',
}
/* ============================================================
   RESEARCH
   Everything below is drawn from existing content + verified
   public repositories. No publications, experiments, or results
   are invented; empty categories are represented honestly.
   ============================================================ */

export const researchInterests = interests

export const activeExperiments = [
  {
    id: 'exp-siem',
    title: 'Wazuh SIEM hardening & detection engineering',
    area: 'Blue Team / Security Monitoring',
    status: 'Ongoing',
    description:
      'Self-hosted Wazuh Manager & Indexer lab on bare metal: agent log aggregation, rule fine-tuning, intrusion detection, and alert triage.',
    href: 'https://github.com/Naveenkumar-Dev-21/Wazuh_simulation',
    linkLabel: 'Wazuh_simulation repository',
  },
  {
    id: 'exp-homelab',
    title: 'Isolated home-lab & CTF environments',
    area: 'Infrastructure',
    status: 'Ongoing',
    description:
      '24/7 Linux server hosting internal services, secure file storage, containerized workloads, and isolated networks for CTF simulations.',
  },
  {
    id: 'exp-ctf-framework',
    title: 'CTF Challenge Analysis Framework',
    area: 'Security Research Tooling',
    status: 'Under active development',
    description:
      'Platform and methodology framework for documenting vulnerability exploitation patterns, solving web and binary challenges, and sharing reproducible writeups.',
    href: 'https://github.com/Naveenkumar-Dev-21',
    linkLabel: 'GitHub',
  },
  {
    id: 'exp-ctf-ai',
    title: 'AI-based CTF solver with contextual reasoning',
    area: 'AI-assisted Security Research',
    status: 'Research prototype',
    description:
      'Public research project exploring semantic retrieval, embeddings, autonomous solver agents, secure sandboxing, and contextual reasoning for CTF challenges.',
    href: 'https://github.com/Naveenkumar-Dev-21/ctf_ai',
    linkLabel: 'ctf_ai repository',
    diagram: '/projects/ctf-ai-architecture.svg',
    diagramAlt:
      'Conceptual architecture diagram: a CTF challenge is embedded for semantic retrieval and combined into contextual reasoning, driving an autonomous solver agent whose actions run in a secure sandbox and feed back as observations',
  },
  {
    id: 'exp-training',
    title: 'Continuous offensive & blue-team practice',
    area: 'Security Training',
    status: 'Ongoing',
    description:
      'TryHackMe rooms, Cylab Academy labs, and OverTheWire Bandit wargames (Bandit series completed, Levels 0–34).',
    href: 'https://github.com/Naveenkumar-Dev-21/bandit_writeups',
    linkLabel: 'bandit_writeups repository',
  },
]

export const publications = [
  {
    title: 'OverTheWire: Bandit — Full Walkthrough (Levels 0–34)',
    type: 'Technical writeup',
    venue: 'GitHub',
    href: 'https://github.com/Naveenkumar-Dev-21/bandit_writeups',
    linkLabel: 'Read writeups',
  },
  {
    title: 'Twin Protocol',
    type: 'Original cybersecurity comic',
    venue: 'Author',
  },
  {
    title: 'ForestRanger technical blog',
    type: 'Blog',
    venue: 'Hashnode',
    href: 'https://rangerblogs.hashnode.dev',
    linkLabel: 'Read articles',
  },
  {
    title: 'Sanitized vulnerability case study — CVSS 9.8 critical finding (authorized)',
    type: 'Sanitized technical case study',
    venue: 'On this site',
    href: '#experience',
    linkLabel: 'Read case study',
  },
]

export const technicalDocumentation = [
  {
    title: 'OverTheWire Bandit writeups repository',
    type: 'Security training documentation',
    href: 'https://github.com/Naveenkumar-Dev-21/bandit_writeups',
  },
  {
    title: 'Wazuh simulation lab repository',
    type: 'SIEM lab documentation',
    href: 'https://github.com/Naveenkumar-Dev-21/Wazuh_simulation',
  },
  {
    title: 'CTF Challenge Analysis Framework documentation',
    type: 'Project documentation',
    href: 'https://github.com/Naveenkumar-Dev-21',
  },
]

/* CTF achievements reuse ctfPlatforms (TryHackMe, Cylab, OverTheWire). */
export const hackathons: { title: string; organization?: string; detail?: string; href?: string }[] = []

export const achievements = [
  {
    title: 'Co-founder & member, IT Penetration Testing Team',
    organization: 'Kongu Engineering College',
    detail: 'Authorized proactive security testing; 9+ critical vulnerabilities reported; 100% remediation validated.',
    category: 'Leadership' as const,
  },
  {
    title: 'OverTheWire Bandit series completed (Levels 0–34)',
    organization: 'OverTheWire',
    href: 'https://github.com/Naveenkumar-Dev-21/bandit_writeups',
    category: 'CTF' as const,
  },
  {
    title: 'Active TryHackMe practitioner',
    organization: 'TryHackMe',
    href: 'https://tryhackme.com/p/naveenkumar03585',
    category: 'CTF' as const,
  },
  {
    title: 'Active Cylab Academy practitioner',
    organization: 'Cylab Academy',
    href: 'https://learn.cylabacademy.org/users/ForestRanger',
    category: 'CTF' as const,
  },
]

export const cyberLabSkillGroups = [
  {
    label: 'Programming',
    items: ['Python', 'Bash', 'Java', 'JavaScript', 'TypeScript', 'SQL'],
  },
  {
    label: 'Cybersecurity',
    items: [
      'Penetration Testing',
      'Vulnerability Assessment',
      'Web Vulnerability Scanning',
      'Reconnaissance',
      'Service Enumeration',
      'Privilege Escalation',
      'Security Monitoring',
      'Blue Team Fundamentals',
      'Threat Intelligence',
      'Nmap',
      'Nuclei',
      'Nikto',
      'Wazuh',
      'Burp Suite',
      'Wireshark',
    ],
  },
  {
    label: 'AI and Machine Learning',
    items: [
      'AI-based CTF Solver Project (ctf_ai)',
      'Semantic Retrieval & Embeddings',
      'Autonomous Solver Agents',
      'Contextual Reasoning',
      'Vulnerability Research',
    ],
  },
  {
    label: 'Web Development',
    items: ['React', 'Node.js', 'Express.js', 'MongoDB', 'Tailwind CSS', 'Next.js'],
  },
  {
    label: 'Linux and Infrastructure',
    items: [
      'Linux Administration',
      'Self-Hosting',
      'AWS EC2',
      'AWS S3',
      'Wazuh Manager & Indexer',
      'Elasticsearch',
      'Syslog',
      'Networking',
    ],
  },
  {
    label: 'Development Tools',
    items: ['Git', 'GitHub', 'Docker', 'Kali Linux', 'SSH', 'Linux Security Utilities', 'Technical Documentation'],
  },
]
