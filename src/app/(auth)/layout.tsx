// app/(auth)/layout.tsx
import type { Metadata } from 'next';
import { AuthProvider } from '@/context/AuthContext';
import { AgentsProvider } from '@/context/agentsContext';
import { TestsProvider } from '@/context/TestsContext';
import '@/app/globals.css';


export const metadata: Metadata = {
  title: 'Dashboard - Aginiti',
  description: 'Manage your AI agent security tests and view results',
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      <AgentsProvider>
        <TestsProvider>
          {children}
        </TestsProvider>
      </AgentsProvider>
    </AuthProvider>
  );
}