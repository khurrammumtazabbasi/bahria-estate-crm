import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Skeleton,
  Switch,
  Avatar
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import PersonIcon from '@mui/icons-material/Person';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import BusinessIcon from '@mui/icons-material/Business';
import GroupsIcon from '@mui/icons-material/Groups';
import { StaffMember } from '../../types/user.types';
import { useStaff } from '../../hooks/useStaff';
import AddStaffModal from './AddStaffModal';

interface StaffManagementProps {
  onRefreshAgents?: () => void;
}

const getInitials = (name: string = ''): string => {
  const parts = name.trim().split(' ');
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
};

const avatarColor = (role: string): string => (role === 'admin' ? '#7C3AED' : '#0369A1');

const StatCard: React.FC<{ label: string; value: number; sub?: string; color?: string }> = ({
  label,
  value,
  sub,
  color
}) => (
  <Paper
    elevation={0}
    sx={{
      flex: 1,
      minWidth: 160,
      p: 2.5,
      bgcolor: '#111827',
      border: '1px solid #1E293B',
      borderRadius: 2
    }}
  >
    <Typography variant="h4" sx={{ color: color || '#F8FAFC', lineHeight: 1, fontWeight: 700 }}>
      {value}
    </Typography>
    <Typography variant="body2" sx={{ color: '#CBD5E1', mt: 0.5, fontWeight: 600 }}>
      {label}
    </Typography>
    {sub && (
      <Typography variant="caption" sx={{ color: '#475569' }}>
        {sub}
      </Typography>
    )}
  </Paper>
);

const StaffManagement: React.FC<StaffManagementProps> = ({ onRefreshAgents }) => {
  const { staff, loading, fetchStaff, toggleStaffStatus, removeStaff } = useStaff(onRefreshAgents);

  const [addModalOpen, setAddModalOpen] = useState<boolean>(false);
  const [deleteTarget, setDeleteTarget] = useState<StaffMember | null>(null);
  const [deleteLoading, setDeleteLoading] = useState<boolean>(false);

  const handleToggleStatus = async (member: StaffMember) => {
    try {
      await toggleStaffStatus(member);
    } catch (err) {
      console.error('Toggle failed:', err);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      const res = await removeStaff(deleteTarget._id);
      if (res.success) {
        setDeleteTarget(null);
      }
    } catch (err) {
      console.error('Delete failed:', err);
    } finally {
      setDeleteLoading(false);
    }
  };

  const totalStaff = staff.length;
  const activeAgents = staff.filter((m) => m.role === 'user' && m.isActive).length;
  const inactiveCount = staff.filter((m) => !m.isActive).length;
  const adminCount = staff.filter((m) => m.role === 'admin').length;

  const SkeletonRows = () => (
    <>
      {[1, 2, 3].map((i) => (
        <TableRow key={i}>
          {[1, 2, 3, 4, 5, 6].map((j) => (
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
            Staff Management
          </Typography>
          <Typography variant="caption" sx={{ color: '#475569' }}>
            Manage agents, admins, and account access
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setAddModalOpen(true)}
          sx={{
            bgcolor: '#2563EB',
            textTransform: 'none',
            fontWeight: 600,
            borderRadius: 1.5,
            '&:hover': { bgcolor: '#1D4ED8' }
          }}
        >
          Add Staff Member
        </Button>
      </Box>

      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        <StatCard label="Total Staff" value={totalStaff} sub="All registered accounts" color="#38BDF8" />
        <StatCard label="Active Agents" value={activeAgents} sub="Currently operational" color="#4ADE80" />
        <StatCard label="Admins / Directors" value={adminCount} sub="Full system access" color="#A78BFA" />
        <StatCard label="Deactivated" value={inactiveCount} sub="Login blocked" color="#F87171" />
      </Box>

      <Paper elevation={0} sx={{ bgcolor: '#111827', border: '1px solid #1E293B', borderRadius: 2, overflow: 'hidden' }}>
        <Box sx={{ px: 3, py: 2, borderBottom: '1px solid #1E293B', display: 'flex', alignItems: 'center', gap: 1 }}>
          <GroupsIcon sx={{ fontSize: 18, color: '#38BDF8' }} />
          <Typography variant="body2" sx={{ color: '#94A3B8', fontWeight: 600 }}>
            {totalStaff} Team Member{totalStaff !== 1 ? 's' : ''} Registered
          </Typography>
        </Box>

        <Box sx={{ overflowX: 'auto' }}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: '#0F172A' }}>
                {['Staff Member', 'Contact', 'Branch / Office', 'Role', 'Status', 'Actions'].map((col) => (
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
              ) : staff.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ borderColor: '#1E293B', py: 6 }}>
                    <Typography variant="body2" sx={{ color: '#475569' }}>
                      No staff members found. Add your first team member.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                staff.map((member) => (
                  <TableRow
                    key={member._id}
                    sx={{ '&:hover': { bgcolor: 'rgba(255,255,255,0.02)' }, transition: 'background 0.15s' }}
                  >
                    <TableCell sx={{ borderColor: '#1E293B', py: 1.5 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Avatar
                          sx={{
                            width: 34,
                            height: 34,
                            bgcolor: avatarColor(member.role),
                            fontSize: '0.75rem',
                            fontWeight: 700
                          }}
                        >
                          {getInitials(member.name)}
                        </Avatar>
                        <Box>
                          <Typography variant="body2" sx={{ color: '#F1F5F9', fontWeight: 600 }}>
                            {member.name}
                          </Typography>
                          <Typography variant="caption" sx={{ color: '#475569' }}>
                            ID: {member._id.slice(-6).toUpperCase()}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>

                    <TableCell sx={{ borderColor: '#1E293B' }}>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.3 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <EmailIcon sx={{ fontSize: 12, color: '#475569' }} />
                          <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                            {member.email}
                          </Typography>
                        </Box>
                        {member.phone && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <PhoneIcon sx={{ fontSize: 12, color: '#475569' }} />
                            <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                              {member.phone}
                            </Typography>
                          </Box>
                        )}
                      </Box>
                    </TableCell>

                    <TableCell sx={{ borderColor: '#1E293B' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <BusinessIcon sx={{ fontSize: 13, color: '#475569' }} />
                        <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                          {member.branch || 'Sector C Commercial'}
                        </Typography>
                      </Box>
                    </TableCell>

                    <TableCell sx={{ borderColor: '#1E293B' }}>
                      <Chip
                        icon={
                          member.role === 'admin' ? (
                            <AdminPanelSettingsIcon sx={{ fontSize: '14px !important' }} />
                          ) : (
                            <PersonIcon sx={{ fontSize: '14px !important' }} />
                          )
                        }
                        label={member.role === 'admin' ? 'Director / Admin' : 'Sales Agent'}
                        size="small"
                        sx={{
                          bgcolor:
                            member.role === 'admin' ? 'rgba(124, 58, 237, 0.15)' : 'rgba(3, 105, 161, 0.15)',
                          color: member.role === 'admin' ? '#A78BFA' : '#38BDF8',
                          fontWeight: 600,
                          fontSize: '0.68rem',
                          border: `1px solid ${
                            member.role === 'admin' ? 'rgba(124,58,237,0.3)' : 'rgba(56,189,248,0.3)'
                          }`
                        }}
                      />
                    </TableCell>

                    <TableCell sx={{ borderColor: '#1E293B' }}>
                      <Tooltip title={member.isActive ? 'Click to deactivate' : 'Click to activate'} placement="top">
                        <Box
                          sx={{ display: 'flex', alignItems: 'center', gap: 0.75, cursor: 'pointer' }}
                          onClick={() => handleToggleStatus(member)}
                        >
                          <Switch
                            checked={!!member.isActive}
                            size="small"
                            onChange={() => {}}
                            sx={{
                              '& .MuiSwitch-switchBase.Mui-checked': { color: '#4ADE80' },
                              '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: '#166534' }
                            }}
                          />
                          <Typography
                            variant="caption"
                            sx={{ color: member.isActive ? '#4ADE80' : '#F87171', fontWeight: 600 }}
                          >
                            {member.isActive ? 'Active' : 'Inactive'}
                          </Typography>
                        </Box>
                      </Tooltip>
                    </TableCell>

                    <TableCell sx={{ borderColor: '#1E293B' }}>
                      <Tooltip title="Remove from system" placement="top">
                        <IconButton
                          size="small"
                          onClick={() => setDeleteTarget(member)}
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

      <AddStaffModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSuccess={() => {
          fetchStaff();
          if (onRefreshAgents) onRefreshAgents();
        }}
      />

      <Dialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        slotProps={{
          paper: {
            sx: { bgcolor: '#1E293B', color: '#F8FAFC', borderRadius: 2, border: '1px solid #334155' }
          }
        }}
      >
        <DialogTitle sx={{ color: '#F8FAFC', fontWeight: 600 }}>Remove Staff Member</DialogTitle>
        <DialogContent dividers sx={{ borderColor: '#334155' }}>
          <Typography variant="body2" sx={{ color: '#94A3B8' }}>
            Are you sure you want to permanently remove{' '}
            <strong style={{ color: '#F8FAFC' }}>{deleteTarget?.name}</strong> from the system?
            Their assigned leads will remain in the database.
          </Typography>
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
            {deleteLoading ? <CircularProgress size={20} color="inherit" /> : 'Remove Member'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default StaffManagement;
