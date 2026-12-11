import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  IconButton,
  InputAdornment,
  Alert,
  CircularProgress,
  Chip,
  Paper,
  Tabs,
  Tab
} from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import SecurityIcon from '@mui/icons-material/Security';
import ApartmentIcon from '@mui/icons-material/Apartment';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { loginUserApi } from '../services/authService';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated, isAdmin } = useAuth();

  // Redirect if already logged in
  useEffect(() => {
    if (isAuthenticated) {
      navigate(isAdmin ? '/ceo/dashboard' : '/agent/dashboard', { replace: true });
    }
  }, [isAuthenticated, isAdmin, navigate]);

  // Role Tab: 0 = CEO, 1 = Sales Agent
  const [roleTab, setRoleTab] = useState<number>(0);
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [expiredMsg, setExpiredMsg] = useState<boolean>(false);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('expired') === '1') {
      setExpiredMsg(true);
    }
  }, [location]);

  const isCeo = roleTab === 0;
  const activeColor = isCeo ? '#D4AF37' : '#10B981';
  const activeHover = isCeo ? '#B8972E' : '#059669';

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setRoleTab(newValue);
    setErrorMsg('');
    setEmail('');
    setPassword('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setExpiredMsg(false);

    if (!email.trim() || !password.trim()) {
      setErrorMsg('Please enter both email and password.');
      return;
    }

    setLoading(true);

    try {
      const data = await loginUserApi(email.trim(), password);

      if (data.success) {
        const { token, user } = data;

        // Enforce portal-level role check
        if (roleTab === 0 && user.role !== 'admin') {
          setErrorMsg(
            'Access Denied: This is the Director / CEO Portal. Sales Agent accounts are not permitted to log in here. Please switch to the "Sales Agent" tab to access your workspace.'
          );
          return;
        }

        if (roleTab === 1 && user.role !== 'user') {
          setErrorMsg(
            'Access Denied: This is the Sales Agent Workspace. Director / CEO accounts must log in via the "Director / CEO" portal tab.'
          );
          return;
        }

        login(token, user);
        navigate(user.role === 'admin' ? '/ceo/dashboard' : '/agent/dashboard');
      } else {
        setErrorMsg(data.message || 'Login failed. Please verify credentials.');
      }
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      console.error('Login error:', err);
      setErrorMsg(error.response?.data?.message || 'Unable to connect to CRM Server. Is backend running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: '#05080F',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: { xs: 2, md: 4 },
        backgroundImage: `
          radial-gradient(1px 1px at 20% 30%, rgba(255,255,255,0.15) 0%, transparent 100%),
          radial-gradient(1px 1px at 80% 10%, rgba(255,255,255,0.1) 0%, transparent 100%),
          radial-gradient(1px 1px at 50% 80%, rgba(255,255,255,0.08) 0%, transparent 100%)
        `
      }}
    >
      <Paper
        elevation={24}
        sx={{
          width: '100%',
          maxWidth: 1060,
          minHeight: 580,
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          borderRadius: 4,
          overflow: 'hidden',
          bgcolor: '#0D1526',
          boxShadow: `0 0 0 1px ${activeColor}33, 0 40px 80px rgba(0,0,0,0.8)`
        }}
      >
        {/* Left Branding Panel */}
        <Box
          sx={{
            flex: { xs: 'none', md: 1 },
            p: { xs: 4, md: 5 },
            background: 'linear-gradient(165deg, #0F1E36 0%, #061020 100%)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            borderRight: '1px solid rgba(255,255,255,0.07)',
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              top: -60,
              left: -60,
              width: 260,
              height: 260,
              borderRadius: '50%',
              background: `radial-gradient(circle, ${activeColor}22 0%, transparent 70%)`,
              pointerEvents: 'none'
            }}
          />

          <Box sx={{ position: 'relative', zIndex: 1 }}>
            <Chip
              icon={<ApartmentIcon sx={{ color: `${activeColor} !important` }} />}
              label="Bahria Town Lahore • Executive CRM"
              sx={{
                bgcolor: 'rgba(255,255,255,0.05)',
                color: '#E2E8F0',
                border: `1px solid ${activeColor}44`,
                fontWeight: 600,
                fontSize: '0.75rem',
                mb: 3
              }}
            />

            <Typography
              variant="h3"
              sx={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontWeight: 800,
                color: '#FFFFFF',
                lineHeight: 1.15,
                mb: 1.5
              }}
            >
              Real Estate{' '}
              <Box component="span" sx={{ color: activeColor, fontStyle: 'italic' }}>
                Outreach & Lead
              </Box>{' '}
              Management
            </Typography>

            <Typography variant="body2" sx={{ color: '#94A3B8', lineHeight: 1.6, maxWidth: 380, mb: 4 }}>
              Commercial Zone, Sector C, Bahria Town Lahore.
              Role-based management, email outreach automation, and deal tracking pipeline.
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.8 }}>
              {[
                { title: 'Strict Data Privacy', desc: 'Agents see only their assigned deals; CEO holds master pool' },
                { title: 'Session Security', desc: 'Automatic token invalidation to protect client data' },
                { title: 'Multi-Sector Coverage', desc: 'Sector C, F, Ghaznavi Block & Commercial coverage' }
              ].map((item) => (
                <Box key={item.title} sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                  <CheckCircleIcon sx={{ color: activeColor, fontSize: 18, mt: 0.3 }} />
                  <Box>
                    <Typography variant="subtitle2" sx={{ color: '#F1F5F9', fontWeight: 600 }}>
                      {item.title}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#64748B', display: 'block' }}>
                      {item.desc}
                    </Typography>
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              mt: 4,
              pt: 3,
              borderTop: '1px solid rgba(255,255,255,0.07)',
              position: 'relative',
              zIndex: 1
            }}
          >
            <SecurityIcon sx={{ color: activeColor, fontSize: 22 }} />
            <Box>
              <Typography variant="caption" sx={{ color: '#CBD5E1', display: 'block', fontWeight: 600 }}>
                MongoDB Atlas Database
              </Typography>
              <Typography variant="caption" sx={{ color: '#64748B' }}>
                Zero localStorage • Protected API Endpoints
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* Right Login Form Panel */}
        <Box
          sx={{
            flex: { xs: 'none', md: 1.1 },
            p: { xs: 4, md: 5 },
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            bgcolor: '#0B1120'
          }}
        >
          <Paper
            sx={{
              bgcolor: 'rgba(255,255,255,0.03)',
              borderRadius: 2,
              p: 0.5,
              mb: 3,
              border: '1px solid rgba(255,255,255,0.08)'
            }}
          >
            <Tabs
              value={roleTab}
              onChange={handleTabChange}
              variant="fullWidth"
              slotProps={{
                indicator: {
                  style: { backgroundColor: activeColor, height: 3, borderRadius: 2 }
                }
              }}
            >
              <Tab
                icon={<AdminPanelSettingsIcon />}
                iconPosition="start"
                label="Director / CEO"
                sx={{
                  textTransform: 'none',
                  fontWeight: 700,
                  color: roleTab === 0 ? '#D4AF37 !important' : '#64748B',
                  minHeight: 44
                }}
              />
              <Tab
                icon={<PersonOutlinedIcon />}
                iconPosition="start"
                label="Sales Agent"
                sx={{
                  textTransform: 'none',
                  fontWeight: 700,
                  color: roleTab === 1 ? '#10B981 !important' : '#64748B',
                  minHeight: 44
                }}
              />
            </Tabs>
          </Paper>

          <Box sx={{ mb: 3 }}>
            <Typography variant="h5" sx={{ color: '#FFFFFF', fontWeight: 800 }}>
              {isCeo ? 'Director Command Portal' : 'Agent Workspace Login'}
            </Typography>
            <Typography variant="body2" sx={{ color: '#94A3B8', mt: 0.5 }}>
              {isCeo
                ? 'Authorized access to whole-office leads, staff management & analytics'
                : 'Log in to view your assigned pipeline, contact clients & send campaigns'}
            </Typography>
          </Box>

          {expiredMsg && (
            <Alert severity="warning" sx={{ mb: 2.5, bgcolor: 'rgba(245, 158, 11, 0.1)', color: '#FCD34D' }}>
              Your secure session has expired. Please log in again.
            </Alert>
          )}

          {errorMsg && (
            <Alert severity="error" sx={{ mb: 2.5, bgcolor: 'rgba(239, 68, 68, 0.1)', color: '#FCA5A5' }}>
              {errorMsg}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit} noValidate>
            {(() => {
              const autofillFix = {
                '& input:-webkit-autofill, & input:-webkit-autofill:hover, & input:-webkit-autofill:focus, & input:-webkit-autofill:active': {
                  WebkitBoxShadow: '0 0 0 1000px #141B29 inset',
                  WebkitTextFillColor: '#FFFFFF',
                  caretColor: '#FFFFFF',
                  borderRadius: '8px',
                  transition: 'background-color 5000s ease-in-out 0s'
                }
              };
              const sharedFieldSx = {
                '& .MuiOutlinedInput-root': {
                  color: '#FFFFFF',
                  bgcolor: 'rgba(255,255,255,0.03)',
                  borderRadius: 2,
                  '& fieldset': { borderColor: 'rgba(255,255,255,0.12)' },
                  '&:hover fieldset': { borderColor: activeColor },
                  '&.Mui-focused fieldset': { borderColor: activeColor }
                },
                '& .MuiInputLabel-root': { color: '#94A3B8' },
                '& .MuiInputLabel-root.Mui-focused': { color: activeColor },
                ...autofillFix
              };
              return (
                <>
                  <TextField
                    fullWidth
                    label="Official Email Address"
                    placeholder={isCeo ? 'e.g. ceo@bahriaestate.pk' : 'e.g. agent@bahriaestate.pk'}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    margin="normal"
                    slotProps={{
                      input: {
                        startAdornment: (
                          <InputAdornment position="start">
                            <EmailOutlinedIcon sx={{ color: '#64748B' }} />
                          </InputAdornment>
                        )
                      }
                    }}
                    sx={sharedFieldSx}
                  />

                  <TextField
                    fullWidth
                    label="Password"
                    placeholder="Enter your password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    margin="normal"
                    slotProps={{
                      input: {
                        startAdornment: (
                          <InputAdornment position="start">
                            <LockOutlinedIcon sx={{ color: '#64748B' }} />
                          </InputAdornment>
                        ),
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" sx={{ color: '#64748B' }}>
                              {showPassword ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                          </InputAdornment>
                        )
                      }
                    }}
                    sx={{ ...sharedFieldSx, mb: 3 }}
                  />
                </>
              );
            })()}

            <Button
              type="submit"
              fullWidth
              size="large"
              disabled={loading}
              sx={{
                py: 1.5,
                bgcolor: activeColor,
                color: isCeo ? '#0B1120' : '#FFFFFF',
                fontWeight: 800,
                fontSize: '1rem',
                borderRadius: 2,
                textTransform: 'none',
                boxShadow: `0 4px 20px ${activeColor}44`,
                '&:hover': { bgcolor: activeHover }
              }}
            >
              {loading ? (
                <CircularProgress size={26} sx={{ color: isCeo ? '#0B1120' : '#FFFFFF' }} />
              ) : isCeo ? (
                'Access Director Command Center'
              ) : (
                'Enter Agent Workspace'
              )}
            </Button>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default Login;
