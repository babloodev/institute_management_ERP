import type { Metadata, Viewport } from 'next';
import './globals.css';
import { BRAND } from '@/lib/brand';
import { ThemeScript } from '@/components/ThemeScript';
import { ToastProvider } from '@/components/ui/Toast';

export const metadata: Metadata = {
  title: {
    default: `${BRAND.productFull} — ${BRAND.tagline}`,
    template: `%s · ${BRAND.productFull}`,
  },
  description: `${BRAND.productFull} by ${BRAND.vendor}: a complete, responsive ERP console for education institutes covering admissions, academics, finance, learning, operations and analytics.`,
  applicationName: BRAND.productFull,
  authors: [{ name: BRAND.vendor }],
  keywords: ['education ERP', 'school management system', 'college ERP', 'DHiS', 'EduCloud', 'student information system'],
  icons: { icon: '/icon.svg' },
  openGraph: {
    title: `${BRAND.productFull} — ${BRAND.tagline}`,
    description: `Enterprise education ERP by ${BRAND.vendor}.`,
    siteName: BRAND.productFull,
    type: 'website',
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F2F6FA' },
    { media: '(prefers-color-scheme: dark)', color: '#00152E' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeScript />
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
