import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import NotAuthorized from './pages/NotAuthorized';
import CEODashboard from './pages/ceo/CEODashboard';
import AgentDashboard from './pages/agent/AgentDashboard';

const saasDarkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#2563EB',
      light: '#38BDF8',
      dark: '#1D4ED8'
    },
    secondary: {
      main: '#34D399',
      light: '#6EE7B7',
      dark: '#059669'
    },
    background: {
      default: '#0B0F19',
      paper: '#111827'
    },
    text: {
      primary: '#F8FAFC',
      secondary: '#94A3B8'
    }
  },
  typography: {
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
  },
  shape: {
    borderRadius: 8
  }
});

const App: React.FC = () => {
  return (
    <ThemeProvider theme={saasDarkTheme}>
      <CssBaseline />
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/login" element={<Login />} />
            <Route path="/not-authorized" element={<NotAuthorized />} />

            <Route
              path="/ceo/dashboard"
              element={
                <ProtectedRoute adminOnly={true}>
                  <CEODashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/agent/dashboard"
              element={
                <ProtectedRoute>
                  <AgentDashboard />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
