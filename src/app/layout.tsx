import type { Metadata } from 'next';
import '@/styles/globals.css';
export const metadata: Metadata = { title: 'Pythia’s Veil — Between memory and magic', description: 'An intimate space for reflection, art, and a little wonder. M1-A prototype.', robots: { index: false, follow: false } };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
