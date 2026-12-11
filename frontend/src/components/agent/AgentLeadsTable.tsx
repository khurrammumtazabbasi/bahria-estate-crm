import React from 'react';
import {
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Typography,
  Box,
  IconButton,
  Tooltip,
  Select,
  MenuItem,
  Skeleton,
  Chip,
  SelectChangeEvent
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import { Lead, LeadStatus } from '../../types/lead.types';
import { LEAD_STATUSES, STATUS_COLORS } from '../../utils/statusColors';

interface AgentLeadsTableProps {
  leads: Lead[];
  loading: boolean;
  onStatusChange: (leadId: string, newStatus: LeadStatus) => void;
  onEdit: (lead: Lead) => void;
  onDelete: (lead: Lead) => void;
}

const AgentLeadsTable: React.FC<AgentLeadsTableProps> = ({
  leads,
  loading,
  onStatusChange,
  onEdit,
  onDelete
}) => {
  if (loading) {
    return (
      <Paper elevation={0} sx={{ bgcolor: '#111827', border: '1px solid #1E293B', borderRadius: 2, p: 2 }}>
        {[1, 2, 3, 4].map((row) => (
          <Skeleton key={row} variant="rectangular" height={52} sx={{ bgcolor: '#1E293B', mb: 1, borderRadius: 1 }} />
        ))}
      </Paper>
    );
  }

  return (
    <Paper elevation={0} sx={{ bgcolor: '#111827', border: '1px solid #1E293B', borderRadius: 2, overflow: 'hidden' }}>
      <Box sx={{ overflowX: 'auto' }}>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: '#0F172A' }}>
              {['Client Contact', 'Requirement & Sector', 'Budget', 'Status (Quick Update)', 'Source', 'Actions'].map(
                (col) => (
                  <TableCell
                    key={col}
                    sx={{
                      color: '#64748B',
                      fontWeight: 600,
                      fontSize: '0.7rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                      borderColor: '#1E293B',
                      py: 1.5
                    }}
                  >
                    {col}
                  </TableCell>
                )
              )}
            </TableRow>
          </TableHead>

          <TableBody>
            {leads.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 6, borderColor: '#1E293B' }}>
                  <Typography variant="body2" sx={{ color: '#64748B' }}>
                    No leads found in your pipeline. Add a new lead or import a CSV file to get started.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              leads.map((lead) => {
                const stColor = STATUS_COLORS[lead.status] || STATUS_COLORS['New Inquiry'];
                return (
                  <TableRow
                    key={lead._id}
                    sx={{ '&:hover': { bgcolor: 'rgba(255,255,255,0.02)' }, transition: 'background 0.15s' }}
                  >
                    <TableCell sx={{ borderColor: '#1E293B', py: 1.5 }}>
                      <Typography variant="body2" sx={{ color: '#F1F5F9', fontWeight: 600 }}>
                        {lead.clientName}
                      </Typography>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.25, mt: 0.4 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <PhoneIcon sx={{ fontSize: 12, color: '#64748B' }} />
                          <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                            {lead.phone}
                          </Typography>
                        </Box>
                        {lead.email && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <EmailIcon sx={{ fontSize: 12, color: '#64748B' }} />
                            <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                              {lead.email}
                            </Typography>
                          </Box>
                        )}
                      </Box>
                    </TableCell>

                    <TableCell sx={{ borderColor: '#1E293B' }}>
                      <Typography variant="body2" sx={{ color: '#E2E8F0', fontWeight: 500 }}>
                        {lead.propertyType}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.3 }}>
                        <LocationOnIcon sx={{ fontSize: 12, color: '#38BDF8' }} />
                        <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                          {lead.sector}
                        </Typography>
                      </Box>
                    </TableCell>

                    <TableCell sx={{ borderColor: '#1E293B' }}>
                      <Typography variant="body2" sx={{ color: '#4ADE80', fontWeight: 700 }}>
                        {lead.budget ? `Rs. ${lead.budget} ${lead.budgetUnit}` : 'Not Specified'}
                      </Typography>
                    </TableCell>

                    <TableCell sx={{ borderColor: '#1E293B' }}>
                      <Select
                        value={lead.status || 'New Inquiry'}
                        onChange={(e: SelectChangeEvent) =>
                          onStatusChange(lead._id, e.target.value as LeadStatus)
                        }
                        size="small"
                        sx={{
                          minWidth: 165,
                          height: 30,
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          bgcolor: stColor.bg,
                          color: stColor.text,
                          borderRadius: 1.5,
                          '& .MuiOutlinedInput-notchedOutline': { borderColor: stColor.border },
                          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: stColor.text },
                          '& .MuiSelect-icon': { color: stColor.text }
                        }}
                      >
                        {LEAD_STATUSES.map((status) => (
                          <MenuItem key={status} value={status} sx={{ fontSize: '0.8rem' }}>
                            {status}
                          </MenuItem>
                        ))}
                      </Select>
                    </TableCell>

                    <TableCell sx={{ borderColor: '#1E293B' }}>
                      <Chip
                        label={lead.batchName || lead.source || 'Manual Add'}
                        size="small"
                        sx={{
                          bgcolor: '#1E293B',
                          color: '#94A3B8',
                          fontSize: '0.7rem',
                          border: '1px solid #334155',
                          maxWidth: 150
                        }}
                      />
                    </TableCell>

                    <TableCell sx={{ borderColor: '#1E293B' }}>
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <Tooltip title="Edit Lead" placement="top">
                          <IconButton
                            size="small"
                            onClick={() => onEdit(lead)}
                            sx={{ color: '#64748B', '&:hover': { color: '#38BDF8', bgcolor: 'rgba(56,189,248,0.08)' } }}
                          >
                            <EditIcon sx={{ fontSize: 17 }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete Lead" placement="top">
                          <IconButton
                            size="small"
                            onClick={() => onDelete(lead)}
                            sx={{ color: '#64748B', '&:hover': { color: '#F87171', bgcolor: 'rgba(239,68,68,0.08)' } }}
                          >
                            <DeleteIcon sx={{ fontSize: 17 }} />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </Box>
    </Paper>
  );
};

export default AgentLeadsTable;
