import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MainLayout, ProtectedRoute } from './components/layout';
import { AuthProvider } from './context/AuthContext';
import {
  ActivityLogsPage,
  AnalyticsPage,
  DashboardPage,
  IncidentsPage,
  LoginPage,
  RegisterPage,
  RiskAssessmentPage,
  VulnerabilitiesPage,
} from './pages';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route
            path="/"
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardPage />} />
            <Route path="vulnerabilities" element={<VulnerabilitiesPage />} />
            <Route path="incidents" element={<IncidentsPage />} />
            <Route path="risk-assessment" element={<RiskAssessmentPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="activity-logs" element={<ActivityLogsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
