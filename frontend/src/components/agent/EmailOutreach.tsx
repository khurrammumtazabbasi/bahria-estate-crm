import React, { useState, useMemo } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Chip,
  LinearProgress,
  Alert,
  Divider
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import MarkEmailReadIcon from '@mui/icons-material/MarkEmailRead';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { Lead } from '../../types/lead.types';
import { useEmailCampaign } from '../../hooks/useEmailCampaign';

interface EmailOutreachProps {
  leads: Lead[];
  agentName?: string;
  onCampaignComplete?: (sentCount: number) => void;
}

const VARIABLES = [
  { label: 'Client Name', tag: '{{ClientName}}' },
  { label: 'Property Type', tag: '{{PropertyType}}' },
  { label: 'Sector', tag: '{{Sector}}' },
  { label: 'Agent Name', tag: '{{AgentName}}' }
];

const inputStyle = {
  '& .MuiOutlinedInput-root': {
    bgcolor: '#0F172A',
    color: '#F8FAFC',
    '& fieldset': { borderColor: '#334155' },
    '&:hover fieldset': { borderColor: '#475569' },
    '&.Mui-focused fieldset': { borderColor: '#2563EB' }
  },
  '& .MuiInputLabel-root': { color: '#94A3B8' }
};

const EmailOutreach: React.FC<EmailOutreachProps> = ({
  leads = [],
  agentName = 'Sales Executive',
  onCampaignComplete
}) => {
  const [subject, setSubject] = useState<string>(
    'Property Update: {{PropertyType}} in {{Sector}}, Bahria Town Lahore'
  );
  const [body, setBody] = useState<string>(
    `Assalam-o-Alaikum {{ClientName}},\n\nThank you for inquiring about {{PropertyType}} in {{Sector}}, Bahria Town Lahore.\n\nWe currently have verified direct-owner options matching your requirement. Please let me know a convenient time for a brief call or site visit.\n\nBest regards,\n{{AgentName}}\nBahria Estate • Sector C Commercial`
  );

  const { isSending, progress, campaignResult, campaignError, launchCampaign } =
    useEmailCampaign(onCampaignComplete);

  // Target only New Inquiry leads with a valid email address
  const targetLeads = useMemo(() => {
    return leads.filter((l) => l.status === 'New Inquiry' && l.email && l.email.trim() !== '');
  }, [leads]);

  const sampleLead = targetLeads[0] ||
    leads[0] || {
      clientName: 'Sheikh Usman Ali',
      propertyType: '5 Marla Residential Plot',
      sector: 'Sector C',
      email: ''
    };

  const applyTemplate = (text: string, lead: Partial<Lead>) => {
    return text
      .split('{{ClientName}}').join(lead.clientName || 'Valued Client')
      .split('{{PropertyType}}').join(lead.propertyType || 'Property')
      .split('{{Sector}}').join(lead.sector || 'Bahria Town')
      .split('{{AgentName}}').join(agentName);
  };

  const previewSubject = applyTemplate(subject, sampleLead);
  const previewBody = applyTemplate(body, sampleLead);

  const handleInsertTag = (tag: string) => {
    setBody((prev) => prev + (prev.endsWith(' ') || prev.endsWith('\n') ? '' : ' ') + tag);
  };

  const handleLaunchCampaign = () => {
    const leadIds = targetLeads.map((l) => l._id);
    launchCampaign(leadIds, subject, body);
  };

  return (
    <Box>
      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          mb: 3,
          bgcolor: '#111827',
          border: '1px solid #1E293B',
          borderRadius: 2,
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          gap: 2
        }}
      >
        <Box>
          <Typography variant="h6" sx={{ color: '#F8FAFC', fontWeight: 700 }}>
            Email Outreach Campaign
          </Typography>
          <Typography variant="caption" sx={{ color: '#94A3B8' }}>
            Automatically targets your "New Inquiry" leads with valid email addresses and marks them as "Contacted" upon dispatch.
          </Typography>
        </Box>
        <Chip
          icon={<EmailOutlinedIcon sx={{ fontSize: 16, color: '#38BDF8 !important' }} />}
          label={`${targetLeads.length} Ready Target${targetLeads.length !== 1 ? 's' : ''}`}
          sx={{
            bgcolor: 'rgba(56, 189, 248, 0.12)',
            color: '#38BDF8',
            border: '1px solid rgba(56, 189, 248, 0.3)',
            fontWeight: 600
          }}
        />
      </Paper>

      {campaignError && (
        <Alert
          severity="error"
          sx={{
            mb: 3,
            bgcolor: 'rgba(239, 68, 68, 0.1)',
            color: '#FCA5A5',
            border: '1px solid rgba(239, 68, 68, 0.3)'
          }}
        >
          {campaignError}
        </Alert>
      )}

      {campaignResult && campaignResult.count > 0 && (
        <Alert
          severity="success"
          icon={<MarkEmailReadIcon />}
          sx={{
            mb: 3,
            bgcolor: 'rgba(34, 197, 94, 0.1)',
            color: '#4ADE80',
            border: '1px solid rgba(34, 197, 94, 0.3)',
            '& .MuiAlert-icon': { color: '#4ADE80' }
          }}
        >
          Campaign Completed: {campaignResult.count} of {campaignResult.total} emails sent and updated to "Contacted" in your pipeline.
          {campaignResult.failed > 0 ? ` (${campaignResult.failed} failed)` : ''}
        </Alert>
      )}

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.2fr 1fr' }, gap: 3 }}>
        <Paper elevation={0} sx={{ p: 3, bgcolor: '#111827', border: '1px solid #1E293B', borderRadius: 2 }}>
          <Typography variant="subtitle1" sx={{ color: '#F8FAFC', mb: 2, fontWeight: 700 }}>
            1. Compose Email Template
          </Typography>

          <TextField
            label="Email Subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            fullWidth
            size="small"
            disabled={isSending}
            sx={{ ...inputStyle, mb: 2 }}
          />

          <Box sx={{ mb: 1.5 }}>
            <Typography variant="caption" sx={{ color: '#64748B', display: 'block', mb: 1 }}>
              Click a tag to insert dynamic client info into your message:
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {VARIABLES.map((v) => (
                <Chip
                  key={v.tag}
                  label={v.tag}
                  size="small"
                  onClick={() => !isSending && handleInsertTag(v.tag)}
                  sx={{
                    bgcolor: '#1E293B',
                    color: '#60A5FA',
                    border: '1px solid #334155',
                    cursor: 'pointer',
                    fontSize: '0.75rem',
                    '&:hover': { bgcolor: '#334155' }
                  }}
                />
              ))}
            </Box>
          </Box>

          <TextField
            label="Email Body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            multiline
            rows={8}
            fullWidth
            disabled={isSending}
            sx={{ ...inputStyle, mb: 3 }}
          />

          {isSending && (
            <Box sx={{ mb: 2.5 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.75 }}>
                <Typography variant="caption" sx={{ color: '#38BDF8', fontWeight: 600 }}>
                  Dispatching emails to {targetLeads.length} lead{targetLeads.length !== 1 ? 's' : ''}...
                </Typography>
                <Typography variant="caption" sx={{ color: '#CBD5E1', fontWeight: 700 }}>
                  {progress}%
                </Typography>
              </Box>
              <LinearProgress
                variant="indeterminate"
                sx={{
                  height: 8,
                  borderRadius: 4,
                  bgcolor: '#1E293B',
                  '& .MuiLinearProgress-bar': { bgcolor: '#2563EB' }
                }}
              />
            </Box>
          )}

          <Button
            variant="contained"
            fullWidth
            size="large"
            startIcon={<SendIcon />}
            disabled={isSending || targetLeads.length === 0 || !subject.trim() || !body.trim()}
            onClick={handleLaunchCampaign}
            sx={{
              bgcolor: '#2563EB',
              textTransform: 'none',
              fontWeight: 700,
              borderRadius: 1.5,
              py: 1.25,
              '&:hover': { bgcolor: '#1D4ED8' },
              '&.Mui-disabled': { bgcolor: '#1E293B', color: '#475569' }
            }}
          >
            {isSending
              ? `Sending Campaign (${progress}%)...`
              : targetLeads.length === 0
              ? 'No "New Inquiry" Leads with Email Found'
              : `Launch Campaign to ${targetLeads.length} Lead${targetLeads.length !== 1 ? 's' : ''}`}
          </Button>
        </Paper>

        <Paper
          elevation={0}
          sx={{ p: 3, bgcolor: '#111827', border: '1px solid #1E293B', borderRadius: 2, display: 'flex', flexDirection: 'column' }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <VisibilityOutlinedIcon sx={{ color: '#38BDF8', fontSize: 19 }} />
            <Typography variant="subtitle1" sx={{ color: '#F8FAFC', fontWeight: 700 }}>
              2. Live Client Preview
            </Typography>
          </Box>

          <Box sx={{ p: 2.5, bgcolor: '#0F172A', borderRadius: 2, border: '1px solid #334155', flex: 1 }}>
            <Typography variant="caption" sx={{ color: '#64748B', display: 'block' }}>
              To: <strong style={{ color: '#CBD5E1' }}>{sampleLead.clientName}</strong>{' '}
              {sampleLead.email ? `<${sampleLead.email}>` : ''}
            </Typography>
            <Typography variant="body2" sx={{ color: '#F8FAFC', mt: 1, fontWeight: 700 }}>
              {previewSubject}
            </Typography>

            <Divider sx={{ borderColor: '#1E293B', my: 2 }} />

            <Typography variant="body2" sx={{ color: '#CBD5E1', whiteSpace: 'pre-line', lineHeight: 1.7 }}>
              {previewBody}
            </Typography>
          </Box>
        </Paper>
      </Box>
    </Box>
  );
};

export default EmailOutreach;
