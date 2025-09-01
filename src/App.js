import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { CssBaseline, Box } from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

// Import components
import Navigation from './components/Navigation';
import UrlShortener from './pages/UrlShortener';
import Statistics from './pages/Statistics';
import RedirectHandler from './components/RedirectHandler';

// Import logger
import logger from './utils/logger';

// Create a professional dark theme with vibrant accents
const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#00ff88', // Vibrant green
      light: '#66ffaa',
      dark: '#00cc6a',
      contrastText: '#000000',
    },
    secondary: {
      main: '#ff6b35', // Vibrant orange
      light: '#ff8f5a',
      dark: '#e55a2b',
      contrastText: '#ffffff',
    },
    background: {
      default: '#0a0a0a', // Deep black
      paper: '#1a1a1a', // Dark gray
    },
    text: {
      primary: '#ffffff',
      secondary: '#b0b0b0',
    },
    success: {
      main: '#00ff88',
      light: '#66ffaa',
      dark: '#00cc6a',
    },
    error: {
      main: '#ff4757',
      light: '#ff6b7a',
      dark: '#e63946',
    },
    warning: {
      main: '#ffa502',
      light: '#ffb84d',
      dark: '#e69400',
    },
    info: {
      main: '#3742fa',
      light: '#5f6cff',
      dark: '#2f3bdb',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 700,
      fontSize: '2.5rem',
    },
    h2: {
      fontWeight: 600,
      fontSize: '2rem',
    },
    h3: {
      fontWeight: 600,
      fontSize: '1.75rem',
    },
    h4: {
      fontWeight: 600,
      fontSize: '1.5rem',
    },
    h5: {
      fontWeight: 500,
      fontSize: '1.25rem',
    },
    h6: {
      fontWeight: 500,
      fontSize: '1.125rem',
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          background: 'linear-gradient(145deg, #1a1a1a 0%, #2a2a2a 100%)',
          border: '1px solid #333333',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
          backdropFilter: 'blur(10px)',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          textTransform: 'none',
          fontWeight: 600,
          boxShadow: '0 4px 12px rgba(0, 255, 136, 0.3)',
          '&:hover': {
            boxShadow: '0 6px 20px rgba(0, 255, 136, 0.4)',
            transform: 'translateY(-2px)',
          },
          transition: 'all 0.3s ease',
        },
        contained: {
          background: 'linear-gradient(45deg, #00ff88 0%, #00cc6a 100%)',
          '&:hover': {
            background: 'linear-gradient(45deg, #00cc6a 0%, #00ff88 100%)',
          },
        },
        outlined: {
          borderColor: '#00ff88',
          color: '#00ff88',
          '&:hover': {
            backgroundColor: 'rgba(0, 255, 136, 0.1)',
            borderColor: '#00cc6a',
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 8,
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid #333333',
            '&:hover': {
              borderColor: '#00ff88',
            },
            '&.Mui-focused': {
              borderColor: '#00ff88',
              boxShadow: '0 0 0 2px rgba(0, 255, 136, 0.2)',
            },
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontWeight: 500,
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: 'linear-gradient(90deg, #0a0a0a 0%, #1a1a1a 100%)',
          borderBottom: '1px solid #333333',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
        },
      },
    },
  },
});

function App() {
  React.useEffect(() => {
    logger.info('Application started', {
      userAgent: navigator.userAgent,
      url: window.location.href,
      timestamp: new Date().toISOString(),
    });
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <LocalizationProvider dateAdapter={AdapterDateFns}>
        <CssBaseline />
        <Router>
          <Box sx={{ 
            display: 'flex', 
            flexDirection: 'column', 
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a1a 50%, #0f0f0f 100%)',
            position: 'relative',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'radial-gradient(circle at 20% 80%, rgba(0, 255, 136, 0.1) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(255, 107, 53, 0.1) 0%, transparent 50%)',
              pointerEvents: 'none',
            },
          }}>
            <Navigation />
            <Box component="main" sx={{ flexGrow: 1, py: 3, position: 'relative', zIndex: 1 }}>
              <Routes>
                <Route path="/" element={<Navigate to="/shorten" replace />} />
                <Route path="/shorten" element={<UrlShortener />} />
                <Route path="/statistics" element={<Statistics />} />
                <Route path="/:shortcode" element={<RedirectHandler />} />
              </Routes>
            </Box>
          </Box>
        </Router>
      </LocalizationProvider>
    </ThemeProvider>
  );
}

export default App;
