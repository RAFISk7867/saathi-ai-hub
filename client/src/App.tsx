import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { ToastProvider } from './context/ToastContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { LandingPage } from './pages/LandingPage';
import { LoginPage, RegisterPage, ForgotPasswordPage, VerifyEmailPage, ResetPasswordPage } from './pages/AuthPages';
import { LegalPage } from './pages/LegalPages';
import { DashboardPage } from './pages/DashboardPage';
import { SymptomFinderPage } from './pages/SymptomFinderPage';
import { MedicineIdentifierPage } from './pages/MedicineIdentifierPage';
import { TreatmentFinderPage } from './pages/TreatmentFinderPage';
import { CampaignFinderPage } from './pages/CampaignFinderPage';
import { DietPlannerPage } from './pages/DietPlannerPage';
import { AyurvedaPage } from './pages/AyurvedaPage';
import { AssistantPage } from './pages/AssistantPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminPage } from './pages/AdminPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <QueryClientProvider client={queryClient}>
        <LanguageProvider>
          <AuthProvider>
            <ToastProvider>
              <BrowserRouter>
                <Routes>
                  {/* Public pages */}
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                  <Route path="/verify-email" element={<VerifyEmailPage />} />
                  <Route path="/reset-password" element={<ResetPasswordPage />} />
                  <Route path="/privacy" element={<LegalPage type="privacy" />} />
                  <Route path="/terms" element={<LegalPage type="terms" />} />
                  <Route path="/disclaimer" element={<LegalPage type="disclaimer" />} />

                  {/* Protected feature routes — visible only after login or registration */}
                  <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
                  <Route path="/symptoms" element={<ProtectedRoute><SymptomFinderPage /></ProtectedRoute>} />
                  <Route path="/medicine" element={<ProtectedRoute><MedicineIdentifierPage /></ProtectedRoute>} />
                  <Route path="/treatments" element={<ProtectedRoute><TreatmentFinderPage /></ProtectedRoute>} />
                  <Route path="/campaigns" element={<ProtectedRoute><CampaignFinderPage /></ProtectedRoute>} />
                  <Route path="/diet" element={<ProtectedRoute><DietPlannerPage /></ProtectedRoute>} />
                  <Route path="/ayurveda" element={<ProtectedRoute><AyurvedaPage /></ProtectedRoute>} />
                  <Route path="/assistant" element={<ProtectedRoute><AssistantPage /></ProtectedRoute>} />
                  <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

                  {/* Admin-only route */}
                  <Route path="/admin" element={<ProtectedRoute requireAdmin><AdminPage /></ProtectedRoute>} />

                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </BrowserRouter>
            </ToastProvider>
          </AuthProvider>
        </LanguageProvider>
      </QueryClientProvider>
    </MotionConfig>
  );
}

export default App;
