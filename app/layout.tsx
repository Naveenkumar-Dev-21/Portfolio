import type { Metadata, Viewport } from 'next'
import { Inter, Geist_Mono } from 'next/font/google'
import './globals.css'
import { personalInfo, siteConfig } from '@/lib/data'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
  preload: true,
})

const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
  display: 'swap',
  preload: true,
})

export const viewport: Viewport = {
  themeColor: '#101915',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export const metadata: Metadata = {
  title: siteConfig.title,
  description: siteConfig.description,
  metadataBase: new URL(siteConfig.url),
  applicationName: siteConfig.name,
  openGraph: {
    title: siteConfig.title,
    description: siteConfig.description,
    url: siteConfig.url,
    siteName: siteConfig.name,
    type: 'website',
    locale: 'en_US',
    images: [
      {
        url: siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: `${siteConfig.name} — ${personalInfo.name}, ${personalInfo.designation}`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: siteConfig.title,
    description: siteConfig.description,
    images: [siteConfig.ogImage],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/site.webmanifest',
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: personalInfo.name,
  alternateName: personalInfo.alias,
  url: siteConfig.url,
  image: `${siteConfig.url}${personalInfo.avatar}`,
  sameAs: [
    'https://github.com/Naveenkumar-Dev-21',
    'https://www.linkedin.com/in/naveenkumarv-varatharajan',
    'https://tryhackme.com/p/naveenkumar03585',
    'https://learn.cylabacademy.org/users/ForestRanger',
    'https://www.youtube.com/channel/UCffZTsvM49AFjviY3RrtjRQ',
    'https://rangerblogs.hashnode.dev',
  ],
  jobTitle: 'Security Researcher | Penetration Tester | Software Engineer',
  worksFor: {
    '@type': 'Organization',
    name: 'Kongu Engineering College',
  },
  alumniOf: {
    '@type': 'EducationalOrganization',
    name: 'Kongu Engineering College',
  },
  knowsAbout: [
    'Penetration Testing',
    'Vulnerability Assessment',
    'Vulnerability Research',
    'Web Application Security',
    'Responsible Disclosure',
    'Threat Intelligence',
    'Security Monitoring',
    'Blue Team Operations',
    'Wazuh SIEM',
    'Security Engineering',
    'Python',
    'Java',
    'JavaScript',
    'React',
    'Node.js',
    'Linux Administration',
    'Docker',
    'AWS',
  ],
  description: personalInfo.bio,
  email: `mailto:${personalInfo.email}`,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`dark ${inter.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
                } catch (e) {}
                try {
                  var theme = localStorage.getItem('theme');
                  var isDark = theme ? theme === 'dark' : true;
                  document.documentElement.classList.toggle('dark', isDark);
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-screen flex flex-col bg-background text-text-primary">
        <noscript><style>{`.reveal{opacity:1!important;transform:none!important}`}</style></noscript>
        <a href="#main-content" className="skip-link">Skip to main content</a>
        {children}
      </body>
    </html>
  )
}
