import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Tabs,
  Tab,
  Box,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Link as LinkIcon,
  Analytics as AnalyticsIcon,
  Info as InfoIcon,
} from '@mui/icons-material';
import logger from '../utils/logger';

function Navigation() {
  const location = useLocation();
  const navigate = useNavigate();

  const handleTabChange = (event, newValue) => {
    logger.info('Navigation tab changed', { from: location.pathname, to: newValue });
    navigate(newValue);
  };

  const getCurrentTab = () => {
    if (location.pathname === '/shorten') return 0;
    if (location.pathname === '/statistics') return 1;
    return 0; // Default to first tab
  };

  const handleShowLogs = () => {
    logger.info('User requested to view logs');
    // In a real application, you might want to show logs in a modal or separate page
    const logs = logger.getLogs();
    console.log('Application Logs:', logs);
    alert(`Logs available in console. Total logs: ${logs.length}`);
  };

  return (
    <AppBar position="static" elevation={0}>
      <Toolbar sx={{ px: { xs: 2, md: 4 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
          <Box
            sx={{
              background: 'linear-gradient(45deg, #00ff88 0%, #00cc6a 100%)',
              borderRadius: '50%',
              width: 40,
              height: 40,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mr: 2,
              boxShadow: '0 4px 12px rgba(0, 255, 136, 0.3)',
            }}
          >
            <LinkIcon sx={{ color: '#000', fontSize: 20 }} />
          </Box>
          <Typography 
            variant="h5" 
            component="div" 
            sx={{ 
              fontWeight: 700,
              background: 'linear-gradient(45deg, #00ff88 0%, #ffffff 100%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            URL Shortener Pro
          </Typography>
        </Box>
        
        <Tabs 
          value={getCurrentTab()} 
          onChange={handleTabChange} 
          sx={{ 
            flexGrow: 1,
            '& .MuiTab-root': {
              color: '#b0b0b0',
              fontWeight: 500,
              fontSize: '1rem',
              textTransform: 'none',
              minWidth: 120,
              '&.Mui-selected': {
                color: '#00ff88',
              },
            },
            '& .MuiTabs-indicator': {
              backgroundColor: '#00ff88',
              height: 3,
              borderRadius: 2,
            },
          }}
        >
          <Tab
            icon={<LinkIcon />}
            label="Shorten URLs"
            value="/shorten"
            iconPosition="start"
          />
          <Tab
            icon={<AnalyticsIcon />}
            label="Statistics"
            value="/statistics"
            iconPosition="start"
          />
        </Tabs>
        
        <Tooltip title="View Application Logs">
          <IconButton
            color="inherit"
            onClick={handleShowLogs}
            sx={{ 
              ml: 2,
              background: 'rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              '&:hover': {
                background: 'rgba(0, 255, 136, 0.2)',
                borderColor: '#00ff88',
                transform: 'scale(1.05)',
              },
              transition: 'all 0.3s ease',
            }}
          >
            <InfoIcon />
          </IconButton>
        </Tooltip>
      </Toolbar>
    </AppBar>
  );
}

export default Navigation;
