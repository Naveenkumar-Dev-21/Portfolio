export const personalInfo = {
  name: 'Naveenkumar Varatharajan',
  role: 'Penetration Tester & Security Researcher',
  location: 'Erode, Tamil Nadu, India',
  phone: '+91 9003801686',
  email: 'naveenkumar2006.kongu@gmail.com',
  bio: 'Information Technology undergraduate at Kongu Engineering College specializing in offensive security, vulnerability research, threat intelligence, and building dependable production software.',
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
  { label: 'Skills', href: '#skills' },
  { label: 'Practice', href: '#practice' },
  { label: 'Education', href: '#education' },
  { label: 'Beyond', href: '#beyond' },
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
      'Threat Intelligence',
      'Security Monitoring',
      'Blue Team Fundamentals',
    ],
  },
  {
    label: 'Security Tools',
    items: [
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
    ],
  },
  {
    label: 'Web Development',
    items: [
      'MongoDB',
      'Express.js',
      'React',
      'Node.js',
    ],
  },
  {
    label: 'Infrastructure',
    items: [
      'Linux Administration',
      'Docker',
      'Git',
      'GitHub',
      'AWS EC2',
      'AWS S3',
      'Self-Hosting',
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
    tags: ['MongoDB', 'Express.js', 'React', 'Node.js', 'Tailwind CSS'],
    href: 'https://www.aadhirankidscollections.com',
    liveHref: 'https://www.aadhirankidscollections.com',
    githubHref: 'https://github.com/Naveenkumar-Dev-21',
  },
  {
    id: 'PRJ-002',
    name: 'Retail Billing & Inventory Suite',
    kind: 'Desktop Business Application',
    status: 'live' as const,
    metric: 'Daily In-Store Operations',
    description: 'High-reliability desktop billing and stock management software built for retail store transactions. Features fast barcode lookups, invoice generation, customer history, and low-inventory alerts.',
    tags: ['Desktop', 'Billing', 'Inventory', 'Java', 'SQL'],
    href: 'https://github.com/Naveenkumar-Dev-21',
    githubHref: 'https://github.com/Naveenkumar-Dev-21',
  },
  {
    id: 'PRJ-003',
    name: 'Wazuh Enterprise SIEM Lab',
    kind: 'Blue Team Security Monitoring',
    status: 'lab' as const,
    metric: 'Self-Hosted Bare-Metal Server',
    description: 'Centralized security monitoring and log collection environment running Wazuh Manager & Indexer. Configured for real-time intrusion detection, agent log aggregation, rule fine-tuning, and alert triage.',
    tags: ['Wazuh Manager', 'Wazuh Indexer', 'Elasticsearch', 'SIEM', 'Syslog'],
    href: 'https://github.com/Naveenkumar-Dev-21',
    githubHref: 'https://github.com/Naveenkumar-Dev-21',
  },
  {
    id: 'PRJ-004',
    name: 'Self-Hosted Home Lab Architecture',
    kind: 'Infrastructure & Virtualization',
    status: 'lab' as const,
    metric: '24/7 Linux Server',
    description: 'Custom home-lab infrastructure configured for hosting internal services, remote access, secure file storage, containerized workloads, and isolated networking environments for CTF simulations.',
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
  title: 'Naveenkumar V — Penetration Tester & Security Researcher',
  description: 'Portfolio of Naveenkumar V — penetration tester, security researcher, and Information Technology student focused on offensive security, vulnerability research, and security engineering.',
  url: 'https://naveenkumarv.dev',
  ogImage: '/og-image.svg',
}