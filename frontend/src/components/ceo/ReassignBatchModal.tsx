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
import { CsvBatch } from '../../types/batch.types';
import { AgentOption } from '../../types/user.types';
import { reassignCsvBatchApi } from '../../services/batchService';

interface ReassignBatchModalProps {
  open: boolean;
  onClose: () => void;
  batch: CsvBatch | null;
  agents: AgentOption[];
  onSuccess: (msg: string) => void;
}

const ReassignBatchModal: React.FC<ReassignBatchModalProps> = ({ open, onClose, batch, agents = [], onSuccess }) => {
  const [selectedAgentId, setSelectedAgentId] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const handleReassign = async () => {
    if (!batch) return;
    if (!selectedAgentId) {
      setErrorMsg('Please select a target agent.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const res = await reassignCsvBatchApi(batch._id, selectedAgentId);
      if (res.success) {
        onSuccess(res.message || 'Batch reassigned successfully!');
        onClose();
      }
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setErrorMsg(error.response?.data?.message || 'Failed to reassign batch.');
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
        Reassign Entire CSV File
      </DialogTitle>

      <DialogContent dividers sx={{ borderColor: '#334155' }}>
        {errorMsg && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {errorMsg}
          </Alert>
        )}

        <Box sx={{ mb: 2.5, bgcolor: '#0F172A', p: 2, borderRadius: 1.5, border: '1px solid #334155' }}>
          <Typography variant="body2" sx={{ color: '#94A3B8' }}>
            File Name:{' '}
            <strong style={{ color: '#F8FAFC' }}>{batch?.fileName}</strong>
          </Typography>
          <Typography variant="body2" sx={{ color: '#94A3B8', mt: 0.5 }}>
            Total Leads in Batch:{' '}
            <strong style={{ color: '#38BDF8' }}>{batch?.totalLeads} leads</strong>
          </Typography>
          <Typography variant="body2" sx={{ color: '#94A3B8', mt: 0.5 }}>
            Current Assigned Owner:{' '}
            <strong style={{ color: '#FCD34D' }}>{batch?.assignedToName}</strong>
          </Typography>
        </Box>

        <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block', mb: 1.5 }}>
          All {batch?.totalLeads} leads inside this CSV will be automatically transferred to the selected agent.
        </Typography>

        <TextField
          select
          fullWidth
          size="small"
          label="Select Target Staff Agent"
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
          {loading ? <CircularProgress size={20} color="inherit" /> : 'Transfer All Leads'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ReassignBatchModal;
