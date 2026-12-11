import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Typography,
  Box,
  Alert,
  CircularProgress
} from '@mui/material';
import { Lead } from '../../types/lead.types';
import { AgentOption } from '../../types/user.types';
import { reassignLeadApi } from '../../services/leadService';

interface ReassignModalProps {
  open: boolean;
  onClose: () => void;
  lead: Lead | null;
  agents: AgentOption[];
  onSuccess: (msg: string) => void;
}

const ReassignModal: React.FC<ReassignModalProps> = ({ open, onClose, lead, agents = [], onSuccess }) => {
  const [selectedAgentId, setSelectedAgentId] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const handleReassign = async () => {
    if (!lead) return;
    if (!selectedAgentId) {
      setErrorMsg('Please select a target agent.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const res = await reassignLeadApi(lead._id, selectedAgentId);
      if (res.success) {
        onSuccess(res.message || 'Lead reassigned successfully.');
        onClose();
      }
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setErrorMsg(error.response?.data?.message || 'Failed to reassign lead.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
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
      <DialogTitle sx={{ color: '#F8FAFC', fontWeight: 700, fontSize: '1.1rem' }}>
        Reassign Property Lead
      </DialogTitle>

      <DialogContent dividers sx={{ borderColor: '#334155' }}>
        {errorMsg && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {errorMsg}
          </Alert>
        )}

        <Box sx={{ mb: 2.5, bgcolor: '#0F172A', p: 2, borderRadius: 1.5, border: '1px solid #334155' }}>
          <Typography variant="body2" sx={{ color: '#94A3B8' }}>
            Client Name:{' '}
            <strong style={{ color: '#F8FAFC' }}>{lead?.clientName}</strong>
          </Typography>
          <Typography variant="body2" sx={{ color: '#94A3B8', mt: 0.5 }}>
            Property:{' '}
            <strong style={{ color: '#F8FAFC' }}>{lead?.propertyType} ({lead?.sector})</strong>
          </Typography>
          <Typography variant="body2" sx={{ color: '#94A3B8', mt: 0.5 }}>
            Current Assigned Owner:{' '}
            <strong style={{ color: '#FCD34D' }}>{lead?.ownerName || 'Unassigned'}</strong>
          </Typography>
        </Box>

        <TextField
          select
          fullWidth
          size="small"
          label="Select New Staff Agent"
          value={selectedAgentId}
          onChange={(e) => setSelectedAgentId(e.target.value)}
          sx={{
            '& .MuiOutlinedInput-root': {
              bgcolor: '#0F172A',
              color: '#F8FAFC',
              borderRadius: 1.5,
              '& fieldset': { borderColor: '#475569' }
            },
            '& .MuiInputLabel-root': { color: '#94A3B8' }
          }}
        >
          {agents.map((agent) => (
            <MenuItem key={agent._id} value={agent._id}>
              {agent.name} {agent.role === 'admin' ? '(CEO Office Pool)' : '(Sales Agent)'}
            </MenuItem>
          ))}
        </TextField>
      </DialogContent>

      <DialogActions sx={{ p: 2, borderColor: '#334155' }}>
        <Button onClick={onClose} sx={{ color: '#94A3B8', textTransform: 'none' }}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleReassign}
          disabled={loading}
          sx={{
            bgcolor: '#2563EB',
            color: '#FFFFFF',
            fontWeight: 600,
            textTransform: 'none',
            '&:hover': { bgcolor: '#1D4ED8' }
          }}
        >
          {loading ? <CircularProgress size={20} color="inherit" /> : 'Confirm Transfer'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ReassignModal;
