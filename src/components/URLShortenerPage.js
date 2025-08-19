import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  Grid,
  Paper,
  IconButton,
  Chip,
  Link
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  ContentCopy as CopyIcon,
  Link as LinkIcon
} from '@mui/icons-material';
import { useLocation } from 'react-router-dom';

import myUrlService from '../services/urlService';
import myLogger from '../services/loggingMiddleware';

const URLShortenerPage = () => {
  const location = useLocation();
  const [formData, setFormData] = useState([
    { id: 1, originalUrl: '', customShortCode: '', validityMinutes: 30, errorList: {} }
  ]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [globalError, setGlobalError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loggingStatus, setLoggingStatus] = useState('unknown');

  useEffect(() => {
    if (location.state?.error) {
      setGlobalError(location.state.error);
      window.history.replaceState({}, document.title);
    }
    const checkLoggingStatus = async () => {
      try {
        const status = await myLogger.getServiceStatus();
        setLoggingStatus(status.status);
      } catch (error) {
        setLoggingStatus('offline');
      }
    };

    checkLoggingStatus();
  }, [location]);

  const addUrlForm = () => {
    if (formData.length < 5) {
      const newId = Math.max(...formData.map(form => form.id)) + 1;
      setFormData([...formData, {
        id: newId,
        originalUrl: '',
        customShortCode: '',
        validityMinutes: 30,
        errorList: {}
      }]);
    }
  };

  const removeUrlForm = (id) => {
    if (formData.length > 1) {
      setFormData(formData.filter(form => form.id !== id));
    }
  };

  const updateUrlForm = (id, field, value) => {
    setFormData(formData.map(form => 
      form.id === id 
        ? { ...form, [field]: value, errorList: { ...form.errorList, [field]: '' } }
        : form
    ));
  };

  const validateForm = (form) => {
    const errorList = {};

    // Validate URL
    if (!form.originalUrl.trim()) {
      errorList.originalUrl = 'URL is required';
    } else {
      try {
        new URL(form.originalUrl);
      } catch {
        errorList.originalUrl = 'Please enter a valid URL';
      }
    }

    // Validate custom shortcode if provided
    if (form.customShortCode && !/^[a-zA-Z0-9]{1,20}$/.test(form.customShortCode)) {
      errorList.customShortCode = 'Shortcode must be alphanumeric and max 20 characters';
    }

    // Validate validity minutes
    const validity = parseInt(form.validityMinutes);
    if (!validity || validity < 1 || validity > 525600) {
      errorList.validityMinutes = 'Validity must be between 1 and 525600 minutes';
    }

    return errorList;
  };

  const validateAllForms = () => {
    let hasErrors = false;
    const updatedForms = formData.map(form => {
      if (form.originalUrl.trim()) { // Only validate if URL is provided
        const errorList = validateForm(form);
        if (Object.keys(errorList).length > 0) {
          hasErrors = true;
        }
        return { ...form, errorList };
      }
      return form;
    });

    setFormData(updatedForms);
    return !hasErrors;
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      setGlobalError('');
      setSuccessMessage('');

      await myLogger.info('Starting bulk URL shortening process');
      const validEntries = formData.filter(entry => entry.originalUrl.trim());
      
      if (validEntries.length === 0) {
        setGlobalError('Please enter at least one URL');
        return;
      }
      if (!validateAllForms()) {
        setGlobalError('Please fix the validation errorList');
        return;
      }

      const processedUrls = [];
      const errorList = [];

      for (const entry of validEntries) {
        try {
          const result = await myUrlService.createShortUrl(
            entry.originalUrl,
            entry.customShortCode || null,
            parseInt(entry.validityMinutes)
          );
          processedUrls.push(result);
        } catch (error) {
          errorList.push({ entry, error: error.message });
        }
      }

      if (processedUrls.length > 0) {
        setResults(processedUrls);
        setSuccessMessage(`Successfully shortened ${processedUrls.length} URL(s)`);
        setFormData([
          { id: 1, originalUrl: '', customShortCode: '', validityMinutes: 30, errorList: {} }
        ]);

        await myLogger.info('Bulk URL shortening completed', {
          successCount: processedUrls.length,
          errorCount: errorList.length
        });
      }

      if (errorList.length > 0) {
        const errorMessages = errorList.map(e => `${e.form.originalUrl}: ${e.error}`).join(', ');
        setGlobalError(`Some URLs failed: ${errorMessages}`);
      }

    } catch (error) {
      await myLogger.error('Error in bulk URL shortening', { error: error.message });
      setGlobalError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setSuccessMessage('Copied to clipboard!');
      setTimeout(() => setSuccessMessage(''), 2000);
    } catch (error) {
      await myLogger.warn('Failed to copy to clipboard', { error: error.message });
    }
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Create Short URLs
      </Typography>
      <Typography variant="body1" color="textSecondary" paragraph>
        Transform your long URLs into short, manageable links. Customize validity periods and add personal shortcodes.
      </Typography>

      {globalError && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setGlobalError('')}>
          {globalError}
        </Alert>
      )}

      {successMessage && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccessMessage('')}>
          {successMessage}
        </Alert>
      )}

      {loggingStatus === 'offline' && (
        <Alert severity="info" sx={{ mb: 2 }}>
          Logging service is offline. Logs are being stored locally and the application will function normally.
        </Alert>
      )}

      {/* URL Forms */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Enter URLs to Shorten
          </Typography>
          
          {formData.map((form, index) => (
            <Paper key={form.id} elevation={1} sx={{ p: 2, mb: 2 }}>
              <Grid container spacing={2} alignItems="flex-start">
                <Grid item xs={12} md={5}>
                  <TextField
                    fullWidth
                    label="Original URL"
                    placeholder="https://example.com/very-long-url"
                    value={form.originalUrl}
                    onChange={(e) => updateUrlForm(form.id, 'originalUrl', e.target.value)}
                    error={!!form.errorList.originalUrl}
                    helperText={form.errorList.originalUrl}
                    required
                  />
                </Grid>
                
                <Grid item xs={12} md={3}>
                  <TextField
                    fullWidth
                    label="Custom Shortcode (Optional)"
                    placeholder="mycode"
                    value={form.customShortCode}
                    onChange={(e) => updateUrlForm(form.id, 'customShortCode', e.target.value)}
                    error={!!form.errorList.customShortCode}
                    helperText={form.errorList.customShortCode || 'Alphanumeric, max 20 chars'}
                  />
                </Grid>
                
                <Grid item xs={12} md={2}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Validity (minutes)"
                    value={form.validityMinutes}
                    onChange={(e) => updateUrlForm(form.id, 'validityMinutes', e.target.value)}
                    error={!!form.errorList.validityMinutes}
                    helperText={form.errorList.validityMinutes}
                    inputProps={{ min: 1, max: 525600 }}
                  />
                </Grid>
                
                <Grid item xs={12} md={2}>
                  <Box display="flex" alignItems="center" height="56px">
                    <Typography variant="body2" sx={{ mr: 1 }}>
                      URL {index + 1}
                    </Typography>
                    {formData.length > 1 && (
                      <IconButton 
                        color="error" 
                        onClick={() => removeUrlForm(form.id)}
                        size="small"
                      >
                        <DeleteIcon />
                      </IconButton>
                    )}
                  </Box>
                </Grid>
              </Grid>
            </Paper>
          ))}

          <Box display="flex" gap={2} mt={2}>
            {formData.length < 5 && (
              <Button
                startIcon={<AddIcon />}
                onClick={addUrlForm}
                variant="outlined"
              >
                Add Another URL
              </Button>
            )}
            
            <Button
              variant="contained"
              onClick={handleSubmit}
              disabled={loading}
              sx={{ ml: 'auto' }}
            >
              {loading ? 'Shortening...' : 'Shorten URLs'}
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Results */}
      {results.length > 0 && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Shortened URLs
            </Typography>
            
            {results.map((result, index) => (
              <Paper key={result.id} elevation={1} sx={{ p: 2, mb: 2 }}>
                <Grid container spacing={2} alignItems="center">
                  <Grid item xs={12} md={4}>
                    <Typography variant="subtitle2" color="textSecondary">
                      Original URL:
                    </Typography>
                    <Typography variant="body2" sx={{ wordBreak: 'break-all' }}>
                      {result.originalUrl}
                    </Typography>
                  </Grid>
                  
                  <Grid item xs={12} md={3}>
                    <Typography variant="subtitle2" color="textSecondary">
                      Short URL:
                    </Typography>
                    <Box display="flex" alignItems="center" gap={1}>
                      <Link 
                        href={result.shortUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        sx={{ wordBreak: 'break-all' }}
                      >
                        {result.shortUrl}
                      </Link>
                      <IconButton 
                        size="small" 
                        onClick={() => copyToClipboard(result.shortUrl)}
                      >
                        <CopyIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </Grid>
                  
                  <Grid item xs={12} md={2}>
                    <Typography variant="subtitle2" color="textSecondary">
                      Expires:
                    </Typography>
                    <Typography variant="body2">
                      {formatDateTime(result.expiresAt)}
                    </Typography>
                  </Grid>
                  
                  <Grid item xs={12} md={3}>
                    <Box display="flex" gap={1} flexWrap="wrap">
                      <Chip 
                        icon={<LinkIcon />} 
                        label={`Code: ${result.shortCode}`} 
                        size="small" 
                        variant="outlined"
                      />
                      <Chip 
                        label={`${result.validityMinutes}m validity`} 
                        size="small" 
                        color="primary"
                      />
                    </Box>
                  </Grid>
                </Grid>
              </Paper>
            ))}
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default URLShortenerPage;
