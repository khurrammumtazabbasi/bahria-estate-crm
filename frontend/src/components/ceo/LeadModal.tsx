import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Grid,
  Alert,
  CircularProgress
} from '@mui/material';
import { Lead, LeadStatus } from '../../types/lead.types';
import { AgentOption } from '../../types/user.types';
import { createLeadApi, updateLeadApi } from '../../services/leadService';
import { BAHRIA_SECTORS, LEAD_STATUSES, PROPERTY_TYPES } from '../../utils/statusColors';

interface LeadModalProps {
  open: boolean;
  onClose: () => void;
  lead: Lead | null;
  agents: AgentOption[];
  onSuccess: (msg: string) => void;
}

interface LeadFormState {
  clientName: string;
  phone: string;
  email: string;
  propertyType: string;
  sector: string;
  budget: string | number;
  budgetUnit: 'Lakh' | 'Crore';
  status: LeadStatus;
  assignedTo: string;
  notes: string;
}

const fieldSx = {
  '& .MuiOutlinedInput-root': {
    bgcolor: '#0F172A',
    color: '#F8FAFC',
    borderRadius: 1.5,
    '& fieldset': { borderColor: '#475569' }
  },
  '& .MuiInputLabel-root': { color: '#94A3B8' }
};

const LeadModal: React.FC<LeadModalProps> = ({ open, onClose, lead, agents = [], onSuccess }) => {
  const isEdit = Boolean(lead);

  const [formData, setFormData] = useState<LeadFormState>({
    clientName: '',
    phone: '',
    email: '',
    propertyType: PROPERTY_TYPES[0],
    sector: BAHRIA_SECTORS[2],
    budget: '',
    budgetUnit: 'Crore',
    status: 'New Inquiry',
    assignedTo: '',
    notes: ''
  });

  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    if (lead) {
      const ownerId = typeof lead.owner === 'object' ? lead.owner._id : lead.owner;
      setFormData({
        clientName: lead.clientName || '',
        phone: lead.phone || '',
        email: lead.email || '',
        propertyType: lead.propertyType || PROPERTY_TYPES[0],
        sector: lead.sector || BAHRIA_SECTORS[2],
        budget: lead.budget || '',
        budgetUnit: lead.budgetUnit || 'Crore',
        status: lead.status || 'New Inquiry',
        assignedTo: ownerId || '',
        notes: lead.notes || ''
      });
    } else {
      setFormData({
        clientName: '',
        phone: '',
        email: '',
        propertyType: PROPERTY_TYPES[0],
        sector: 'Sector C',
        budget: '',
        budgetUnit: 'Crore',
        status: 'New Inquiry',
        assignedTo: '',
        notes: ''
      });
    }
    setErrorMsg('');
  }, [lead, open]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.clientName.trim() || !formData.phone.trim() || !formData.budget) {
      setErrorMsg('Client Name, Phone number, and Budget are required.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const payload = {
        ...formData,
        budget: Number(formData.budget) || 0
      };

      if (isEdit && lead) {
        const res = await updateLeadApi(lead._id, payload);
        if (res.success) {
          onSuccess('Record updated successfully.');
          onClose();
        }
      } else {
        const res = await createLeadApi(payload);
        if (res.success) {
          onSuccess('New property lead registered successfully.');
          onClose();
        }
      }
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setErrorMsg(error.response?.data?.message || 'Failed to save record.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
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
      <DialogTitle sx={{ color: '#F8FAFC', fontWeight: 700, fontSize: '1.15rem' }}>
        {isEdit ? 'Edit Property Lead' : 'Register New Property Inquiry'}
      </DialogTitle>

      <form onSubmit={handleSubmit}>
        <DialogContent dividers sx={{ borderColor: '#334155' }}>
          {errorMsg && (
            <Alert severity="error" sx={{ mb: 2.5 }}>
              {errorMsg}
            </Alert>
          )}

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                label="Client Full Name *"
                name="clientName"
                value={formData.clientName}
                onChange={handleChange}
                sx={fieldSx}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                label="Phone / Mobile Number *"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="03001234567"
                sx={fieldSx}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                label="Email Address"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                sx={fieldSx}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Property Type *"
                name="propertyType"
                value={formData.propertyType}
                onChange={handleChange}
                sx={fieldSx}
              >
                {PROPERTY_TYPES.map((pt) => (
                  <MenuItem key={pt} value={pt}>
                    {pt}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Bahria Town Sector / Block *"
                name="sector"
                value={formData.sector}
                onChange={handleChange}
                sx={fieldSx}
              >
                {BAHRIA_SECTORS.map((sec) => (
                  <MenuItem key={sec} value={sec}>
                    {sec}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                size="small"
                label="Budget Amount *"
                name="budget"
                type="number"
                value={formData.budget}
                onChange={handleChange}
                placeholder="e.g. 3.4"
                sx={fieldSx}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 2 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Unit"
                name="budgetUnit"
                value={formData.budgetUnit}
                onChange={handleChange}
                sx={fieldSx}
              >
                <MenuItem value="Crore">Crore</MenuItem>
                <MenuItem value="Lakh">Lakh</MenuItem>
              </TextField>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                sx={fieldSx}
              >
                {LEAD_STATUSES.map((st) => (
                  <MenuItem key={st} value={st}>
                    {st}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Assigned Agent"
                name="assignedTo"
                value={formData.assignedTo}
                onChange={handleChange}
                sx={fieldSx}
              >
                <MenuItem value="">Unassigned (Office Pool)</MenuItem>
                {agents.map((ag) => (
                  <MenuItem key={ag._id} value={ag._id}>
                    {ag.name} ({ag.role === 'admin' ? 'CEO' : 'Agent'})
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Client Preferences & Notes"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                placeholder="Corner plot, park facing preference, ready for token..."
                sx={fieldSx}
              />
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions sx={{ p: 2, borderColor: '#334155' }}>
          <Button onClick={onClose} sx={{ color: '#94A3B8', textTransform: 'none' }}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            sx={{
              bgcolor: '#2563EB',
              color: '#FFFFFF',
              fontWeight: 600,
              textTransform: 'none',
              '&:hover': { bgcolor: '#1D4ED8' }
            }}
          >
            {loading ? <CircularProgress size={20} color="inherit" /> : isEdit ? 'Save Changes' : 'Create Record'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default LeadModal;
