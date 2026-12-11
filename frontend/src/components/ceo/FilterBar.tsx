import React from 'react';
import { Paper, TextField, MenuItem, InputAdornment, Button, Grid } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import { AgentOption } from '../../types/user.types';
import { BAHRIA_SECTORS, LEAD_STATUSES } from '../../utils/statusColors';

interface FilterBarProps {
  search: string;
  setSearch: (val: string) => void;
  selectedAgent: string;
  setSelectedAgent: (val: string) => void;
  selectedSector: string;
  setSelectedSector: (val: string) => void;
  selectedStatus: string;
  setSelectedStatus: (val: string) => void;
  agents: AgentOption[];
  onReset: () => void;
}

const SECTORS = ['All Sectors', ...BAHRIA_SECTORS];
const STATUSES = ['All Statuses', ...LEAD_STATUSES];

const FilterBar: React.FC<FilterBarProps> = ({
  search,
  setSearch,
  selectedAgent,
  setSelectedAgent,
  selectedSector,
  setSelectedSector,
  selectedStatus,
  setSelectedStatus,
  agents = [],
  onReset
}) => {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 2,
        mb: 3,
        bgcolor: '#1E293B',
        borderRadius: 2,
        border: '1px solid #334155'
      }}
    >
      <Grid container spacing={1.5} sx={{ alignItems: 'center' }}>
        <Grid size={{ xs: 12, sm: 6, md: 3.5 }}>
          <TextField
            fullWidth
            size="small"
            placeholder="Search by client, phone, or sector..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: '#64748B', fontSize: 20 }} />
                  </InputAdornment>
                )
              }
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                bgcolor: '#0F172A',
                color: '#F8FAFC',
                borderRadius: 1.5,
                fontSize: '0.875rem',
                '& fieldset': { borderColor: '#334155' },
                '&:hover fieldset': { borderColor: '#475569' }
              }
            }}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
          <TextField
            select
            fullWidth
            size="small"
            label="Filter by Staff Agent"
            value={selectedAgent}
            onChange={(e) => setSelectedAgent(e.target.value)}
            sx={{
              '& .MuiOutlinedInput-root': {
                bgcolor: '#0F172A',
                color: '#F8FAFC',
                borderRadius: 1.5,
                fontSize: '0.875rem',
                '& fieldset': { borderColor: '#334155' }
              },
              '& .MuiInputLabel-root': { color: '#94A3B8', fontSize: '0.85rem' }
            }}
          >
            <MenuItem value="all">All Staff Agents</MenuItem>
            {agents.map((agent) => (
              <MenuItem key={agent._id} value={agent._id}>
                {agent.name} {agent.role === 'admin' ? '(CEO)' : ''}
              </MenuItem>
            ))}
          </TextField>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
          <TextField
            select
            fullWidth
            size="small"
            label="Sector"
            value={selectedSector}
            onChange={(e) => setSelectedSector(e.target.value)}
            sx={{
              '& .MuiOutlinedInput-root': {
                bgcolor: '#0F172A',
                color: '#F8FAFC',
                borderRadius: 1.5,
                fontSize: '0.875rem',
                '& fieldset': { borderColor: '#334155' }
              },
              '& .MuiInputLabel-root': { color: '#94A3B8', fontSize: '0.85rem' }
            }}
          >
            {SECTORS.map((sector) => (
              <MenuItem key={sector} value={sector === 'All Sectors' ? 'all' : sector}>
                {sector}
              </MenuItem>
            ))}
          </TextField>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
          <TextField
            select
            fullWidth
            size="small"
            label="Status"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            sx={{
              '& .MuiOutlinedInput-root': {
                bgcolor: '#0F172A',
                color: '#F8FAFC',
                borderRadius: 1.5,
                fontSize: '0.875rem',
                '& fieldset': { borderColor: '#334155' }
              },
              '& .MuiInputLabel-root': { color: '#94A3B8', fontSize: '0.85rem' }
            }}
          >
            {STATUSES.map((status) => (
              <MenuItem key={status} value={status === 'All Statuses' ? 'all' : status}>
                {status}
              </MenuItem>
            ))}
          </TextField>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 1 }}>
          <Button
            fullWidth
            variant="outlined"
            onClick={onReset}
            startIcon={<RestartAltIcon />}
            sx={{
              height: 40,
              borderColor: '#475569',
              color: '#94A3B8',
              textTransform: 'none',
              borderRadius: 1.5,
              fontSize: '0.8rem',
              '&:hover': { borderColor: '#64748B', color: '#F8FAFC' }
            }}
          >
            Reset
          </Button>
        </Grid>
      </Grid>
    </Paper>
  );
};

export default FilterBar;
