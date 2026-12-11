import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Typography,
  Box,
  Alert,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow
} from '@mui/material';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
import Papa from 'papaparse';
import { AgentOption } from '../../types/user.types';
import { bulkImportCsvApi } from '../../services/batchService';

interface CSVImportModalProps {
  open: boolean;
  onClose: () => void;
  agents: AgentOption[];
  onSuccess: (msg: string) => void;
}

const CSVImportModal: React.FC<CSVImportModalProps> = ({ open, onClose, agents = [], onSuccess }) => {
  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<Array<Record<string, string>>>([]);
  const [selectedAgentId, setSelectedAgentId] = useState<string>('');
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
          setErrorMsg('The selected CSV file appears to be empty.');
        }
      },
      error: (err) => {
        setErrorMsg('Error parsing CSV: ' + err.message);
      }
    });
  };

  const handleImport = async () => {
    if (parsedData.length === 0) {
      setErrorMsg('No leads to import. Please upload a CSV file.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const res = await bulkImportCsvApi({
        leads: parsedData,
        assignToAgentId: selectedAgentId || undefined,
        fileName: file?.name || 'Imported_Leads.csv'
      });

      if (res.success) {
        onSuccess(`Imported ${res.count} leads under batch "${file?.name || 'CSV Batch'}"`);
        handleClose();
      }
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setErrorMsg(error.response?.data?.message || 'Failed to import CSV leads.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFile(null);
    setParsedData([]);
    setSelectedAgentId('');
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
      <DialogTitle sx={{ color: '#F8FAFC', fontWeight: 700, fontSize: '1.15rem' }}>
        Import Property Leads (CSV Spreadsheet)
      </DialogTitle>

      <DialogContent dividers sx={{ borderColor: '#334155' }}>
        {errorMsg && (
          <Alert severity="error" sx={{ mb: 2.5 }}>
            {errorMsg}
          </Alert>
        )}

        <Paper
          variant="outlined"
          sx={{
            p: 3.5,
            textAlign: 'center',
            bgcolor: '#0F172A',
            borderRadius: 2,
            border: '2px dashed #475569',
            cursor: 'pointer',
            mb: 3,
            '&:hover': { borderColor: '#38BDF8' }
          }}
          component="label"
        >
          <input type="file" accept=".csv" hidden onChange={handleFileChange} />
          {file ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <InsertDriveFileOutlinedIcon sx={{ fontSize: 40, color: '#38BDF8', mb: 1 }} />
              <Typography variant="subtitle2" sx={{ color: '#F8FAFC', fontWeight: 600 }}>
                {file.name}
              </Typography>
              <Typography variant="caption" sx={{ color: '#94A3B8', mt: 0.5 }}>
                Found {parsedData.length} records • Click to choose a different file
              </Typography>
            </Box>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <CloudUploadOutlinedIcon sx={{ fontSize: 40, color: '#94A3B8', mb: 1 }} />
              <Typography variant="subtitle2" sx={{ color: '#F8FAFC', fontWeight: 600 }}>
                Click to browse or drag and drop your CSV spreadsheet
              </Typography>
              <Typography variant="caption" sx={{ color: '#64748B', mt: 0.5 }}>
                Columns: clientName, phone, email, propertyType, sector, budget
              </Typography>
            </Box>
          )}
        </Paper>

        <TextField
          select
          fullWidth
          size="small"
          label="Assign entire batch to staff agent"
          value={selectedAgentId}
          onChange={(e) => setSelectedAgentId(e.target.value)}
          sx={{
            mb: 3,
            '& .MuiOutlinedInput-root': {
              bgcolor: '#0F172A',
              color: '#F8FAFC',
              borderRadius: 1.5,
              '& fieldset': { borderColor: '#475569' }
            },
            '& .MuiInputLabel-root': { color: '#94A3B8' }
          }}
        >
          <MenuItem value="">Unassigned (Master Agency Pool)</MenuItem>
          {agents.map((ag) => (
            <MenuItem key={ag._id} value={ag._id}>
              {ag.name} ({ag.role === 'admin' ? 'CEO Pool' : 'Sales Agent'})
            </MenuItem>
          ))}
        </TextField>

        {parsedData.length > 0 && (
          <Box>
            <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block', mb: 1, fontWeight: 600 }}>
              PREVIEW (First 3 of {parsedData.length} rows):
            </Typography>
            <TableContainer component={Paper} sx={{ bgcolor: '#0F172A', maxHeight: 180, border: '1px solid #334155' }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    {Object.keys(parsedData[0]).slice(0, 5).map((col) => (
                      <TableCell key={col} sx={{ color: '#94A3B8', fontWeight: 600, fontSize: '0.72rem' }}>
                        {col}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {parsedData.slice(0, 3).map((row, idx) => (
                    <TableRow key={idx}>
                      {Object.keys(row).slice(0, 5).map((col, cIdx) => (
                        <TableCell key={cIdx} sx={{ color: '#E2E8F0', fontSize: '0.72rem' }}>
                          {row[col]}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 2, borderColor: '#334155' }}>
        <Button onClick={handleClose} sx={{ color: '#94A3B8', textTransform: 'none' }}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleImport}
          disabled={loading || parsedData.length === 0}
          sx={{
            bgcolor: '#2563EB',
            color: '#FFFFFF',
            fontWeight: 600,
            textTransform: 'none',
            '&:hover': { bgcolor: '#1D4ED8' }
          }}
        >
          {loading ? <CircularProgress size={20} color="inherit" /> : `Import ${parsedData.length} Leads`}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CSVImportModal;
