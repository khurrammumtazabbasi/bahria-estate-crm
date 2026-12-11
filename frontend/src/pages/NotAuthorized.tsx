import React from 'react';
import { Box, Typography, Button, Paper } from '@mui/material';
import BlockIcon from '@mui/icons-material/Block';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NotAuthorized: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: '#0B1120',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 3
      }}
    >
      <Paper
        elevation={6}
        sx={{
          p: 5,
          maxWidth: 480,
          textAlign: 'center',
          bgcolor: '#1E293B',
          borderRadius: 3,
          border: '1px solid rgba(239, 68, 68, 0.3)',
          color: '#F8FAFC'
        }}
      >
        <BlockIcon sx={{ fontSize: 64, color: '#EF4444', mb: 2 }} />
        <Typography variant="h5" gutterBottom sx={{ color: '#F87171', fontWeight: 'bold' }}>
          403 — Access Forbidden
        </Typography>
        <Typography variant="body1" sx={{ color: '#94A3B8', mb: 3 }}>
          This command portal is strictly restricted to <strong>Director / CEO</strong> accounts.
          You are currently logged in as <strong>{user?.name || 'Sales Agent'}</strong>.
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
          <Button
            variant="contained"
            onClick={() => navigate('/agent/dashboard')}
            sx={{
              bgcolor: '#10B981',
              '&:hover': { bgcolor: '#059669' },
              textTransform: 'none',
              fontWeight: 600
            }}
          >
            Go to My Agent Workspace
          </Button>
          <Button
            variant="outlined"
            onClick={() => logout('manual')}
            sx={{
              borderColor: '#64748B',
              color: '#CBD5E1',
              '&:hover': { borderColor: '#94A3B8' },
              textTransform: 'none'
            }}
          >
            Logout
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default NotAuthorized;
