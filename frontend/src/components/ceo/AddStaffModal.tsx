import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  Typography,
  IconButton,
  CircularProgress,
  InputAdornment,
  Alert
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import PersonIcon from '@mui/icons-material/Person';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import { UserRole } from '../../types/auth.types';
import { createUserApi } from '../../services/userService';

interface AddStaffModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: (msg: string) => void;
}

interface StaffFormState {
  name: string;
  email: string;
  password: string;
  phone: string;
  branch: string;
  role: UserRole;
}

const inputSx = {
  '& .MuiOutlinedInput-root': {
    bgcolor: '#0F172A',
    color: '#F1F5F9',
    borderRadius: 1.5,
    '& fieldset': { borderColor: '#334155' },
    '&:hover fieldset': { borderColor: '#475569' },
    '&.Mui-focused fieldset': { borderColor: '#2563EB' }
  },
  '& .MuiInputLabel-root': { color: '#94A3B8' },
  '& .MuiInputLabel-root.Mui-focused': { color: '#38BDF8' },
  '& input:-webkit-autofill, & input:-webkit-autofill:hover, & input:-webkit-autofill:focus, & input:-webkit-autofill:active': {
    WebkitBoxShadow: '0 0 0 1000px #0F172A inset',
    WebkitTextFillColor: '#F1F5F9',
    caretColor: '#F1F5F9',
    borderRadius: '6px',
    transition: 'background-color 5000s ease-in-out 0s'
  }
};

const DEFAULT_BRANCH = 'Sector C Commercial, Bahria Town Lahore';

const INITIAL_FORM: StaffFormState = {
  name: '',
  email: '',
  password: '',
  phone: '',
  branch: '',
  role: 'user'
};

const AddStaffModal: React.FC<AddStaffModalProps> = ({ open, onClose, onSuccess }) => {
  const [form, setForm] = useState<StaffFormState>(INITIAL_FORM);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [errors, setErrors] = useState<Partial<Record<keyof StaffFormState, string>>>({});
  const [serverError, setServerError] = useState<string>('');

  const handleClose = () => {
    setForm(INITIAL_FORM);
    setErrors({});
    setServerError('');
    setLoading(false);
    onClose();
  };

  const handleChange = (field: keyof StaffFormState) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
    if (serverError) setServerError('');
  };

  const validate = () => {
    const newErrors: Partial<Record<keyof StaffFormState, string>> = {};
    if (!form.name.trim()) newErrors.name = 'Full name is required';
    if (!form.email.trim()) newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      newErrors.email = 'Enter a valid email address';
    if (!form.password) newErrors.password = 'Password is required';
    else if (form.password.length < 6) newErrors.password = 'Minimum 6 characters required';
    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    setServerError('');

    try {
      const res = await createUserApi({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        role: form.role,
        phone: form.phone.trim() || '',
        branch: form.branch.trim() || DEFAULT_BRANCH
      });

      if (res.success) {
        if (onSuccess) onSuccess(`Staff member "${form.name.trim()}" added successfully.`);
        handleClose();
      }
    } catch (err: unknown) {
      const error = err as { response?: { status?: number; data?: { message?: string; error?: string } }; message?: string };
      const backendMsg = error.response?.data?.message || error.response?.data?.error;
      const fallbackMsg =
        error.response?.status === 500 && !backendMsg
          ? 'Backend server is not responding. Make sure backend (port 5000) is running.'
          : error.message || 'Failed to create staff member. Try again.';
      setServerError(backendMsg || fallbackMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            bgcolor: '#1E293B',
            color: '#F8FAFC',
            borderRadius: 2.5,
            border: '1px solid #334155'
          }
        }
      }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          px: 3,
          py: 2.25,
          borderBottom: '1px solid #334155',
          bgcolor: '#111827'
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box sx={{ p: 1, borderRadius: 1.5, bgcolor: 'rgba(37, 99, 235, 0.15)', color: '#60A5FA', display: 'flex' }}>
            <PersonAddIcon fontSize="small" />
          </Box>
          <Box>
            <Typography variant="subtitle1" sx={{ color: '#F8FAFC', lineHeight: 1.2, fontWeight: 700 }}>
              Add New Staff Member
            </Typography>
            <Typography variant="caption" sx={{ color: '#64748B' }}>
              Create login credentials and assign CRM permissions
            </Typography>
          </Box>
        </Box>
        <IconButton size="small" onClick={handleClose} sx={{ color: '#64748B', '&:hover': { color: '#F8FAFC' } }}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <form onSubmit={handleSubmit} autoComplete="off">
        <DialogContent sx={{ px: 3, pt: 3.5, pb: 2.5 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            {serverError && (
              <Alert
                severity="error"
                sx={{
                  bgcolor: 'rgba(239,68,68,0.1)',
                  color: '#FCA5A5',
                  border: '1px solid rgba(239,68,68,0.3)',
                  '& .MuiAlert-icon': { color: '#F87171' }
                }}
              >
                {serverError}
              </Alert>
            )}

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
              <TextField
                label="Full Name *"
                value={form.name}
                onChange={handleChange('name')}
                error={!!errors.name}
                helperText={errors.name}
                fullWidth
                size="small"
                placeholder="e.g. Khurram Abbas"
                sx={inputSx}
              />

              <TextField
                label="Phone Number"
                value={form.phone}
                onChange={handleChange('phone')}
                fullWidth
                size="small"
                placeholder="0300-1234567"
                sx={inputSx}
              />
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
              <TextField
                label="Official Email *"
                value={form.email}
                onChange={handleChange('email')}
                error={!!errors.email}
                helperText={errors.email}
                fullWidth
                size="small"
                placeholder="name@bahriaestate.pk"
                autoComplete="off"
                sx={inputSx}
              />

              <TextField
                label="Set Password *"
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={handleChange('password')}
                error={!!errors.password}
                helperText={errors.password || 'Min 6 characters'}
                fullWidth
                size="small"
                placeholder="Enter password"
                autoComplete="new-password"
                sx={inputSx}
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton size="small" onClick={() => setShowPassword((v) => !v)} sx={{ color: '#64748B' }} edge="end">
                          {showPassword ? <VisibilityOffIcon sx={{ fontSize: 18 }} /> : <VisibilityIcon sx={{ fontSize: 18 }} />}
                        </IconButton>
                      </InputAdornment>
                    )
                  }
                }}
              />
            </Box>

            <TextField
              label="Branch / Office Location"
              value={form.branch}
              onChange={handleChange('branch')}
              fullWidth
              size="small"
              placeholder={`e.g. ${DEFAULT_BRANCH}`}
              sx={inputSx}
            />

            <Box>
              <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block', mb: 1, fontWeight: 600 }}>
                SELECT ACCOUNT ROLE
              </Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
                <Box
                  onClick={() => setForm((prev) => ({ ...prev, role: 'user' }))}
                  sx={{
                    p: 1.75,
                    borderRadius: 2,
                    cursor: 'pointer',
                    bgcolor: form.role === 'user' ? 'rgba(37, 99, 235, 0.12)' : '#0F172A',
                    border: form.role === 'user' ? '1.5px solid #2563EB' : '1px solid #334155',
                    transition: 'all 0.15s'
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                    <PersonIcon sx={{ fontSize: 18, color: form.role === 'user' ? '#60A5FA' : '#64748B' }} />
                    <Typography variant="body2" sx={{ color: '#F8FAFC', fontWeight: 700 }}>
                      Sales Agent
                    </Typography>
                  </Box>
                  <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block', lineHeight: 1.4 }}>
                    Access only their own assigned leads & email outreach.
                  </Typography>
                </Box>

                <Box
                  onClick={() => setForm((prev) => ({ ...prev, role: 'admin' }))}
                  sx={{
                    p: 1.75,
                    borderRadius: 2,
                    cursor: 'pointer',
                    bgcolor: form.role === 'admin' ? 'rgba(124, 58, 237, 0.12)' : '#0F172A',
                    border: form.role === 'admin' ? '1.5px solid #7C3AED' : '1px solid #334155',
                    transition: 'all 0.15s'
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                    <AdminPanelSettingsIcon sx={{ fontSize: 18, color: form.role === 'admin' ? '#A78BFA' : '#64748B' }} />
                    <Typography variant="body2" sx={{ color: '#F8FAFC', fontWeight: 700 }}>
                      Director / Admin
                    </Typography>
                  </Box>
                  <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block', lineHeight: 1.4 }}>
                    Full access to all leads, CSV files & staff accounts.
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid #334155', bgcolor: '#111827', gap: 1 }}>
          <Button onClick={handleClose} disabled={loading} sx={{ color: '#94A3B8', textTransform: 'none', fontWeight: 500 }}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <PersonAddIcon />}
            sx={{
              bgcolor: '#2563EB',
              textTransform: 'none',
              fontWeight: 600,
              borderRadius: 1.5,
              px: 3,
              '&:hover': { bgcolor: '#1D4ED8' }
            }}
          >
            {loading ? 'Creating...' : 'Create Account'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default AddStaffModal;
