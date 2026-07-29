import './globals.css';
import { ThemeProvider } from './ThemeContext';
import { AuthProvider } from './AuthContext';
import Navbar from './components/Navbar';
import GuidedTour from './components/GuidedTour';

export const metadata = {
  title: 'SDLC AI Maturity Assessment',
  description: 'Audit your engineering team\'s AI capability across every stage of the SDLC. Score L0 to L5. Get AI-powered recommendations.',
  icons: {
    icon: '/favicon.png',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <ThemeProvider>
          <AuthProvider>
            <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: 'var(--bg-base)' }}>
              <GuidedTour />
              <Navbar />
              <main style={{ flexGrow: 1, padding: '16px 0 32px' }}>
                <div className="container-fluid" style={{ maxWidth: '1350px', padding: '0 24px' }}>
                  {children}
                </div>
              </main>
              <footer style={{
                borderTop: '1px solid var(--border-subtle)',
                background: 'var(--bg-surface)',
                padding: '20px 0',
                color: 'var(--text-muted)',
                fontSize: '0.82rem',
                textAlign: 'center',
              }}>
                <div className="container">
                  <p style={{ margin: 0 }}>
                    © 2026 SDLC AI Maturity Assessment &nbsp;·&nbsp; Built for engineering teams
                  </p>
                </div>
              </footer>
            </div>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
