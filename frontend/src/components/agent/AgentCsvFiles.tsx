import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  IconButton,
  Tooltip,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Skeleton
} from '@mui/material';
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
import DeleteIcon from '@mui/icons-material/Delete';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';
import { CsvBatch } from '../../types/batch.types';
import { useCsvBatches } from '../../hooks/useCsvBatches';

interface AgentCsvFilesProps {
  onUploadClick: () => void;
}

const AgentCsvFiles: React.FC<AgentCsvFilesProps> = ({ onUploadClick }) => {
  const { batches, loading, deleteBatch } = useCsvBatches(false);

  const [deleteTarget, setDeleteTarget] = useState<CsvBatch | null>(null);
  const [deleteLoading, setDeleteLoading] = useState<boolean>(false);
  const [toast, setToast] = useState<string>('');

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      const res = await deleteBatch(deleteTarget._id);
      if (res.success) {
        setDeleteTarget(null);
        setToast('CSV file removed from your workspace.');
        setTimeout(() => setToast(''), 3000);
      }
    } catch (err) {
      console.error('Delete failed:', err);
    } finally {
      setDeleteLoading(false);
    }
  };

  const SkeletonRows = () => (
    <>
      {[1, 2, 3].map((i) => (
        <TableRow key={i}>
          {[1, 2, 3, 4, 5].map((j) => (
            <TableCell key={j} sx={{ borderColor: '#1E293B' }}>
              <Skeleton variant="text" sx={{ bgcolor: '#1E293B' }} />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h6" sx={{ color: '#F8FAFC', fontWeight: 700 }}>
            My CSV Files
          </Typography>
          <Typography variant="caption" sx={{ color: '#475569' }}>
            CSV files assigned to your account or uploaded by you
          </Typography>
        </Box>
        <Button
          variant="outlined"
          size="small"
          startIcon={<InsertDriveFileOutlinedIcon />}
          onClick={onUploadClick}
          sx={{
            borderColor: '#334155',
            color: '#CBD5E1',
            textTransform: 'none',
            fontWeight: 600,
            borderRadius: 1.5,
            '&:hover': { borderColor: '#2563EB', color: '#60A5FA' }
          }}
        >
          Import New CSV
        </Button>
      </Box>

      {toast && (
        <Box
          sx={{
            p: 1.5,
            mb: 2,
            bgcolor: 'rgba(34, 197, 94, 0.1)',
            border: '1px solid rgba(34, 197, 94, 0.3)',
            borderRadius: 1.5
          }}
        >
          <Typography variant="body2" sx={{ color: '#4ADE80' }}>
            {toast}
          </Typography>
        </Box>
      )}

      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        <Paper
          elevation={0}
          sx={{ flex: 1, minWidth: 160, p: 2.5, bgcolor: '#111827', border: '1px solid #1E293B', borderRadius: 2 }}
        >
          <Typography variant="h4" sx={{ color: '#38BDF8', fontWeight: 700 }}>
            {loading ? '—' : batches.length}
          </Typography>
          <Typography variant="body2" sx={{ color: '#CBD5E1', mt: 0.5, fontWeight: 600 }}>
            Total Files
          </Typography>
          <Typography variant="caption" sx={{ color: '#475569' }}>
            Assigned to your account
          </Typography>
        </Paper>
        <Paper
          elevation={0}
          sx={{ flex: 1, minWidth: 160, p: 2.5, bgcolor: '#111827', border: '1px solid #1E293B', borderRadius: 2 }}
        >
          <Typography variant="h4" sx={{ color: '#4ADE80', fontWeight: 700 }}>
            {loading ? '—' : batches.reduce((sum, b) => sum + (b.totalLeads || 0), 0)}
          </Typography>
          <Typography variant="body2" sx={{ color: '#CBD5E1', mt: 0.5, fontWeight: 600 }}>
            Total Leads
          </Typography>
          <Typography variant="caption" sx={{ color: '#475569' }}>
            Across all your files
          </Typography>
        </Paper>
      </Box>

      <Paper elevation={0} sx={{ bgcolor: '#111827', border: '1px solid #1E293B', borderRadius: 2, overflow: 'hidden' }}>
        <Box sx={{ px: 3, py: 2, borderBottom: '1px solid #1E293B', display: 'flex', alignItems: 'center', gap: 1 }}>
          <FolderOpenIcon sx={{ fontSize: 18, color: '#38BDF8' }} />
          <Typography variant="body2" sx={{ color: '#94A3B8', fontWeight: 600 }}>
            {batches.length} CSV File{batches.length !== 1 ? 's' : ''} in Your Workspace
          </Typography>
        </Box>

        <Box sx={{ overflowX: 'auto' }}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: '#0F172A' }}>
                {['File Name', 'Upload Date', 'Total Leads', 'Assigned By', 'Actions'].map((col) => (
                  <TableCell
                    key={col}
                    sx={{
                      color: '#475569',
                      fontWeight: 600,
                      fontSize: '0.7rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.08em',
                      borderColor: '#1E293B',
                      py: 1.5
                    }}
                  >
                    {col}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <SkeletonRows />
              ) : batches.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ borderColor: '#1E293B', py: 6 }}>
                    <Typography variant="body2" sx={{ color: '#475569' }}>
                      No CSV files assigned to your account yet. Import a CSV or ask your CEO to assign one.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                batches.map((batch) => (
                  <TableRow
                    key={batch._id}
                    sx={{ '&:hover': { bgcolor: 'rgba(255,255,255,0.02)' }, transition: 'background 0.15s' }}
                  >
                    <TableCell sx={{ borderColor: '#1E293B', py: 1.5 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <InsertDriveFileOutlinedIcon sx={{ color: '#38BDF8', fontSize: 20 }} />
                        <Typography variant="body2" sx={{ color: '#F1F5F9', fontWeight: 600 }}>
                          {batch.fileName}
                        </Typography>
                      </Box>
                    </TableCell>

                    <TableCell sx={{ borderColor: '#1E293B' }}>
                      <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                        {new Date(batch.createdAt).toLocaleDateString('en-PK', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </Typography>
                    </TableCell>

                    <TableCell sx={{ borderColor: '#1E293B' }}>
                      <Chip
                        label={`${batch.totalLeads} Leads`}
                        size="small"
                        sx={{
                          bgcolor: 'rgba(56, 189, 248, 0.1)',
                          color: '#38BDF8',
                          border: '1px solid rgba(56, 189, 248, 0.3)',
                          fontWeight: 600,
                          fontSize: '0.72rem'
                        }}
                      />
                    </TableCell>

                    <TableCell sx={{ borderColor: '#1E293B' }}>
                      <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                        {batch.uploadedByName || 'CEO Office'}
                      </Typography>
                    </TableCell>

                    <TableCell sx={{ borderColor: '#1E293B' }}>
                      <Tooltip title="Remove from my workspace" placement="top">
                        <IconButton
                          size="small"
                          onClick={() => setDeleteTarget(batch)}
                          sx={{ color: '#475569', '&:hover': { color: '#F87171', bgcolor: 'rgba(239,68,68,0.08)' } }}
                        >
                          <DeleteIcon sx={{ fontSize: 17 }} />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Box>
      </Paper>

      <Dialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        slotProps={{
          paper: {
            sx: { bgcolor: '#1E293B', color: '#F8FAFC', borderRadius: 2, border: '1px solid #334155' }
          }
        }}
      >
        <DialogTitle sx={{ color: '#F8FAFC', fontWeight: 600 }}>Remove CSV File</DialogTitle>
        <DialogContent dividers sx={{ borderColor: '#334155' }}>
          <Typography variant="body2" sx={{ color: '#94A3B8' }}>
            Are you sure you want to remove{' '}
            <strong style={{ color: '#F8FAFC' }}>{deleteTarget?.fileName}</strong> from your workspace?
          </Typography>
          <Box
            sx={{
              mt: 2,
              p: 1.5,
              bgcolor: 'rgba(245,158,11,0.08)',
              border: '1px solid rgba(245,158,11,0.3)',
              borderRadius: 1.5
            }}
          >
            <Typography variant="caption" sx={{ color: '#FBBF24' }}>
              Note: The leads inside this file will remain in the system. Your CEO will see a notification that you removed this file.
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDeleteTarget(null)} sx={{ color: '#94A3B8', textTransform: 'none' }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleConfirmDelete}
            disabled={deleteLoading}
            sx={{ textTransform: 'none', fontWeight: 600 }}
          >
            {deleteLoading ? <CircularProgress size={20} color="inherit" /> : 'Remove File'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AgentCsvFiles;
