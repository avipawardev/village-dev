import type { Metadata } from 'next';
import './globals.css';
export const metadata:Metadata={title:'GramSetu | Village Administration',description:'A reusable digital village information and administration platform.'};

export default function RootLayout({children}: {children: React.ReactNode}) {
  // Browser extensions can add attributes to <html> before React hydrates.
  // Keep checks enabled for the body, page components and production builds.
  return (
    <html lang="mr" suppressHydrationWarning={process.env.NODE_ENV === 'development'}>
      <body>{children}</body>
    </html>
  );
}
