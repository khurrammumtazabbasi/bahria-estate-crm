import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
  Grid,
  CircularProgress,
  Tooltip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import PersonIcon from '@mui/icons-material/Person';
import DeleteIcon from '@mui/icons-material/Delete';
import { CsvBatch } from '../../types/batch.types';
import { AgentOption } from '../../types/user.types';
import { useCsvBatches } from '../../hooks/useCsvBatches';
import ReassignBatchModal from './ReassignBatchModal';

interface CsvBatchesViewProps {
  agents: AgentOption[];
  onOpenUploadModal: () => void;
  onBatchDeleted?: (msg?: string) => void;
}

const CsvBatchesView: React.FC<CsvBatchesViewProps> = ({ agents = [], onOpenUploadModal, onBatchDeleted }) => {
  const { batches, batchStats, loading, fetchBatchData, deleteBatch } = useCsvBatches(true);

  const [selectedBatch, setSelectedBatch] = useState<CsvBatch | null>(null);
  const [reassignOpen, setReassignOpen] = useState<boolean>(false);
  const [deleteTarget, setDeleteTarget] = useState<CsvBatch | null>(null);
  const [deleteLoading, setDeleteLoading] = useState<boolean>(false);

  const handleOpenReassign = (batch: CsvBatch) => {
    setSelectedBatch(batch);
    setReassignOpen(true);
  };

  const handleReassignSuccess = () => {
    fetchBatchData();
    if (onBatchDeleted) onBatchDeleted();
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      const res = await deleteBatch(deleteTarget._id);
      if (res.success) {
        setDeleteTarget(null);
        fetchBatchData();
        if (onBatchDeleted) onBatchDeleted(res.message);
      }
    } catch (err) {
      console.error('Failed to delete CSV batch:', err);
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h6" sx={{ color: '#F8FAFC', fontWeight: 700 }}>
            CSV Batches & File Allocations
          </Typography>
          <Typography variant="body2" sx={{ color: '#94A3B8' }}>
            Track every imported spreadsheet, lead volumes, and staff assignments.
          </Typography>
        </Box>

        <Button
          variant="contained"
          size="small"
          startIcon={<CloudUploadOutlinedIcon />}
          onClick={onOpenUploadModal}
          sx={{
            bgcolor: '#2563EB',
            color: '#FFFFFF',
            fontWeight: 600,
            textTransform: 'none',
            borderRadius: 1.5,
            '&:hover': { bgcolor: '#1D4ED8' }
          }}
        >
          Upload New CSV File
        </Button>
      </Box>

      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Paper elevation={0} sx={{ p: 2.5, bgcolor: '#1E293B', borderRadius: 2, border: '1px solid #334155' }}>
            <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 600 }}>
              TOTAL CSV FILES UPLOADED
            </Typography>
            <Typography variant="h4" sx={{ color: '#F8FAFC', fontWeight: 700, mt: 0.5 }}>
              {loading ? <CircularProgress size={22} color="inherit" /> : batchStats?.totalFiles ?? 0}
            </Typography>
            <Typography variant="caption" sx={{ color: '#64748B' }}>
              Marketing campaigns ingested
            </Typography>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, sm: 4 }}>
          <Paper elevation={0} sx={{ p: 2.5, bgcolor: '#1E293B', borderRadius: 2, border: '1px solid #334155' }}>
            <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 600 }}>
              TOTAL INGESTED LEADS
            </Typography>
            <Typography variant="h4" sx={{ color: '#38BDF8', fontWeight: 700, mt: 0.5 }}>
              {loading ? <CircularProgress size={22} color="inherit" /> : batchStats?.totalLeads ?? 0}
            </Typography>
            <Typography variant="caption" sx={{ color: '#64748B' }}>
              Processed records across all files
            </Typography>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, sm: 4 }}>
          <Paper elevation={0} sx={{ p: 2.5, bgcolor: '#1E293B', borderRadius: 2, border: '1px solid #334155' }}>
            <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 600 }}>
              ACTIVE STAFF ALLOCATIONS
            </Typography>
            <Typography variant="h4" sx={{ color: '#34D399', fontWeight: 700, mt: 0.5 }}>
              {loading ? <CircularProgress size={22} color="inherit" /> : batchStats?.distribution?.length ?? 0}
            </Typography>
            <Typography variant="caption" sx={{ color: '#64748B' }}>
              Agents with active CSV batches
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          bgcolor: '#1E293B',
          borderRadius: 2,
          border: '1px solid #334155',
          mb: 3
        }}
      >
        <Typography variant="subtitle2" sx={{ color: '#F8FAFC', fontWeight: 700, mb: 1.5 }}>
          Staff CSV Allocation Breakdown
        </Typography>

        {loading ? (
          <CircularProgress size={20} sx={{ color: '#94A3B8' }} />
        ) : !batchStats?.distribution || batchStats.distribution.length === 0 ? (
          <Typography variant="body2" sx={{ color: '#64748B' }}>
            No CSV files have been imported yet. Use the "Upload New CSV File" button to get started.
          </Typography>
        ) : (
          <Grid container spacing={2}>
            {batchStats.distribution.map((dist, idx) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={idx}>
                <Box
                  sx={{
                    p: 2,
                    bgcolor: '#0F172A',
                    borderRadius: 1.5,
                    border: '1px solid #334155',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box sx={{ p: 1, bgcolor: '#1E293B', borderRadius: 1.5, color: '#38BDF8' }}>
                      <PersonIcon fontSize="small" />
                    </Box>
                    <Box>
                      <Typography variant="subtitle2" sx={{ color: '#F8FAFC', fontWeight: 600 }}>
                        {dist.agentName}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                        {dist.fileCount} {dist.fileCount === 1 ? 'file' : 'files'} assigned
                      </Typography>
                    </Box>
                  </Box>

                  <Chip
                    label={`${dist.totalLeads} Leads`}
                    size="small"
                    sx={{
                      bgcolor: '#1E293B',
                      color: '#F8FAFC',
                      border: '1px solid #475569',
                      fontWeight: 600,
                      fontSize: '0.75rem'
                    }}
                  />
                </Box>
              </Grid>
            ))}
          </Grid>
        )}
      </Paper>

      <TableContainer component={Paper} elevation={0} sx={{ bgcolor: '#1E293B', borderRadius: 2, border: '1px solid #334155' }}>
        <Table sx={{ minWidth: 700 }}>
          <TableHead sx={{ bgcolor: '#0F172A' }}>
            <TableRow>
              <TableCell sx={{ color: '#94A3B8', fontWeight: 600, fontSize: '0.75rem' }}>FILE NAME</TableCell>
              <TableCell sx={{ color: '#94A3B8', fontWeight: 600, fontSize: '0.75rem' }}>UPLOAD DATE</TableCell>
              <TableCell sx={{ color: '#94A3B8', fontWeight: 600, fontSize: '0.75rem' }}>TOTAL LEADS</TableCell>
              <TableCell sx={{ color: '#94A3B8', fontWeight: 600, fontSize: '0.75rem' }}>ASSIGNED OWNER</TableCell>
              <TableCell sx={{ color: '#94A3B8', fontWeight: 600, fontSize: '0.75rem' }}>UPLOADED BY</TableCell>
              <TableCell align="right" sx={{ color: '#94A3B8', fontWeight: 600, fontSize: '0.75rem' }}>ACTIONS</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                  <CircularProgress size={24} sx={{ color: '#94A3B8' }} />
                </TableCell>
              </TableRow>
            ) : batches.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 4, color: '#64748B' }}>
                  No CSV spreadsheets imported yet. Upload a CSV to view batches here.
                </TableCell>
              </TableRow>
            ) : (
              batches.map((batch) => (
                <TableRow key={batch._id} sx={{ '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.02)' }, borderBottom: '1px solid #334155' }}>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <InsertDriveFileOutlinedIcon sx={{ color: '#38BDF8', fontSize: 20 }} />
                      <Typography variant="body2" sx={{ color: '#F8FAFC', fontWeight: 600 }}>
                        {batch.fileName}
                      </Typography>
                    </Box>
                  </TableCell>

                  <TableCell sx={{ color: '#94A3B8', fontSize: '0.85rem' }}>
                    {new Date(batch.createdAt).toLocaleDateString('en-PK', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </TableCell>

                  <TableCell>
                    <Chip
                      label={`${batch.totalLeads} Records`}
                      size="small"
                      sx={{
                        bgcolor: 'rgba(56, 189, 248, 0.1)',
                        color: '#38BDF8',
                        border: '1px solid rgba(56, 189, 248, 0.3)',
                        fontWeight: 600,
                        fontSize: '0.75rem'
                      }}
                    />
                  </TableCell>

                  <TableCell>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                      <Chip
                        label={batch.assignedToName || 'Unassigned Pool'}
                        size="small"
                        sx={{ bgcolor: '#0F172A', color: '#F8FAFC', border: '1px solid #475569', fontWeight: 500 }}
                      />
                      {batch.deletedByAgent && (
                        <Chip
                          label={`Removed by ${batch.deletedByAgentName}`}
                          size="small"
                          sx={{
                            bgcolor: 'rgba(239,68,68,0.1)',
                            color: '#F87171',
                            border: '1px solid rgba(239,68,68,0.3)',
                            fontSize: '0.65rem',
                            fontWeight: 600,
                            height: 20
                          }}
                        />
                      )}
                    </Box>
                  </TableCell>

                  <TableCell sx={{ color: '#94A3B8', fontSize: '0.85rem' }}>
                    {batch.uploadedByName || 'CEO Office'}
                  </TableCell>

                  <TableCell align="right">
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 1 }}>
                      <Tooltip title="Reassign Entire File to Another Agent">
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<SwapHorizIcon />}
                          onClick={() => handleOpenReassign(batch)}
                          sx={{
                            borderColor: '#475569',
                            color: '#CBD5E1',
                            textTransform: 'none',
                            fontSize: '0.75rem',
                            '&:hover': { borderColor: '#38BDF8', color: '#38BDF8' }
                          }}
                        >
                          Reassign File
                        </Button>
                      </Tooltip>

                      <Tooltip title="Permanently Delete CSV & Its Leads">
                        <IconButton
                          size="small"
                          onClick={() => setDeleteTarget(batch)}
                          sx={{ color: '#64748B', '&:hover': { color: '#F87171', bgcolor: 'rgba(239,68,68,0.08)' } }}
                        >
                          <DeleteIcon sx={{ fontSize: 18 }} />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {selectedBatch && (
        <ReassignBatchModal
          open={reassignOpen}
          onClose={() => setReassignOpen(false)}
          batch={selectedBatch}
          agents={agents}
          onSuccess={handleReassignSuccess}
        />
      )}

      <Dialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        slotProps={{
          paper: {
            sx: { bgcolor: '#1E293B', color: '#F8FAFC', borderRadius: 2, border: '1px solid #334155' }
          }
        }}
      >
        <DialogTitle sx={{ color: '#F8FAFC', fontWeight: 600 }}>Permanently Delete CSV Batch</DialogTitle>
        <DialogContent dividers sx={{ borderColor: '#334155' }}>
          <Typography variant="body2" sx={{ color: '#94A3B8' }}>
            Are you sure you want to permanently delete{' '}
            <strong style={{ color: '#F8FAFC' }}>{deleteTarget?.fileName}</strong>?
          </Typography>
          <Box
            sx={{
              mt: 2,
              p: 1.5,
              bgcolor: 'rgba(239,68,68,0.08)',
              border: '1px solid rgba(239,68,68,0.3)',
              borderRadius: 1.5
            }}
          >
            <Typography variant="caption" sx={{ color: '#F87171' }}>
              Warning: This will permanently remove this CSV file and all {deleteTarget?.totalLeads ?? 0} leads imported inside it from the database.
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
            {deleteLoading ? <CircularProgress size={20} color="inherit" /> : 'Delete Permanently'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CsvBatchesView;
