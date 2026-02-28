import { Inter } from 'next/font/google';
import './globals.css';
import { WalletProvider } from './components/WalletProvider';
import { ToastProvider } from './components/Toast';
import { JobsProvider } from './components/JobsProvider';
import Navbar from './components/Navbar';

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800', '900'],
});

export const metadata = {
  title: 'ChainLance — AI & Blockchain Freelance Platform',
  description: 'AI destekli akıllı kontrat escrow sistemi ile güvenli freelance platform. Metin2 tarzı takas penceresi, AI skorlama ve otomatik ödeme.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="tr">
      <body className={inter.className}>
        <WalletProvider>
          <JobsProvider>
            <ToastProvider>
              <div className="page-container">
                <Navbar />
                {children}
              </div>
            </ToastProvider>
          </JobsProvider>
        </WalletProvider>
      </body>
    </html>
  );
}
