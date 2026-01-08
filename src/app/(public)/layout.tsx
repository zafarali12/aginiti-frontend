//app\(public)\layout.

import type { Metadata } from 'next';
import Navbar from '@/components/ui/Navbar';
import Footer from '@/components/ui/Footer';
import { Providers } from '@/components/ui/providers';
import '@/app/globals.css';


export const metadata: Metadata = {
  title: 'Aginiti - AI Agent Security Testing',
  description: 'Comprehensive security testing for AI agents. Test your AI agents against OWASP Top 10 vulnerabilities.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Providers>
      <Navbar />
      <main>{children}</main>
      <Footer />
    </Providers>
  );
}