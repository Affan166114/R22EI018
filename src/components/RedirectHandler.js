import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  CircularProgress,
  Button,
  Chip,
} from '@mui/material';
import {
  Launch as LaunchIcon,
  Error as ErrorIcon,
  Timer as TimerIcon,
} from '@mui/icons-material';
import { mockAPI } from '../services/api';
import logger from '../utils/logger';

function RedirectHandler() {
  const { shortcode } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [urlData, setUrlData] = useState(null);
  const [redirecting, setRedirecting] = useState(false);

  const handleRedirect = useCallback(async () => {
    logger.info('Handling redirect for shortcode', { shortcode });
    
    if (!shortcode) {
      setError('Invalid shortcode');
      setLoading(false);
      return;
    }

    try {
      // Use mock API by default (no backend required)
      const api = mockAPI;
      
      // Get URL data to check if it exists and is valid
      const data = await api.getUrlStats(shortcode);
      setUrlData(data);
      
      // Check if URL is expired
      const isExpired = new Date(data.expires_at) < new Date();
      
      if (isExpired) {
        setError('This link has expired');
        setLoading(false);
        logger.warn('Attempted to access expired URL', { shortcode, expiresAt: data.expires_at });
        return;
      }

      // Log the redirect attempt
      logger.info('Redirecting to original URL', { 
        shortcode, 
        originalUrl: data.original_url,
        userAgent: navigator.userAgent,
        referrer: document.referrer,
        expiresAt: data.expires_at,
        isExpired: new Date(data.expires_at) < new Date()
      });

      // Start redirect process
      setRedirecting(true);
      
      // Simulate a brief delay to show the redirect message
      setTimeout(() => {
        // Redirect to the original URL
        window.location.href = data.original_url;
      }, 2000);

    } catch (error) {
      logger.error('Failed to handle redirect', { shortcode, error: error.message });
      
      if (error.response?.status === 404) {
        setError('Short link not found');
      } else if (error.response?.status === 410) {
        setError('This link has expired');
      } else {
        setError('Failed to redirect. Please try again.');
      }
      
      setLoading(false);
    }
  }, [shortcode]);

  useEffect(() => {
    handleRedirect();
  }, [handleRedirect]);

  const handleManualRedirect = () => {
    if (urlData && urlData.original_url) {
      logger.info('Manual redirect initiated', { shortcode, originalUrl: urlData.original_url });
      window.location.href = urlData.original_url;
    }
  };

  const goToHome = () => {
    navigate('/shorten');
  };

  if (loading) {
    return (
      <Container maxWidth="sm">
        <Box sx={{ 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          justifyContent: 'center', 
          minHeight: '60vh',
          textAlign: 'center'
        }}>
          <CircularProgress size={60} sx={{ mb: 3 }} />
          <Typography variant="h5" gutterBottom>
            Processing your request...
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Please wait while we redirect you to the destination.
          </Typography>
        </Box>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="sm">
        <Box sx={{ 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          justifyContent: 'center', 
          minHeight: '60vh',
          textAlign: 'center'
        }}>
          <ErrorIcon sx={{ fontSize: 80, color: 'error.main', mb: 3 }} />
          <Typography variant="h4" gutterBottom color="error">
            Redirect Failed
          </Typography>
          <Typography variant="h6" gutterBottom>
            {error}
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            The short link you're trying to access is not available or has expired.
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: 'center' }}>
            <Button
              variant="contained"
              onClick={goToHome}
              size="large"
            >
              Create New Short Link
            </Button>
            <Button
              variant="outlined"
              onClick={() => navigate('/statistics')}
              size="large"
            >
              View Statistics
            </Button>
          </Box>
        </Box>
      </Container>
    );
  }

  if (redirecting && urlData) {
    return (
      <Container maxWidth="sm">
        <Box sx={{ 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          justifyContent: 'center', 
          minHeight: '60vh',
          textAlign: 'center'
        }}>
          <LaunchIcon sx={{ fontSize: 80, color: 'primary.main', mb: 3 }} />
          <Typography variant="h4" gutterBottom>
            Redirecting...
          </Typography>
          <Typography variant="h6" gutterBottom>
            You're being redirected to:
          </Typography>
          <Typography 
            variant="body1" 
            sx={{ 
              wordBreak: 'break-all', 
              mb: 3, 
              p: 2, 
              bgcolor: 'grey.100', 
              borderRadius: 1,
              fontFamily: 'monospace'
            }}
          >
            {urlData.original_url}
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: 'center', mb: 3 }}>
            <Chip 
              icon={<TimerIcon />} 
              label={`Expires: ${new Date(urlData.expires_at).toLocaleDateString()}`}
              variant="outlined"
            />
            <Chip 
              label={`Clicks: ${urlData.clicks || 0}`}
              variant="outlined"
              color="primary"
            />
          </Box>

          <Button
            variant="contained"
            onClick={handleManualRedirect}
            startIcon={<LaunchIcon />}
            size="large"
          >
            Click here if not redirected automatically
          </Button>
          
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            You will be redirected automatically in a few seconds...
          </Typography>
        </Box>
      </Container>
    );
  }

  return null;
}

export default RedirectHandler;
