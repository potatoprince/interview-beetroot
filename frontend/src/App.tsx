import React from 'react';
import { AppBar, Box, Container, Toolbar, Typography } from '@mui/material';
import { CoinView } from './CoinView';

export const App: React.FC = () => {
  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Crypto Price Tracker
          </Typography>
        </Toolbar>
      </AppBar>

      <Container sx={{ mt: 4, mb: 4 }}>
        <CoinView />
      </Container>
    </Box>
  );
};
