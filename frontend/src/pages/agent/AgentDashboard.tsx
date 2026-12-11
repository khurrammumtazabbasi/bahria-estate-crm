import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Chip,
  Tabs,
  Tab,
  TextField,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Snackbar,
  Alert,
  Skeleton
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import LogoutIcon from '@mui/icons-material/Logout';
import TimerOutlinedIcon from '@mui/icons-material/TimerOutlined';
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';

import { useAuth } from '../../context/AuthContext';
import { useLeads } from '../../hooks/useLeads';
import { useStats } from '../../hooks/useStats';
import { formatSessionTime } from '../../utils/formatTime';
import { LEAD_STATUSES } from '../../utils/statusColors';
import { Lead, LeadStatus } from '../../types/lead.types';

import AgentLeadsTable from '../../components/agent/AgentLeadsTable';
import AgentLeadModal from '../../components/agent/AgentLeadModal';
import AgentCSVModal from '../../components/agent/AgentCSVModal';
import EmailOutreach from '../../components/agent/EmailOutreach';
import AgentCsvFiles from '../../components/agent/AgentCsvFiles';

interface ToastState {
  open: boolean;
  message: string;
  severity: 'success' | 'info' | 'warning' | 'error';
}

const STATUS_FILTERS = ['all', ...LEAD_STATUSES];

const AgentDashboard: React.FC = () => {
  const { user, logout, sessionTimeLeft } = useAuth();

  const [activeTab, setActiveTab] = useState<number>(0);
  const [search, setSearch] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  // Custom hooks for agent's own leads & stats
  const { stats, statsLoading, fetchStats } = useStats();
  const { leads, leadsLoading, fetchLeads, updateLeadStatus, deleteLead } = useLeads({
    search,
    status: selectedStatus
  });

  // Modal states
  const [leadModalOpen, setLeadModalOpen] = useState<boolean>(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [csvModalOpen, setCsvModalOpen] = useState<boolean>(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState<boolean>(false);
  const [deletingLead, setDeletingLead] = useState<Lead | null>(null);
  const [deleteLoading, setDeleteLoading] = useState<boolean>(false);

  const [toast, setToast] = useState<ToastState>({ open: false, message: '', severity: 'success' });

  const handleStatusChange = async (leadId: string, newStatus: LeadStatus) => {
    try {
      const res = await updateLeadStatus(leadId, newStatus);
      if (res.success) {
        fetchStats();
        setToast({ open: true, message: `Status updated to "${newStatus}"`, severity: 'success' });
      }
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setToast({
        open: true,
        message: error.response?.data?.message || 'Failed to update status.',
        severity: 'error'
      });
    }
  };

  const handleOpenAddLead = () => {
    setEditingLead(null);
    setLeadModalOpen(true);
  };

  const handleOpenEditLead = (lead: Lead) => {
    setEditingLead(lead);
    setLeadModalOpen(true);
  };

  const handleOpenDelete = (lead: Lead) => {
    setDeletingLead(lead);
    setDeleteConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deletingLead) return;
    setDeleteLoading(true);
    try {
      const res = await deleteLead(deletingLead._id);
      if (res.success) {
        setToast({ open: true, message: 'Lead deleted from your pipeline.', severity: 'info' });
        setDeleteConfirmOpen(false);
        fetchLeads();
        fetchStats();
      }
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setToast({
        open: true,
        message: error.response?.data?.message || 'Failed to delete lead.',
        severity: 'error'
      });
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleModalSuccess = (msg: string) => {
    setToast({ open: true, message: msg, severity: 'success' });
    fetchLeads();
    fetchStats();
  };

  const kpiList = [
    {
      title: 'My Total Leads',
      value: stats?.totalLeads ?? 0,
      sub: 'Assigned to your account',
      icon: <TrendingUpIcon sx={{ color: '#38BDF8', fontSize: 20 }} />,
      color: '#F8FAFC'
    },
    {
      title: 'New Inquiries',
      value: stats?.newInquiries ?? 0,
      sub: 'Pending first outreach',
      icon: <EmailOutlinedIcon sx={{ color: '#60A5FA', fontSize: 20 }} />,
      color: '#60A5FA'
    },
    {
      title: 'Site Visits',
      value: stats?.siteVisits ?? 0,
      sub: 'Scheduled property tours',
      icon: <EventAvailableIcon sx={{ color: '#FBBF24', fontSize: 20 }} />,
      color: '#FBBF24'
    },
    {
      title: 'Deals Closed',
      value: stats?.dealsClosed ?? 0,
      sub: 'Completed transactions',
      icon: <CheckCircleIcon sx={{ color: '#4ADE80', fontSize: 20 }} />,
      color: '#4ADE80'
    }
  ];

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#0B0F19', color: '#F8FAFC', pb: 6 }}>
      <Paper
        elevation={0}
        sx={{
          py: 1.5,
          px: { xs: 2, md: 4 },
          bgcolor: '#111827',
          borderBottom: '1px solid #1E293B',
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', md: 'center' },
          gap: 2,
          position: 'sticky',
          top: 0,
          zIndex: 10
        }}
      >
        <Box>
          <Typography variant="h6" sx={{ color: '#F8FAFC', letterSpacing: '-0.3px', lineHeight: 1.2, fontWeight: 700 }}>
            Bahria Estate CRM
          </Typography>
          <Typography variant="caption" sx={{ color: '#64748B', display: 'block' }}>
            Agent Workspace • {user?.name || 'Sales Agent'} ({user?.branch || 'Lahore Branch'})
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
          <Chip
            icon={<TimerOutlinedIcon sx={{ fontSize: 16, color: '#94A3B8 !important' }} />}
            label={`Session: ${formatSessionTime(sessionTimeLeft)}`}
            size="small"
            sx={{
              bgcolor: '#1E293B',
              color: '#94A3B8',
              border: '1px solid #334155',
              fontWeight: 500,
              fontSize: '0.75rem'
            }}
          />

          <Button
            variant="outlined"
            size="small"
            startIcon={<CloudUploadOutlinedIcon />}
            onClick={() => setCsvModalOpen(true)}
            sx={{
              borderColor: '#334155',
              color: '#CBD5E1',
              textTransform: 'none',
              fontSize: '0.8rem',
              fontWeight: 500,
              borderRadius: 1.5,
              '&:hover': { borderColor: '#475569', bgcolor: 'rgba(255, 255, 255, 0.04)' }
            }}
          >
            Import CSV
          </Button>

          <Button
            variant="contained"
            size="small"
            startIcon={<AddIcon />}
            onClick={handleOpenAddLead}
            sx={{
              bgcolor: '#2563EB',
              color: '#FFFFFF',
              textTransform: 'none',
              fontSize: '0.8rem',
              fontWeight: 600,
              borderRadius: 1.5,
              '&:hover': { bgcolor: '#1D4ED8' }
            }}
          >
            New Lead
          </Button>

          <Button
            variant="outlined"
            size="small"
            color="error"
            startIcon={<LogoutIcon />}
            onClick={() => logout('manual')}
            sx={{
              textTransform: 'none',
              fontSize: '0.8rem',
              borderRadius: 1.5,
              borderColor: 'rgba(239, 68, 68, 0.3)',
              color: '#F87171',
              '&:hover': { borderColor: '#EF4444' }
            }}
          >
            Logout
          </Button>
        </Box>
      </Paper>

      <Box sx={{ px: { xs: 2, md: 4 }, bgcolor: '#111827', borderBottom: '1px solid #1E293B', mb: 3 }}>
        <Tabs
          value={activeTab}
          onChange={(_e, val: number) => setActiveTab(val)}
          variant="scrollable"
          scrollButtons="auto"
          allowScrollButtonsMobile
          sx={{
            minHeight: 48,
            '& .MuiTabs-indicator': { bgcolor: '#38BDF8', height: 2.5 },
            '& .MuiTabs-scrollButtons': { color: '#64748B' }
          }}
        >
          <Tab
            icon={<PeopleAltOutlinedIcon sx={{ fontSize: 18 }} />}
            iconPosition="start"
            label="My Leads Pipeline"
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '0.875rem',
              color: activeTab === 0 ? '#F8FAFC !important' : '#64748B',
              minHeight: 48
            }}
          />
          <Tab
            icon={<EmailOutlinedIcon sx={{ fontSize: 18 }} />}
            iconPosition="start"
            label="Email Outreach"
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '0.875rem',
              color: activeTab === 1 ? '#F8FAFC !important' : '#64748B',
              minHeight: 48
            }}
          />
          <Tab
            icon={<FolderOpenIcon sx={{ fontSize: 18 }} />}
            iconPosition="start"
            label="My CSV Files"
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '0.875rem',
              color: activeTab === 2 ? '#F8FAFC !important' : '#64748B',
              minHeight: 48
            }}
          />
        </Tabs>
      </Box>

      {activeTab === 0 && (
        <Box sx={{ px: { xs: 2, md: 4 } }}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
              gap: 2,
              mb: 3
            }}
          >
            {kpiList.map((kpi) => (
              <Paper
                key={kpi.title}
                elevation={0}
                sx={{ p: 2.5, bgcolor: '#111827', border: '1px solid #1E293B', borderRadius: 2 }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="caption" sx={{ color: '#94A3B8', textTransform: 'uppercase', fontWeight: 600 }}>
                    {kpi.title}
                  </Typography>
                  {kpi.icon}
                </Box>
                {statsLoading ? (
                  <Skeleton variant="text" width={60} height={42} sx={{ bgcolor: '#1E293B' }} />
                ) : (
                  <Typography variant="h4" sx={{ color: kpi.color, fontWeight: 700 }}>
                    {kpi.value}
                  </Typography>
                )}
                <Typography variant="caption" sx={{ color: '#64748B' }}>
                  {kpi.sub}
                </Typography>
              </Paper>
            ))}
          </Box>

          <Paper
            elevation={0}
            sx={{
              p: 2,
              mb: 3,
              bgcolor: '#111827',
              border: '1px solid #1E293B',
              borderRadius: 2,
              display: 'flex',
              flexWrap: 'wrap',
              gap: 2,
              alignItems: 'center'
            }}
          >
            <TextField
              placeholder="Search your leads by name, phone, or sector..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              size="small"
              sx={{
                flex: 1,
                minWidth: 220,
                '& .MuiOutlinedInput-root': {
                  bgcolor: '#0F172A',
                  color: '#F8FAFC',
                  '& fieldset': { borderColor: '#334155' }
                }
              }}
            />

            <TextField
              select
              label="Status"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              size="small"
              sx={{
                minWidth: 180,
                '& .MuiOutlinedInput-root': {
                  bgcolor: '#0F172A',
                  color: '#F8FAFC',
                  '& fieldset': { borderColor: '#334155' }
                },
                '& .MuiInputLabel-root': { color: '#94A3B8' },
                '& .MuiSelect-icon': { color: '#94A3B8' }
              }}
            >
              {STATUS_FILTERS.map((st) => (
                <MenuItem key={st} value={st}>
                  {st === 'all' ? 'All Statuses' : st}
                </MenuItem>
              ))}
            </TextField>

            <Button
              variant="outlined"
              size="small"
              startIcon={<RestartAltIcon />}
              onClick={() => {
                setSearch('');
                setSelectedStatus('all');
              }}
              sx={{ borderColor: '#334155', color: '#94A3B8', textTransform: 'none', height: 40 }}
            >
              Reset
            </Button>
          </Paper>

          <AgentLeadsTable
            leads={leads}
            loading={leadsLoading}
            onStatusChange={handleStatusChange}
            onEdit={handleOpenEditLead}
            onDelete={handleOpenDelete}
          />
        </Box>
      )}

      {activeTab === 1 && (
        <Box sx={{ px: { xs: 2, md: 4 } }}>
          <EmailOutreach
            leads={leads}
            agentName={user?.name || 'Sales Agent'}
            onCampaignComplete={(count) => {
              fetchLeads();
              fetchStats();
              setToast({
                open: true,
                message: `Campaign finished! ${count} leads updated to Contacted.`,
                severity: 'success'
              });
            }}
          />
        </Box>
      )}

      {activeTab === 2 && (
        <Box sx={{ px: { xs: 2, md: 4 } }}>
          <AgentCsvFiles onUploadClick={() => setCsvModalOpen(true)} />
        </Box>
      )}

      <AgentLeadModal
        open={leadModalOpen}
        onClose={() => setLeadModalOpen(false)}
        lead={editingLead}
        onSuccess={handleModalSuccess}
      />

      <AgentCSVModal
        open={csvModalOpen}
        onClose={() => setCsvModalOpen(false)}
        onSuccess={handleModalSuccess}
      />

      <Dialog
        open={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        slotProps={{
          paper: {
            sx: { bgcolor: '#1E293B', color: '#F8FAFC', borderRadius: 2, border: '1px solid #334155' }
          }
        }}
      >
        <DialogTitle sx={{ color: '#F8FAFC', fontWeight: 600 }}>Delete Lead</DialogTitle>
        <DialogContent dividers sx={{ borderColor: '#334155' }}>
          <Typography variant="body2" sx={{ color: '#94A3B8' }}>
            Are you sure you want to permanently delete{' '}
            <strong style={{ color: '#F8FAFC' }}>{deletingLead?.clientName}</strong> from your pipeline?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDeleteConfirmOpen(false)} sx={{ color: '#94A3B8', textTransform: 'none' }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleConfirmDelete}
            disabled={deleteLoading}
            sx={{ textTransform: 'none', fontWeight: 600 }}
          >
            {deleteLoading ? <CircularProgress size={20} color="inherit" /> : 'Confirm Delete'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          severity={toast.severity}
          onClose={() => setToast((prev) => ({ ...prev, open: false }))}
          sx={{ width: '100%', fontWeight: 500 }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default AgentDashboard;
