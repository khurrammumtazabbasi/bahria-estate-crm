import React from 'react';
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Typography,
  Tooltip,
  CircularProgress
} from '@mui/material';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteIcon from '@mui/icons-material/Delete';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import { Lead } from '../../types/lead.types';
import { STATUS_COLORS } from '../../utils/statusColors';

interface LeadsTableProps {
  leads: Lead[];
  loading: boolean;
  onReassign: (lead: Lead) => void;
  onEdit: (lead: Lead) => void;
  onDelete: (lead: Lead) => void;
}

const LeadsTable: React.FC<LeadsTableProps> = ({ leads, loading, onReassign, onEdit, onDelete }) => {
  if (loading) {
    return (
      <Paper elevation={0} sx={{ p: 6, bgcolor: '#1E293B', borderRadius: 2, textAlign: 'center', border: '1px solid #334155' }}>
        <CircularProgress size={28} sx={{ color: '#94A3B8', mb: 2 }} />
        <Typography variant="body2" sx={{ color: '#94A3B8' }}>
          Loading property directory records...
        </Typography>
      </Paper>
    );
  }

  if (!leads || leads.length === 0) {
    return (
      <Paper elevation={0} sx={{ p: 6, bgcolor: '#1E293B', borderRadius: 2, textAlign: 'center', border: '1px solid #334155' }}>
        <Typography variant="subtitle1" sx={{ color: '#F8FAFC', mb: 0.5, fontWeight: 600 }}>
          No Property Records Found
        </Typography>
        <Typography variant="body2" sx={{ color: '#64748B' }}>
          Try clearing search filters or add a new record via "+ New Lead" / "Import CSV".
        </Typography>
      </Paper>
    );
  }

  return (
    <TableContainer
      component={Paper}
      elevation={0}
      sx={{
        bgcolor: '#1E293B',
        borderRadius: 2,
        border: '1px solid #334155'
      }}
    >
      <Table sx={{ minWidth: 800 }}>
        <TableHead sx={{ bgcolor: '#0F172A' }}>
          <TableRow>
            <TableCell sx={{ color: '#94A3B8', fontWeight: 600, fontSize: '0.75rem' }}>CLIENT CONTACT</TableCell>
            <TableCell sx={{ color: '#94A3B8', fontWeight: 600, fontSize: '0.75rem' }}>REQUIREMENT & SECTOR</TableCell>
            <TableCell sx={{ color: '#94A3B8', fontWeight: 600, fontSize: '0.75rem' }}>BUDGET</TableCell>
            <TableCell sx={{ color: '#94A3B8', fontWeight: 600, fontSize: '0.75rem' }}>ASSIGNED OWNER</TableCell>
            <TableCell sx={{ color: '#94A3B8', fontWeight: 600, fontSize: '0.75rem' }}>STATUS</TableCell>
            <TableCell sx={{ color: '#94A3B8', fontWeight: 600, fontSize: '0.75rem' }}>SOURCE</TableCell>
            <TableCell align="right" sx={{ color: '#94A3B8', fontWeight: 600, fontSize: '0.75rem' }}>ACTIONS</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {leads.map((lead) => {
            const statusConfig = STATUS_COLORS[lead.status] || {
              bg: 'rgba(148, 163, 184, 0.1)',
              text: '#94A3B8',
              border: 'rgba(148, 163, 184, 0.25)'
            };

            return (
              <TableRow
                key={lead._id}
                sx={{
                  '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.02)' },
                  borderBottom: '1px solid #334155'
                }}
              >
                <TableCell>
                  <Typography variant="body2" sx={{ color: '#F8FAFC', fontWeight: 600 }}>
                    {lead.clientName}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.3 }}>
                    <PhoneOutlinedIcon sx={{ fontSize: 13, color: '#34D399' }} />
                    <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                      {lead.phone}
                    </Typography>
                  </Box>
                  {lead.email && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.2 }}>
                      <EmailOutlinedIcon sx={{ fontSize: 13, color: '#64748B' }} />
                      <Typography variant="caption" sx={{ color: '#64748B' }}>
                        {lead.email}
                      </Typography>
                    </Box>
                  )}
                </TableCell>

                <TableCell>
                  <Typography variant="body2" sx={{ color: '#E2E8F0', fontWeight: 500 }}>
                    {lead.propertyType}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block', mt: 0.2 }}>
                    Sector: {lead.sector}
                  </Typography>
                </TableCell>

                <TableCell>
                  <Typography variant="body2" sx={{ color: '#34D399', fontWeight: 600 }}>
                    Rs. {lead.budget} {lead.budgetUnit || 'Crore'}
                  </Typography>
                </TableCell>

                <TableCell>
                  <Chip
                    label={lead.ownerName || 'Unassigned Pool'}
                    size="small"
                    sx={{
                      bgcolor: '#0F172A',
                      color: '#F8FAFC',
                      border: '1px solid #475569',
                      fontWeight: 500,
                      fontSize: '0.75rem'
                    }}
                  />
                </TableCell>

                <TableCell>
                  <Chip
                    label={lead.status}
                    size="small"
                    sx={{
                      bgcolor: statusConfig.bg,
                      color: statusConfig.text,
                      border: `1px solid ${statusConfig.border}`,
                      fontWeight: 600,
                      fontSize: '0.72rem'
                    }}
                  />
                </TableCell>

                <TableCell>
                  <Typography variant="caption" sx={{ color: '#64748B' }}>
                    {lead.source || 'Manual Add'}
                  </Typography>
                  {lead.batchName && (
                    <Typography variant="caption" sx={{ color: '#475569', display: 'block', fontSize: '0.68rem' }}>
                      {lead.batchName}
                    </Typography>
                  )}
                </TableCell>

                <TableCell align="right">
                  <Tooltip title="Reassign to another staff agent">
                    <IconButton
                      size="small"
                      onClick={() => onReassign(lead)}
                      sx={{
                        color: '#94A3B8',
                        bgcolor: '#0F172A',
                        mr: 1,
                        border: '1px solid #334155',
                        '&:hover': { color: '#38BDF8', borderColor: '#38BDF8' }
                      }}
                    >
                      <SwapHorizIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>

                  <Tooltip title="Edit record details">
                    <IconButton
                      size="small"
                      onClick={() => onEdit(lead)}
                      sx={{
                        color: '#94A3B8',
                        bgcolor: '#0F172A',
                        mr: 1,
                        border: '1px solid #334155',
                        '&:hover': { color: '#F8FAFC', borderColor: '#64748B' }
                      }}
                    >
                      <EditOutlinedIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>

                  <Tooltip title="Delete record">
                    <IconButton
                      size="small"
                      onClick={() => onDelete(lead)}
                      sx={{
                        color: '#94A3B8',
                        bgcolor: '#0F172A',
                        border: '1px solid #334155',
                        '&:hover': { color: '#F87171', borderColor: '#EF4444' }
                      }}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default LeadsTable;
