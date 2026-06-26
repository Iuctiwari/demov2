import './globals.css';
import { ThemeProvider } from '../lib/theme';

export const metadata = {
  title: 'Polyester CMS Admin',
  description: 'Admin Panel',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}