import type {Metadata, Viewport} from 'next';
import {JetBrains_Mono, Plus_Jakarta_Sans} from 'next/font/google';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'weekly plan',
  description:
    'Mobile-first generic weekly hourly task planner with customizable categories in Material Design 3.',
  openGraph: {
    title: 'weekly plan',
    description:
      'Mobile-first generic weekly hourly task planner with customizable categories in Material Design 3.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'weekly plan',
    description:
      'Mobile-first generic weekly hourly task planner with customizable categories in Material Design 3.',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: [
    {media: '(prefers-color-scheme: light)', color: '#F7FAF8'},
    {media: '(prefers-color-scheme: dark)', color: '#101413'},
  ],
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${jetBrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased selection:bg-[var(--md-primary-container)] selection:text-[var(--md-on-primary-container)]">
        {children}
      </body>
    </html>
  );
}
