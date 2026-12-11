import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Box,
  Alert,
  CircularProgress
} from '@mui/material';
import { Lead, LeadStatus } from '../../types/lead.types';
import { createLeadApi, updateLeadApi } from '../../services/leadService';
import { BAHRIA_SECTORS, LEAD_STATUSES, PROPERTY_TYPES } from '../../utils/statusColors';

interface AgentLeadModalProps {
  open: boolean;
  onClose: () => void;
  lead: Lead | null;
  onSuccess: (msg: string) => void;
}

interface AgentLeadFormState {
  clientName: string;
  phone: string;
  email: string;
  propertyType: string;
  sector: string;
  budget: string | number;
  budgetUnit: 'Lakh' | 'Crore';
  status: LeadStatus;
  notes: string;
}

const inputStyle = {
  '& .MuiOutlinedInput-root': {
    bgcolor: '#0F172A',
    color: '#F8FAFC',
    '& fieldset': { borderColor: '#334155' },
    '&:hover fieldset': { borderColor: '#475569' },
    '&.Mui-focused fieldset': { borderColor: '#2563EB' }
  },
  '& .MuiInputLabel-root': { color: '#94A3B8' },
  '& .MuiSelect-icon': { color: '#94A3B8' }
};

const AgentLeadModal: React.FC<AgentLeadModalProps> = ({ open, onClose, lead, onSuccess }) => {
  const isEdit = Boolean(lead);

  const [formData, setFormData] = useState<AgentLeadFormState>({
    clientName: '',
    phone: '',
    email: '',
    propertyType: PROPERTY_TYPES[0],
    sector: BAHRIA_SECTORS[2],
    budget: '',
    budgetUnit: 'Crore',
    status: 'New Inquiry',
    notes: ''
  });

  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    if (lead) {
      setFormData({
        clientName: lead.clientName || '',
        phone: lead.phone || '',
        email: lead.email || '',
        propertyType: lead.propertyType || PROPERTY_TYPES[0],
        sector: lead.sector || BAHRIA_SECTORS[2],
        budget: lead.budget || '',
        budgetUnit: lead.budgetUnit || 'Crore',
        status: lead.status || 'New Inquiry',
        notes: lead.notes || ''
      });
    } else {
      setFormData({
        clientName: '',
        phone: '',
        email: '',
        propertyType: PROPERTY_TYPES[0],
        sector: BAHRIA_SECTORS[2],
        budget: '',
        budgetUnit: 'Crore',
        status: 'New Inquiry',
        notes: ''
      });
    }
    setErrorMsg('');
  }, [lead, open]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.clientName.trim() || !formData.phone.trim()) {
      setErrorMsg('Client name and phone number are required.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const payload = {
        ...formData,
        budget: Number(formData.budget) || 0
      };

      const res =
        isEdit && lead ? await updateLeadApi(lead._id, payload) : await createLeadApi(payload);

      if (res.success) {
        onSuccess(isEdit ? 'Lead updated successfully!' : 'New lead added to your pipeline!');
        onClose();
      }
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setErrorMsg(error.response?.data?.message || 'Failed to save lead. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            bgcolor: '#1E293B',
            color: '#F8FAFC',
            borderRadius: 2,
            border: '1px solid #334155'
          }
        }
      }}
    >
      <DialogTitle sx={{ fontWeight: 700, borderBottom: '1px solid #334155' }}>
        {isEdit ? 'Edit My Lead' : 'Add New Client Lead'}
      </DialogTitle>

      <form onSubmit={handleSubmit}>
        <DialogContent sx={{ pt: 2.5 }}>
          {errorMsg && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {errorMsg}
            </Alert>
          )}

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
              <TextField
                label="Client Full Name *"
                name="clientName"
                value={formData.clientName}
                onChange={handleChange}
                size="small"
                fullWidth
                sx={inputStyle}
              />
              <TextField
                label="Phone Number *"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                size="small"
                placeholder="0300-1234567"
                fullWidth
                sx={inputStyle}
              />
            </Box>

            <TextField
              label="Email Address (for Outreach)"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              size="small"
              placeholder="client@gmail.com"
              fullWidth
              sx={inputStyle}
            />

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
              <TextField
                select
                label="Property Type"
                name="propertyType"
                value={formData.propertyType}
                onChange={handleChange}
                size="small"
                fullWidth
                sx={inputStyle}
              >
                {PROPERTY_TYPES.map((type) => (
                  <MenuItem key={type} value={type}>
                    {type}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                select
                label="Bahria Sector / Block"
                name="sector"
                value={formData.sector}
                onChange={handleChange}
                size="small"
                fullWidth
                sx={inputStyle}
              >
                {BAHRIA_SECTORS.map((sec) => (
                  <MenuItem key={sec} value={sec}>
                    {sec}
                  </MenuItem>
                ))}
              </TextField>
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' }, gap: 2 }}>
              <TextField
                label="Budget"
                name="budget"
                type="number"
                value={formData.budget}
                onChange={handleChange}
                size="small"
                fullWidth
                sx={inputStyle}
              />

              <TextField
                select
                label="Unit"
                name="budgetUnit"
                value={formData.budgetUnit}
                onChange={handleChange}
                size="small"
                fullWidth
                sx={inputStyle}
              >
                <MenuItem value="Lakh">Lakh</MenuItem>
                <MenuItem value="Crore">Crore</MenuItem>
              </TextField>

              <TextField
                select
                label="Pipeline Status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                size="small"
                fullWidth
                sx={inputStyle}
              >
                {LEAD_STATUSES.map((st) => (
                  <MenuItem key={st} value={st}>
                    {st}
                  </MenuItem>
                ))}
              </TextField>
            </Box>

            <TextField
              label="Call Notes / Client Requirements"
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              multiline
              rows={3}
              size="small"
              fullWidth
              sx={inputStyle}
            />
          </Box>
        </DialogContent>

        <DialogActions sx={{ p: 2, borderTop: '1px solid #334155' }}>
          <Button onClick={onClose} sx={{ color: '#94A3B8', textTransform: 'none' }}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            sx={{
              bgcolor: '#2563EB',
              textTransform: 'none',
              fontWeight: 600,
              '&:hover': { bgcolor: '#1D4ED8' }
            }}
          >
            {loading ? <CircularProgress size={20} color="inherit" /> : isEdit ? 'Save Changes' : 'Add Lead'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default AgentLeadModal;
