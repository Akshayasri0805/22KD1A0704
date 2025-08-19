import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Grid,
  Paper,
  Chip,
  IconButton,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Link,
  Alert,
  Button,
  TextField,
  InputAdornment
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  ContentCopy as CopyIcon,
  Refresh as RefreshIcon,
  Search as SearchIcon,
  Link as LinkIcon,
  Analytics as AnalyticsIcon,
  Schedule as ScheduleIcon,
  MouseRounded as ClickIcon
} from '@mui/icons-material';

import myUrlService from '../services/urlService';
import myLogger from '../services/loggingMiddleware';

const StatisticsPage = () => {
  const [urls, setUrls] = useState([]);
  const [filteredUrls, setFilteredUrls] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    loadStatistics();
  }, []);

  useEffect(() => {
    // Filter URLs based on search term
    const filtered = urls.filter(url => 
      url.originalUrl.toLowerCase().includes(searchTerm.toLowerCase()) ||
      url.shortCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      url.shortUrl.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredUrls(filtered);
  }, [urls, searchTerm]);

  const loadStatistics = async () => {
    try {
      setLoading(true);
      await myLogger.info('Loading URL statistics');
      
      // Clean up expired URLs first
      myUrlService.clearExpiredUrls();
      
      const allUrls = myUrlService.getAllUrls();
      setUrls(allUrls.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
      
      await myLogger.info('Statistics loaded successfully', { 
        totalUrls: allUrls.length 
      });
    } catch (error) {
      await myLogger.error('Error loading statistics', { error: error.message });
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

  const getStatusChip = (url) => {
    const now = new Date();
    const expiry = new Date(url.expiresAt);
    
    if (now > expiry) {
      return <Chip label="Expired" color="error" size="small" />;
    }
    
    const timeLeft = expiry - now;
    const hoursLeft = Math.floor(timeLeft / (1000 * 60 * 60));
    const minutesLeft = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hoursLeft > 24) {
      const daysLeft = Math.floor(hoursLeft / 24);
      return <Chip label={`${daysLeft}d left`} color="success" size="small" />;
    } else if (hoursLeft > 0) {
      return <Chip label={`${hoursLeft}h ${minutesLeft}m left`} color="warning" size="small" />;
    } else {
      return <Chip label={`${minutesLeft}m left`} color="error" size="small" />;
    }
  };

  const getTotalClicks = () => {
    return urls.reduce((total, url) => total + url.clickCount, 0);
  };

  const getActiveUrls = () => {
    const now = new Date();
    return urls.filter(url => new Date(url.expiresAt) > now).length;
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
        <Typography>Loading statistics...</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          Analytics Dashboard
        </Typography>
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={loadStatistics}
          disabled={loading}
        >
          Refresh
        </Button>
      </Box>

      {successMessage && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccessMessage('')}>
          {successMessage}
        </Alert>
      )}

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <LinkIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
              <Typography variant="h4" component="div">
                {urls.length}
              </Typography>
              <Typography color="textSecondary">
                Total URLs
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <ScheduleIcon sx={{ fontSize: 40, color: 'success.main', mb: 1 }} />
              <Typography variant="h4" component="div">
                {getActiveUrls()}
              </Typography>
              <Typography color="textSecondary">
                Active URLs
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <ClickIcon sx={{ fontSize: 40, color: 'secondary.main', mb: 1 }} />
              <Typography variant="h4" component="div">
                {getTotalClicks()}
              </Typography>
              <Typography color="textSecondary">
                Total Clicks
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Search */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <TextField
            fullWidth
            placeholder="Search URLs by original URL, short code, or short URL..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
        </CardContent>
      </Card>

      {/* URL List */}
      {filteredUrls.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 4 }}>
            <AnalyticsIcon sx={{ fontSize: 60, color: 'text.disabled', mb: 2 }} />
            <Typography variant="h6" color="textSecondary">
              {urls.length === 0 ? 'No URLs created yet' : 'No URLs match your search'}
            </Typography>
            <Typography color="textSecondary">
              {urls.length === 0 
                ? 'Start by creating some shortened URLs on the Shorten URLs page'
                : 'Try a different search term'
              }
            </Typography>
          </CardContent>
        </Card>
      ) : (
        filteredUrls.map((url) => (
          <Accordion key={url.id} sx={{ mb: 1 }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Grid container spacing={2} alignItems="center" sx={{ width: '100%' }}>
                <Grid item xs={12} md={4}>
                  <Typography variant="subtitle1" sx={{ wordBreak: 'break-all' }}>
                    {url.originalUrl}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    Created: {formatDateTime(url.createdAt)}
                  </Typography>
                </Grid>
                
                <Grid item xs={12} md={3}>
                  <Box display="flex" alignItems="center" gap={1}>
                    <Link 
                      href={url.shortUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {url.shortUrl}
                    </Link>
                    <IconButton 
                      size="small" 
                      onClick={(e) => {
                        e.stopPropagation();
                        copyToClipboard(url.shortUrl);
                      }}
                    >
                      <CopyIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </Grid>
                
                <Grid item xs={6} md={2}>
                  <Typography variant="body2" color="textSecondary">
                    Clicks: {url.clickCount}
                  </Typography>
                </Grid>
                
                <Grid item xs={6} md={3}>
                  {getStatusChip(url)}
                </Grid>
              </Grid>
            </AccordionSummary>
            
            <AccordionDetails>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Typography variant="h6" gutterBottom>
                    URL Details
                  </Typography>
                  <Paper sx={{ p: 2 }}>
                    <Typography variant="body2" paragraph>
                      <strong>Short Code:</strong> {url.shortCode}
                    </Typography>
                    <Typography variant="body2" paragraph>
                      <strong>Created:</strong> {formatDateTime(url.createdAt)}
                    </Typography>
                    <Typography variant="body2" paragraph>
                      <strong>Expires:</strong> {formatDateTime(url.expiresAt)}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Validity:</strong> {url.validityMinutes} minutes
                    </Typography>
                  </Paper>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Typography variant="h6" gutterBottom>
                    Click History ({url.clicks.length} clicks)
                  </Typography>
                  
                  {url.clicks.length === 0 ? (
                    <Paper sx={{ p: 2, textAlign: 'center' }}>
                      <Typography color="textSecondary">
                        No clicks recorded yet
                      </Typography>
                    </Paper>
                  ) : (
                    <TableContainer component={Paper} sx={{ maxHeight: 300 }}>
                      <Table size="small" stickyHeader>
                        <TableHead>
                          <TableRow>
                            <TableCell>Timestamp</TableCell>
                            <TableCell>Source</TableCell>
                            <TableCell>Location</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {url.clicks
                            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
                            .map((click, index) => (
                            <TableRow key={index}>
                              <TableCell>
                                {formatDateTime(click.timestamp)}
                              </TableCell>
                              <TableCell>
                                {click.source === 'direct' ? 'Direct' : 
                                 click.source || 'Unknown'}
                              </TableCell>
                              <TableCell>
                                {click.location}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  )}
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>
        ))
      )}
    </Box>
  );
};

export default StatisticsPage;
