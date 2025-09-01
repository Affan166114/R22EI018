import React, { useState } from 'react';
import {
  Container,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Box,
  Grid,
  Alert,
  Snackbar,
  CircularProgress,
  Chip,
  Divider,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Add as AddIcon,
  Remove as RemoveIcon,
  ContentCopy as CopyIcon,
  Launch as LaunchIcon,
  CheckCircle as CheckIcon,
  Link as LinkIcon,
} from '@mui/icons-material';
import { format } from 'date-fns';
import { validateUrlForm } from '../utils/validation';
import { mockAPI } from '../services/api';
import logger from '../utils/logger';

const MAX_URLS = 5;

function UrlShortener() {
  const [urlForms, setUrlForms] = useState([
    { originalUrl: '', shortcode: '', validityPeriod: '' }
  ]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [copiedIndex, setCopiedIndex] = useState(null);

  const handleInputChange = (index, field, value) => {
    logger.debug('Input changed', { index, field, value });
    
    const newUrlForms = [...urlForms];
    newUrlForms[index][field] = value;
    setUrlForms(newUrlForms);

    // Clear error for this field
    const newErrors = { ...errors };
    if (newErrors[`${index}-${field}`]) {
      delete newErrors[`${index}-${field}`];
      setErrors(newErrors);
    }
  };

  const addUrlForm = () => {
    if (urlForms.length < MAX_URLS) {
      logger.info('Adding new URL form', { currentCount: urlForms.length });
      setUrlForms([...urlForms, { originalUrl: '', shortcode: '', validityPeriod: '' }]);
    }
  };

  const removeUrlForm = (index) => {
    if (urlForms.length > 1) {
      logger.info('Removing URL form', { index });
      const newUrlForms = urlForms.filter((_, i) => i !== index);
      setUrlForms(newUrlForms);
      
      // Clear errors for removed form
      const newErrors = { ...errors };
      Object.keys(newErrors).forEach(key => {
        if (key.startsWith(`${index}-`)) {
          delete newErrors[key];
        }
      });
      setErrors(newErrors);
    }
  };

  const validateAllForms = () => {
    const allErrors = {};
    let hasErrors = false;

    urlForms.forEach((form, index) => {
      if (!form.originalUrl.trim()) {
        allErrors[`${index}-originalUrl`] = 'URL is required';
        hasErrors = true;
        return;
      }

      const validation = validateUrlForm(form);
      if (!validation.isValid) {
        Object.keys(validation.errors).forEach(field => {
          allErrors[`${index}-${field}`] = validation.errors[field];
        });
        hasErrors = true;
      }
    });

    setErrors(allErrors);
    return !hasErrors;
  };

  const handleSubmit = async () => {
    logger.info('Submitting URL shortening request', { urlCount: urlForms.length });
    
    if (!validateAllForms()) {
      setSnackbar({
        open: true,
        message: 'Please fix the errors before submitting',
        severity: 'error'
      });
      return;
    }

    setLoading(true);
    setResults([]);

    try {
      // Use mock API by default (no backend required)
      const api = mockAPI;
      
      const promises = urlForms.map(async (form, index) => {
        try {
          const result = await api.createShortUrl(form);
          return { success: true, data: result, index };
        } catch (error) {
          logger.error('Failed to create short URL', { index, error: error.message });
          return { 
            success: false, 
            error: error.response?.data?.message || error.message, 
            index,
            originalData: form 
          };
        }
      });

      const results = await Promise.all(promises);
      const successful = results.filter(r => r.success).map(r => r.data);
      const failed = results.filter(r => !r.success);

      setResults(successful);

      if (successful.length > 0) {
        setSnackbar({
          open: true,
          message: `Successfully created ${successful.length} short URL(s)`,
          severity: 'success'
        });
      }

      if (failed.length > 0) {
        setSnackbar({
          open: true,
          message: `${failed.length} URL(s) failed to create. Check the errors below.`,
          severity: 'warning'
        });
      }

      logger.info('URL shortening completed', { 
        successful: successful.length, 
        failed: failed.length 
      });

    } catch (error) {
      logger.error('URL shortening failed', error);
      setSnackbar({
        open: true,
        message: 'An unexpected error occurred. Please try again.',
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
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
          Shorten Your URLs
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
          Transform long URLs into short, shareable links with advanced analytics and tracking
        </Typography>
      </Box>

      <Card sx={{ mb: 4, position: 'relative', overflow: 'visible' }}>
        <Box
          sx={{
            position: 'absolute',
            top: -20,
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'linear-gradient(45deg, #00ff88 0%, #00cc6a 100%)',
            borderRadius: '50%',
            width: 40,
            height: 40,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 20px rgba(0, 255, 136, 0.4)',
          }}
        >
          <LinkIcon sx={{ color: '#000', fontSize: 20 }} />
        </Box>
        <CardContent sx={{ pt: 4 }}>
          <Typography 
            variant="h5" 
            gutterBottom 
            sx={{ 
              fontWeight: 600,
              textAlign: 'center',
              mb: 3,
            }}
          >
            Create Short Links
          </Typography>
          <Typography 
            variant="body1" 
            color="text.secondary" 
            sx={{ 
              mb: 4, 
              textAlign: 'center',
              opacity: 0.8,
            }}
          >
            You can shorten up to {MAX_URLS} URLs at once. Each URL will default to 30 minutes validity if not specified.
          </Typography>
          <Alert severity="info" sx={{ mb: 3 }}>
            <Typography variant="body2">
              <strong>Tip:</strong> Use real website URLs like google.com, github.com, or wikipedia.org. 
              Avoid example domains (example.com, test.com) as they are reserved for documentation.
            </Typography>
          </Alert>

          {urlForms.map((form, index) => (
            <Box key={index} sx={{ mb: 3 }}>
              <Grid container spacing={2} alignItems="flex-start">
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Original URL"
                    value={form.originalUrl}
                    onChange={(e) => handleInputChange(index, 'originalUrl', e.target.value)}
                    error={!!errors[`${index}-originalUrl`]}
                    helperText={errors[`${index}-originalUrl`]}
                    placeholder="https://example.com"
                    disabled={loading}
                  />
                </Grid>
                <Grid item xs={12} md={2}>
                  <TextField
                    fullWidth
                    label="Custom Shortcode (optional)"
                    value={form.shortcode}
                    onChange={(e) => handleInputChange(index, 'shortcode', e.target.value)}
                    error={!!errors[`${index}-shortcode`]}
                    helperText={errors[`${index}-shortcode`]}
                    placeholder="my-link"
                    disabled={loading}
                  />
                </Grid>
                <Grid item xs={12} md={2}>
                  <TextField
                    fullWidth
                    label="Validity (minutes)"
                    type="number"
                    value={form.validityPeriod}
                    onChange={(e) => handleInputChange(index, 'validityPeriod', e.target.value)}
                    error={!!errors[`${index}-validityPeriod`]}
                    helperText={errors[`${index}-validityPeriod`] || 'Default: 30'}
                    placeholder="30"
                    disabled={loading}
                  />
                </Grid>
                <Grid item xs={12} md={2}>
                  <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                    {urlForms.length > 1 && (
                      <Tooltip title="Remove URL">
                        <IconButton
                          color="error"
                          onClick={() => removeUrlForm(index)}
                          disabled={loading}
                        >
                          <RemoveIcon />
                        </IconButton>
                      </Tooltip>
                    )}
                    {index === urlForms.length - 1 && urlForms.length < MAX_URLS && (
                      <Tooltip title="Add another URL">
                        <IconButton
                          color="primary"
                          onClick={addUrlForm}
                          disabled={loading}
                        >
                          <AddIcon />
                        </IconButton>
                      </Tooltip>
                    )}
                  </Box>
                </Grid>
              </Grid>
              {index < urlForms.length - 1 && <Divider sx={{ mt: 2 }} />}
            </Box>
          ))}

          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
            <Button
              variant="contained"
              size="large"
              onClick={handleSubmit}
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} /> : <LinkIcon />}
              sx={{ 
                minWidth: 250,
                height: 56,
                fontSize: '1.1rem',
                fontWeight: 600,
                background: 'linear-gradient(45deg, #00ff88 0%, #00cc6a 100%)',
                '&:hover': {
                  background: 'linear-gradient(45deg, #00cc6a 0%, #00ff88 100%)',
                  transform: 'translateY(-2px)',
                  boxShadow: '0 8px 25px rgba(0, 255, 136, 0.4)',
                },
                '&:disabled': {
                  background: 'rgba(255, 255, 255, 0.1)',
                  color: 'rgba(255, 255, 255, 0.3)',
                },
              }}
            >
              {loading ? 'Creating Short Links...' : 'Create Short Links'}
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Results Section */}
      {results.length > 0 && (
        <Card sx={{ position: 'relative', overflow: 'visible' }}>
          <Box
            sx={{
              position: 'absolute',
              top: -20,
              left: '50%',
              transform: 'translateX(-50%)',
              background: 'linear-gradient(45deg, #00ff88 0%, #00cc6a 100%)',
              borderRadius: '50%',
              width: 40,
              height: 40,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 20px rgba(0, 255, 136, 0.4)',
            }}
          >
            <CheckIcon sx={{ color: '#000', fontSize: 20 }} />
          </Box>
          <CardContent sx={{ pt: 4 }}>
            <Typography 
              variant="h5" 
              gutterBottom 
              sx={{ 
                fontWeight: 600,
                textAlign: 'center',
                mb: 3,
              }}
            >
              Your Shortened URLs
            </Typography>
            <Grid container spacing={2}>
              {results.map((result, index) => (
                <Grid item xs={12} key={index}>
                  <Card variant="outlined" sx={{ p: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Typography variant="subtitle2" color="text.secondary">
                        Original: {result.original_url}
                      </Typography>
                      <Chip 
                        label={result.is_active ? 'Active' : 'Expired'} 
                        color={result.is_active ? 'success' : 'error'}
                        size="small"
                      />
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <Typography variant="h6" component="div" sx={{ fontFamily: 'monospace' }}>
                        {result.short_url}
                      </Typography>
                      <Tooltip title="Copy URL">
                        <IconButton
                          size="small"
                          onClick={() => copyToClipboard(result.short_url, index)}
                        >
                          {copiedIndex === index ? <CheckIcon color="success" /> : <CopyIcon />}
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Open URL">
                        <IconButton
                          size="small"
                          onClick={() => openUrl(result.short_url)}
                        >
                          <LaunchIcon />
                        </IconButton>
                      </Tooltip>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                      <Chip 
                        label={`Created: ${format(new Date(result.created_at), 'MMM dd, yyyy HH:mm')}`}
                        variant="outlined"
                        size="small"
                      />
                      <Chip 
                        label={`Expires: ${format(new Date(result.expires_at), 'MMM dd, yyyy HH:mm')}`}
                        variant="outlined"
                        size="small"
                      />
                      <Chip 
                        label={`Clicks: ${result.clicks || 0}`}
                        variant="outlined"
                        size="small"
                      />
                    </Box>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
      )}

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

export default UrlShortener;
