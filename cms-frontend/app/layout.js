import './globals.css';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ThemeSync from './components/ThemeSync';
import GlobalRevealMotion from './components/GlobalRevealMotion';

export const metadata = {
  title: 'Polyester Company',
  description: 'Quality polyester products',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
      </head>
      <body suppressHydrationWarning>
        <GlobalRevealMotion />
        <ThemeSync />
        <Navbar />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
