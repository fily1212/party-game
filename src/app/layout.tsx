import type { Metadata, Viewport } from 'next';
import '@fontsource/bowlby-one/latin-400.css';
import '@fontsource-variable/rubik/index.css';
import './globals.css';

export const metadata: Metadata = {
  title: 'Tavolata, il party game da TV',
  description: 'Una TV, un QR code e i telefoni di tutti. Si gioca da 2 in su.',
};
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  viewportFit: 'cover',
  themeColor: '#0e5a46',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it">
      <body>{children}</body>
    </html>
  );
}
