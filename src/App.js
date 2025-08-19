import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useParams } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Container from '@mui/material/Container';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import { useNavigate, useLocation } from 'react-router-dom';

import URLShortenerPage from './components/URLShortenerPage';
import StatisticsPage from './components/StatisticsPage';
import myUrlService from './services/urlService';
import myLogger from './services/loggingMiddleware';
import './utils/debugUtils';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

function RedirectHandler() {
  const { shortCode } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const handleRedirect = async () => {
      try {
        await myLogger.info('Attempting to redirect short URL', { shortCode });
        
        const urlEntry = await myUrlService.getUrlByShortCode(shortCode);
        
        if (!urlEntry) {
          await myLogger.warn('Short URL not found or expired', { shortCode });
          navigate('/', { state: { error: 'Short URL not found or expired' } });
          return;
        }

        await myUrlService.recordClick(shortCode, {
          source: document.referrer || 'direct',
          location: 'Unknown',
          userAgent: navigator.userAgent
        });

        await myLogger.info('Redirecting to original URL', {
          shortCode,
          originalUrl: urlEntry.originalUrl
        });

        window.location.href = urlEntry.originalUrl;
      } catch (error) {
        await myLogger.error('Error during redirect', { shortCode, error: error.message });
        navigate('/', { state: { error: 'Error processing redirect' } });
      }
    };

    if (shortCode) {
      handleRedirect();
    }
  }, [shortCode, navigate]);

  return (
    <Container>
      <Typography variant="h6" sx={{ mt: 4 }}>
        Redirecting...
      </Typography>
    </Container>
  );
}

function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`tabpanel-${index}`}
      aria-labelledby={`tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

function MainApp() {
  const navigate = useNavigate();
  const location = useLocation();
  const [tabValue, setTabValue] = React.useState(0);

    useEffect(() => {
    if (location.pathname === '/') {
      setTabValue(0);
    } else if (location.pathname === '/statistics') {
      setTabValue(1);
    }
  }, [location]);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
    if (newValue === 0) {
      navigate('/');
    } else if (newValue === 1) {
      navigate('/statistics');
    }
  };

  useEffect(() => {
    myLogger.info('URL Shortener App initialized');
    myUrlService.clearExpiredUrls();
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            My URL Shortener
          </Typography>
        </Toolbar>
      </AppBar>
      
      <Container maxWidth="lg">
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mt: 2 }}>
          <Tabs value={tabValue} onChange={handleTabChange} aria-label="navigation tabs">
            <Tab label="Shorten URLs" />
            <Tab label="Statistics" />
          </Tabs>
        </Box>
        
        <Routes>
          <Route 
            path="/" 
            element={
              <TabPanel value={tabValue} index={0}>
                <URLShortenerPage />
              </TabPanel>
            } 
          />
          <Route 
            path="/statistics" 
            element={
              <TabPanel value={tabValue} index={1}>
                <StatisticsPage />
              </TabPanel>
            } 
          />
          <Route path="/:shortCode" element={<RedirectHandler />} />
        </Routes>
      </Container>
    </ThemeProvider>
  );
}

function App() {
  return (
    <Router>
      <MainApp />
    </Router>
  );
}

export default App;
