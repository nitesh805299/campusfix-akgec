import { ThemeProvider } from '@/context/ThemeContext';
import { ToastProvider } from '@/context/ToastContext';
import { AuthProvider } from '@/context/AuthContext';
import { PortalDataProvider } from '@/context/PortalDataContext';
import AppRouter from '@/routes/AppRouter';

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <PortalDataProvider>
            <AppRouter />
          </PortalDataProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
