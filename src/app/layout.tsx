import type { Metadata, Viewport } from 'next';
import { Archivo, Inter, JetBrains_Mono } from 'next/font/google';
import { siteConfig } from '@/config/site';
import { CustomCursor } from '@/features/cursor';
import { NavigationProvider } from '@/features/navigation';
import { SplashProvider } from '@/features/splash';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
// Wide, heavy display face for the giant titles (variable width axis → 125%).
const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font-archivo', display: 'swap' });
const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '600'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: { default: siteConfig.title, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
};

export const viewport: Viewport = {
  themeColor: siteConfig.themeColor,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable} ${archivo.variable}`}>
      <body>
        {/* frequency="session" plays the intro once per tab instead of on every load */}
        <SplashProvider frequency="always">
          <NavigationProvider>{children}</NavigationProvider>
        </SplashProvider>
        <CustomCursor />
      </body>
    </html>
  );
}
