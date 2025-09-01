import React, { useState, useEffect } from 'react';
import {
  Container,
  Card,
  CardContent,
  Typography,
  Box,
  Grid,
  Chip,
  IconButton,
  Tooltip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  CircularProgress,
  Alert,
  Snackbar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import {
  ContentCopy as CopyIcon,
  Launch as LaunchIcon,
  CheckCircle as CheckIcon,
  Analytics as AnalyticsIcon,
  ExpandMore as ExpandMoreIcon,
  LocationOn as LocationIcon,
  AccessTime as TimeIcon,
  Language as SourceIcon,
  Link as LinkIcon,
} from '@mui/icons-material';
import { format } from 'date-fns';
import { mockAPI } from '../services/api';
import logger from '../utils/logger';

function Statistics() {
  const [urls, setUrls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedUrl, setSelectedUrl] = useState(null);
  const [analyticsDialog, setAnalyticsDialog] = useState(false);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    fetchUrls();
  }, []);

  const fetchUrls = async () => {
    logger.info('Fetching URL statistics');
    setLoading(true);
    setError(null);

    try {
      // Use mock API by default (no backend required)
      const api = mockAPI;
      const data = await api.getAllShortUrls();
      setUrls(data);
      logger.info('URLs fetched successfully', { count: data.length });
    } catch (error) {
      logger.error('Failed to fetch URLs', error);
      setError('Failed to load URL statistics. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalytics = async (shortcode) => {
    logger.info('Fetching analytics for shortcode', { shortcode });
    setAnalyticsLoading(true);

    try {
      const api = mockAPI;
      const data = await api.getClickAnalytics(shortcode);
      setAnalyticsData(data);
      logger.info('Analytics fetched successfully', { shortcode, clickCount: data.clicks?.length });
    } catch (error) {
      logger.error('Failed to fetch analytics', error);
      setSnackbar({
        open: true,
        message: 'Failed to load analytics data',
        severity: 'error'
      });
    } finally {
      setAnalyticsLoading(false);
    }
  };

  const handleViewAnalytics = async (url) => {
    setSelectedUrl(url);
    setAnalyticsDialog(true);
    await fetchAnalytics(url.shortcode);
  };

  const copyToClipboard = async (text, index) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
      logger.info('URL copied to clipboard', { url: text });
    } catch (error) {
      logger.error('Failed to copy URL', error);
    }
  };

  const openUrl = (url) => {
    window.open(url, '_blank');
    logger.info('Opening URL', { url });
  };

  const handleSnackbarClose = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const isExpired = (expiryDate) => {
    return new Date(expiryDate) < new Date();
  };

  const getStatusColor = (url) => {
    if (isExpired(url.expires_at)) return 'error';
    return 'success';
  };

  const getStatusText = (url) => {
    if (isExpired(url.expires_at)) return 'Expired';
    return 'Active';
  };

  if (loading) {
    return (
      <Container maxWidth="lg">
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg">
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ textAlign: 'center', mb: 6 }}>
        <Typography 
          variant="h2" 
          component="h1" 
          gutterBottom 
          sx={{ 
            fontWeight: 700,
            background: 'linear-gradient(45deg, #00ff88 0%, #ffffff 100%)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            mb: 2,
          }}
        >
          URL Analytics Dashboard
        </Typography>
        <Typography 
          variant="h6" 
          color="text.secondary" 
          sx={{ 
            maxWidth: 600, 
            mx: 'auto',
            opacity: 0.8,
          }}
        >
          Track performance, monitor clicks, and analyze your shortened URLs
        </Typography>
      </Box>

      {urls.length === 0 ? (
        <Card sx={{ textAlign: 'center', py: 6 }}>
          <CardContent>
            <Box
              sx={{
                background: 'linear-gradient(45deg, #00ff88 0%, #00cc6a 100%)',
                borderRadius: '50%',
                width: 80,
                height: 80,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: 3,
                boxShadow: '0 8px 25px rgba(0, 255, 136, 0.3)',
              }}
            >
              <AnalyticsIcon sx={{ color: '#000', fontSize: 40 }} />
            </Box>
            <Typography 
              variant="h5" 
              align="center" 
              color="text.primary"
              sx={{ mb: 2, fontWeight: 600 }}
            >
              No Analytics Data Yet
            </Typography>
            <Typography 
              variant="body1" 
              align="center" 
              color="text.secondary"
              sx={{ mb: 4, opacity: 0.8 }}
            >
              Create some shortened URLs to see detailed analytics and performance metrics here.
            </Typography>
            <Button
              variant="contained"
              size="large"
              onClick={() => window.location.href = '/shorten'}
              startIcon={<LinkIcon />}
              sx={{
                background: 'linear-gradient(45deg, #00ff88 0%, #00cc6a 100%)',
                '&:hover': {
                  background: 'linear-gradient(45deg, #00cc6a 0%, #00ff88 100%)',
                  transform: 'translateY(-2px)',
                },
              }}
            >
              Create Your First URL
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {urls.map((url, index) => (
            <Grid item xs={12} key={index}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography variant="h6" gutterBottom>
                        Short URL: {url.short_url}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        Original: {url.original_url}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Shortcode: {url.shortcode}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1, flexDirection: 'column' }}>
                      <Chip 
                        label={getStatusText(url)} 
                        color={getStatusColor(url)}
                        size="small"
                      />
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <Tooltip title="Copy URL">
                          <IconButton
                            size="small"
                            onClick={() => copyToClipboard(url.short_url, index)}
                          >
                            {copiedIndex === index ? <CheckIcon color="success" /> : <CopyIcon />}
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Open URL">
                          <IconButton
                            size="small"
                            onClick={() => openUrl(url.short_url)}
                          >
                            <LaunchIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="View Analytics">
                          <IconButton
                            size="small"
                            onClick={() => handleViewAnalytics(url)}
                          >
                            <AnalyticsIcon />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </Box>
                  </Box>

                  <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 2 }}>
                    <Chip 
                      label={`Created: ${format(new Date(url.created_at), 'MMM dd, yyyy HH:mm')}`}
                      variant="outlined"
                      size="small"
                    />
                    <Chip 
                      label={`Expires: ${format(new Date(url.expires_at), 'MMM dd, yyyy HH:mm')}`}
                      variant="outlined"
                      size="small"
                    />
                    <Chip 
                      label={`Total Clicks: ${url.clicks || 0}`}
                      variant="outlined"
                      size="small"
                      color="primary"
                    />
                  </Box>

                  <Accordion>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                      <Typography variant="subtitle2">Quick Stats</Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Grid container spacing={2}>
                        <Grid item xs={12} sm={6} md={3}>
                          <Box sx={{ textAlign: 'center' }}>
                            <Typography variant="h4" color="primary">
                              {url.clicks || 0}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Total Clicks
                            </Typography>
                          </Box>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                          <Box sx={{ textAlign: 'center' }}>
                            <Typography variant="h4" color="secondary">
                              {Math.ceil((new Date(url.expires_at) - new Date()) / (1000 * 60 * 60 * 24))}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Days Remaining
                            </Typography>
                          </Box>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                          <Box sx={{ textAlign: 'center' }}>
                            <Typography variant="h4" color="info.main">
                              {url.shortcode.length}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Shortcode Length
                            </Typography>
                          </Box>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                          <Box sx={{ textAlign: 'center' }}>
                            <Typography variant="h4" color="success.main">
                              {isExpired(url.expires_at) ? 'No' : 'Yes'}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Currently Active
                            </Typography>
                          </Box>
                        </Grid>
                      </Grid>
                    </AccordionDetails>
                  </Accordion>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Analytics Dialog */}
      <Dialog
        open={analyticsDialog}
        onClose={() => setAnalyticsDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <AnalyticsIcon />
            Click Analytics - {selectedUrl?.shortcode}
          </Box>
        </DialogTitle>
        <DialogContent>
          {analyticsLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          ) : analyticsData ? (
            <Box>
              <Typography variant="h6" gutterBottom>
                Click Details ({analyticsData.clicks?.length || 0} clicks)
              </Typography>
              
              {analyticsData.clicks && analyticsData.clicks.length > 0 ? (
                <TableContainer component={Paper} variant="outlined">
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Timestamp</TableCell>
                        <TableCell>Source</TableCell>
                        <TableCell>Location</TableCell>
                        <TableCell>User Agent</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {analyticsData.clicks.map((click, index) => (
                        <TableRow key={index}>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <TimeIcon fontSize="small" />
                              {format(new Date(click.timestamp), 'MMM dd, yyyy HH:mm:ss')}
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <SourceIcon fontSize="small" />
                              {click.source}
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <LocationIcon fontSize="small" />
                              {click.location}
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {click.user_agent}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Alert severity="info">
                  No click data available for this URL.
                </Alert>
              )}
            </Box>
          ) : (
            <Alert severity="error">
              Failed to load analytics data.
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAnalyticsDialog(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleSnackbarClose} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
}

export default Statistics;
