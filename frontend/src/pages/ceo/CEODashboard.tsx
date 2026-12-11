import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Chip,
  Snackbar,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Tabs,
  Tab
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import LogoutIcon from '@mui/icons-material/Logout';
import TimerOutlinedIcon from '@mui/icons-material/TimerOutlined';
import FolderSharedOutlinedIcon from '@mui/icons-material/FolderSharedOutlined';
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined';
import ManageAccountsOutlinedIcon from '@mui/icons-material/ManageAccountsOutlined';

import { useAuth } from '../../context/AuthContext';
import { useLeads } from '../../hooks/useLeads';
import { useStats } from '../../hooks/useStats';
import { useAgents } from '../../hooks/useAgents';
import { formatSessionTime } from '../../utils/formatTime';
import { Lead } from '../../types/lead.types';

import KPICards from '../../components/ceo/KPICards';
import FilterBar from '../../components/ceo/FilterBar';
import LeadsTable from '../../components/ceo/LeadsTable';
import CsvBatchesView from '../../components/ceo/CsvBatchesView';
import ReassignModal from '../../components/ceo/ReassignModal';
import LeadModal from '../../components/ceo/LeadModal';
import CSVImportModal from '../../components/ceo/CSVImportModal';
import StaffManagement from '../../components/ceo/StaffManagement';

interface ToastState {
  open: boolean;
  message: string;
  severity: 'success' | 'info' | 'warning' | 'error';
}

const CEODashboard: React.FC = () => {
  const { logout, sessionTimeLeft } = useAuth();

  const [activeTab, setActiveTab] = useState<number>(0);

  // Filter states
  const [search, setSearch] = useState<string>('');
  const [selectedAgent, setSelectedAgent] = useState<string>('all');
  const [selectedSector, setSelectedSector] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  // Custom hooks for data fetching
  const { agents, fetchAgents } = useAgents();
  const { stats, statsLoading, fetchStats } = useStats(selectedAgent);
  const { leads, leadsLoading, fetchLeads, deleteLead } = useLeads({
    search,
    agentId: selectedAgent,
    sector: selectedSector,
    status: selectedStatus
  });

  // Modal states
  const [leadModalOpen, setLeadModalOpen] = useState<boolean>(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [reassignModalOpen, setReassignModalOpen] = useState<boolean>(false);
  const [reassigningLead, setReassigningLead] = useState<Lead | null>(null);
  const [csvModalOpen, setCsvModalOpen] = useState<boolean>(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState<boolean>(false);
  const [deletingLead, setDeletingLead] = useState<Lead | null>(null);
  const [deleteLoading, setDeleteLoading] = useState<boolean>(false);

  const [toast, setToast] = useState<ToastState>({ open: false, message: '', severity: 'success' });

  const handleResetFilters = () => {
    setSearch('');
    setSelectedAgent('all');
    setSelectedSector('all');
    setSelectedStatus('all');
  };

  const handleOpenAddLead = () => {
    setEditingLead(null);
    setLeadModalOpen(true);
  };

  const handleOpenEditLead = (lead: Lead) => {
    setEditingLead(lead);
    setLeadModalOpen(true);
  };

  const handleOpenReassign = (lead: Lead) => {
    setReassigningLead(lead);
    setReassignModalOpen(true);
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
        setToast({ open: true, message: 'Record deleted successfully.', severity: 'info' });
        setDeleteConfirmOpen(false);
        fetchLeads();
        fetchStats();
      }
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setToast({
        open: true,
        message: error.response?.data?.message || 'Failed to delete record.',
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
            Sector C Commercial • Lahore Branch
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
            label="Leads Directory"
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '0.875rem',
              color: activeTab === 0 ? '#F8FAFC !important' : '#64748B',
              minHeight: 48
            }}
          />
          <Tab
            icon={<FolderSharedOutlinedIcon sx={{ fontSize: 18 }} />}
            iconPosition="start"
            label="CSV Files & Batches"
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '0.875rem',
              color: activeTab === 1 ? '#F8FAFC !important' : '#64748B',
              minHeight: 48
            }}
          />
          <Tab
            icon={<ManageAccountsOutlinedIcon sx={{ fontSize: 18 }} />}
            iconPosition="start"
            label="Staff Management"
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
          <KPICards stats={stats} loading={statsLoading} />
          <FilterBar
            search={search}
            setSearch={setSearch}
            selectedAgent={selectedAgent}
            setSelectedAgent={setSelectedAgent}
            selectedSector={selectedSector}
            setSelectedSector={setSelectedSector}
            selectedStatus={selectedStatus}
            setSelectedStatus={setSelectedStatus}
            agents={agents}
            onReset={handleResetFilters}
          />
          <LeadsTable
            leads={leads}
            loading={leadsLoading}
            onReassign={handleOpenReassign}
            onEdit={handleOpenEditLead}
            onDelete={handleOpenDelete}
          />
        </Box>
      )}

      {activeTab === 1 && (
        <Box sx={{ px: { xs: 2, md: 4 } }}>
          <CsvBatchesView
            agents={agents}
            onOpenUploadModal={() => setCsvModalOpen(true)}
            onBatchDeleted={(msg) => {
              fetchLeads();
              fetchStats();
              if (msg) setToast({ open: true, message: msg, severity: 'info' });
            }}
          />
        </Box>
      )}

      {activeTab === 2 && (
        <Box sx={{ px: { xs: 2, md: 4 } }}>
          <StaffManagement onRefreshAgents={fetchAgents} />
        </Box>
      )}

      <LeadModal
        open={leadModalOpen}
        onClose={() => setLeadModalOpen(false)}
        lead={editingLead}
        agents={agents}
        onSuccess={handleModalSuccess}
      />

      <ReassignModal
        open={reassignModalOpen}
        onClose={() => setReassignModalOpen(false)}
        lead={reassigningLead}
        agents={agents}
        onSuccess={handleModalSuccess}
      />

      <CSVImportModal
        open={csvModalOpen}
        onClose={() => setCsvModalOpen(false)}
        agents={agents}
        onSuccess={(msg) => {
          handleModalSuccess(msg);
          setActiveTab(1);
        }}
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
        <DialogTitle sx={{ color: '#F8FAFC', fontWeight: 600 }}>Delete Record</DialogTitle>
        <DialogContent dividers sx={{ borderColor: '#334155' }}>
          <Typography variant="body2" sx={{ color: '#94A3B8' }}>
            Are you sure you want to permanently delete the lead for{' '}
            <strong style={{ color: '#F8FAFC' }}>{deletingLead?.clientName}</strong>?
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

export default CEODashboard;
