import type { Metadata, Viewport } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { CustomCursor } from '@/components/custom-cursor'
import { personalInfo, siteConfig } from '@/lib/data'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
  preload: true,
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
  preload: true,
})

export const viewport: Viewport = {
  themeColor: '#0B0D10',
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
    <html lang="en" className={`dark ${inter.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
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
                  // Dark-first design; only an explicit saved choice overrides.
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
        <Navbar />
        <main className="flex-1 pt-16" id="main-content">
          {children}
        </main>
        <Footer />
        <CustomCursor />
      </body>
    </html>
  )
}
