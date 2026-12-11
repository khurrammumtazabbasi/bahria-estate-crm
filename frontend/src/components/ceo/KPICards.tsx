import React from 'react';
import { Box, Paper, Typography, Grid, CircularProgress } from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import MarkEmailUnreadOutlinedIcon from '@mui/icons-material/MarkEmailUnreadOutlined';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import CheckCircleOutlineOutlinedIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import { DashboardStats } from '../../types/lead.types';

interface KPICardsProps {
  stats: DashboardStats | null;
  loading: boolean;
}

const KPICards: React.FC<KPICardsProps> = ({ stats, loading }) => {
  const cards = [
    {
      title: 'Total Pipeline',
      value: stats?.totalLeads ?? 0,
      icon: <TrendingUpIcon sx={{ fontSize: 22, color: '#38BDF8' }} />,
      subtitle: 'Active property inquiries'
    },
    {
      title: 'New Inquiries',
      value: stats?.newInquiries ?? 0,
      icon: <MarkEmailUnreadOutlinedIcon sx={{ fontSize: 22, color: '#818CF8' }} />,
      subtitle: 'Pending first agent contact'
    },
    {
      title: 'Site Visits Scheduled',
      value: stats?.siteVisits ?? 0,
      icon: <CalendarMonthOutlinedIcon sx={{ fontSize: 22, color: '#FBBF24' }} />,
      subtitle: 'On-site property tours'
    },
    {
      title: 'Deals Closed',
      value: stats?.dealsClosed ?? 0,
      icon: <CheckCircleOutlineOutlinedIcon sx={{ fontSize: 22, color: '#34D399' }} />,
      subtitle: 'Finalized transactions'
    }
  ];

  return (
    <Box sx={{ mb: 3 }}>
      <Grid container spacing={2}>
        {cards.map((card) => (
          <Grid size={{ xs: 12, sm: 6, md: 3 }} key={card.title}>
            <Paper
              elevation={0}
              sx={{
                p: 2.5,
                bgcolor: '#1E293B',
                borderRadius: 2,
                border: '1px solid #334155',
                transition: 'border-color 0.15s',
                '&:hover': { borderColor: '#475569' }
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="body2" sx={{ color: '#94A3B8', fontWeight: 600, fontSize: '0.8rem' }}>
                  {card.title.toUpperCase()}
                </Typography>
                <Box
                  sx={{
                    p: 0.8,
                    borderRadius: 1.5,
                    bgcolor: '#0F172A',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  {card.icon}
                </Box>
              </Box>

              <Typography variant="h4" sx={{ color: '#F8FAFC', fontWeight: 700, mb: 0.5 }}>
                {loading ? <CircularProgress size={20} color="inherit" /> : card.value}
              </Typography>

              <Typography variant="caption" sx={{ color: '#64748B' }}>
                {card.subtitle}
              </Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default KPICards;
