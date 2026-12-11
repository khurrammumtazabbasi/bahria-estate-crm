import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Alert,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow
} from '@mui/material';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
import Papa from 'papaparse';
import { bulkImportCsvApi } from '../../services/batchService';

interface AgentCSVModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (msg: string) => void;
}

const AgentCSVModal: React.FC<AgentCSVModalProps> = ({ open, onClose, onSuccess }) => {
  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<Array<Record<string, string>>>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (!selectedFile.name.endsWith('.csv')) {
      setErrorMsg('Please select a valid .csv file.');
      return;
    }

    setFile(selectedFile);
    setErrorMsg('');

    Papa.parse<Record<string, string>>(selectedFile, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.data && results.data.length > 0) {
          setParsedData(results.data);
        } else {
          setErrorMsg('The selected CSV file is empty.');
        }
      },
      error: (err) => {
        setErrorMsg('Error reading CSV: ' + err.message);
      }
    });
  };

  const handleImport = async () => {
    if (parsedData.length === 0) {
      setErrorMsg('Please upload a CSV file with leads first.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const res = await bulkImportCsvApi({
        leads: parsedData,
        fileName: file?.name || 'Agent_Imported_Leads.csv'
      });

      if (res.success) {
        onSuccess(`Successfully imported ${res.count} leads into your pipeline!`);
        handleClose();
      }
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setErrorMsg(error.response?.data?.message || 'CSV import failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFile(null);
    setParsedData([]);
    setErrorMsg('');
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            bgcolor: '#1E293B',
            color: '#F8FAFC',
            borderRadius: 2,
            border: '1px solid #334155'
          }
        }
      }}
    >
      <DialogTitle sx={{ fontWeight: 700, borderBottom: '1px solid #334155' }}>
        Import My Leads (CSV)
      </DialogTitle>

      <DialogContent sx={{ pt: 2.5 }}>
        {errorMsg && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {errorMsg}
          </Alert>
        )}

        <Alert
          severity="info"
          sx={{
            mb: 2.5,
            bgcolor: 'rgba(37, 99, 235, 0.1)',
            color: '#93C5FD',
            border: '1px solid rgba(37, 99, 235, 0.25)',
            '& .MuiAlert-icon': { color: '#60A5FA' }
          }}
        >
          All leads in this CSV will be automatically assigned to your own account.
        </Alert>

        <Paper
          variant="outlined"
          sx={{
            p: 3,
            textAlign: 'center',
            bgcolor: '#0F172A',
            borderColor: '#334155',
            borderStyle: 'dashed',
            borderRadius: 2,
            mb: 2.5
          }}
        >
          <input
            accept=".csv"
            id="agent-csv-upload"
            type="file"
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />
          <label htmlFor="agent-csv-upload">
            <Button
              variant="outlined"
              component="span"
              startIcon={<CloudUploadOutlinedIcon />}
              sx={{
                borderColor: '#2563EB',
                color: '#60A5FA',
                textTransform: 'none',
                fontWeight: 600,
                mb: 1
              }}
            >
              Choose CSV File
            </Button>
          </label>

          {file ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 1, mt: 1 }}>
              <InsertDriveFileOutlinedIcon sx={{ color: '#4ADE80', fontSize: 18 }} />
              <Typography variant="body2" sx={{ color: '#4ADE80', fontWeight: 600 }}>
                {file.name} ({parsedData.length} rows detected)
              </Typography>
            </Box>
          ) : (
            <Typography variant="caption" sx={{ color: '#64748B', display: 'block', mt: 1 }}>
              Supported columns: clientName (or Name), phone, email, propertyType, sector, budget
            </Typography>
          )}
        </Paper>

        {parsedData.length > 0 && (
          <Box sx={{ maxHeight: 220, overflowY: 'auto', border: '1px solid #334155', borderRadius: 1.5 }}>
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ bgcolor: '#0F172A', color: '#94A3B8', borderColor: '#334155' }}>Name</TableCell>
                  <TableCell sx={{ bgcolor: '#0F172A', color: '#94A3B8', borderColor: '#334155' }}>Phone</TableCell>
                  <TableCell sx={{ bgcolor: '#0F172A', color: '#94A3B8', borderColor: '#334155' }}>Email</TableCell>
                  <TableCell sx={{ bgcolor: '#0F172A', color: '#94A3B8', borderColor: '#334155' }}>Sector</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {parsedData.slice(0, 5).map((row, idx) => (
                  <TableRow key={idx}>
                    <TableCell sx={{ color: '#F8FAFC', borderColor: '#334155' }}>
                      {row.clientName || row['Client Name'] || row.Name || row.name || '-'}
                    </TableCell>
                    <TableCell sx={{ color: '#CBD5E1', borderColor: '#334155' }}>
                      {row.phone || row.Phone || '-'}
                    </TableCell>
                    <TableCell sx={{ color: '#CBD5E1', borderColor: '#334155' }}>
                      {row.email || row.Email || '-'}
                    </TableCell>
                    <TableCell sx={{ color: '#CBD5E1', borderColor: '#334155' }}>
                      {row.sector || row.Sector || '-'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 2, borderTop: '1px solid #334155' }}>
        <Button onClick={handleClose} sx={{ color: '#94A3B8', textTransform: 'none' }}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleImport}
          disabled={loading || parsedData.length === 0}
          sx={{
            bgcolor: '#2563EB',
            textTransform: 'none',
            fontWeight: 600,
            '&:hover': { bgcolor: '#1D4ED8' }
          }}
        >
          {loading ? <CircularProgress size={20} color="inherit" /> : `Import ${parsedData.length} Leads`}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AgentCSVModal;
