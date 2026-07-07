import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Overlays Pascom',
  description: 'Painel de videografismo para a transmissão da Santa Missa.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
