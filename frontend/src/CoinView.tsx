import React, { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  FormControl,
  LinearProgress,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import DeleteIcon from '@mui/icons-material/Delete';

export interface Coin {
  id: number;
  name: string;
  symbol: string;
  coingeckoId: string;
  lastPriceUsd: string | null;
  history?: { id: number; priceUsd: string; createdAt: string }[];
}

const API_BASE = 'http://localhost:3000';

interface PopularCoinOption {
  id: string; // coingecko id
  symbol: string;
  name: string;
  currentPriceUsd: number | null;
}

export const CoinView: React.FC = () => {
  const [coins, setCoins] = useState<Coin[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const [name, setName] = useState('');
  const [symbol, setSymbol] = useState('');
  const [coingeckoId, setCoingeckoId] = useState('');

  const [popular, setPopular] = useState<PopularCoinOption[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [selectedCoinId, setSelectedCoinId] = useState<number | null>(null);

  const loadCoins = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/coins`);
      const data = await res.json();
      setCoins(data);
      setLastUpdated(new Date());
      setError(null);
    } catch (e) {
      setError('Failed to load coins');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCoins();
    const id = setInterval(loadCoins, 5000);
    const loadPopular = async () => {
      try {
        const res = await fetch(`${API_BASE}/coins/popular?limit=50`);
        const data = await res.json();
        const list = Array.isArray(data) ? data : [];
        setPopular(list as PopularCoinOption[]);
      } catch {
        // ignore errors
      }
    };
    loadPopular();
    return () => clearInterval(id);
  }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !symbol.trim() || !coingeckoId.trim()) {
      setError('All fields are required');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/coins`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, symbol, coingeckoId }),
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || 'Request failed');
      }
      setName('');
      setSymbol('');
      setCoingeckoId('');
      setError(null);
      loadCoins();
    } catch (e) {
      setError('Failed to add coin (check id and server)');
    }
  };

  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const res = await fetch(`${API_BASE}/coins/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        throw new Error('Delete failed');
      }
      if (selectedCoinId === id) {
        setSelectedCoinId(null);
      }
      setError(null);
      loadCoins();
    } catch (e) {
      setError('Failed to delete coin');
    }
  };

  const selectedCoin =
    selectedCoinId != null ? coins.find((c) => c.id === selectedCoinId) ?? null : null;

  const getPriceTrend = (history: { priceUsd: string }[] | undefined) => {
    if (!history || history.length < 10) return null;

    const latest = parseFloat(history[0].priceUsd);
    const tenth = parseFloat(history[9].priceUsd);
    if (latest > tenth) return 'up';
    if (latest < tenth) return 'down';
    return 'neutral';
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {error && (
        <Box mb={2}>
          <Alert severity="error">{error}</Alert>
        </Box>
      )}

      <Box>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Add Coin
            </Typography>
            <Box
              component="form"
              onSubmit={onSubmit}
              sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}
            >
              <FormControl size="small" sx={{ minWidth: 220 }}>
                <Select
                  displayEmpty
                  value={selectedId}
                  onChange={(e) => {
                    const val = e.target.value as string;
                    setSelectedId(val);
                    const found = popular.find((p) => p.id === val);
                    if (found) {
                      setName(found.name);
                      setSymbol(found.symbol);
                      setCoingeckoId(found.id);
                    }
                  }}
                  renderValue={(val) => {
                    if (!val) {
                      return 'Choose from popular coins';
                    }
                    const found = popular.find((p) => p.id === val);
                    return found ? `${found.name} (${found.symbol})` : val;
                  }}
                >
                  <MenuItem value="">
                    <em>Choose from popular coins</em>
                  </MenuItem>
                  {popular.map((p) => (
                    <MenuItem key={p.id} value={p.id}>
                      {p.name} ({p.symbol})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TextField
                label="Name"
                size="small"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <TextField
                label="Symbol (e.g. BTC)"
                size="small"
                value={symbol}
                onChange={(e) => setSymbol(e.target.value)}
              />
              <TextField
                label="CoinGecko id (e.g. bitcoin)"
                size="small"
                value={coingeckoId}
                onChange={(e) => setCoingeckoId(e.target.value)}
              />
              <Button
                type="submit"
                variant="contained"
                startIcon={<AddIcon />}
                sx={{ whiteSpace: 'nowrap' }}
              >
                Add
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 3fr) minmax(0, 2fr)' },
          alignItems: 'flex-start',
          gap: 3,
        }}
      >
        <Box sx={{ maxWidth: 700, width: '100%', justifySelf: { md: 'center' } }}>
          <Card>
          {loading && <LinearProgress />}
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Tracked Coins
            </Typography>
            {lastUpdated && (
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                Last updated: {lastUpdated.toLocaleTimeString()}
              </Typography>
            )}
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Symbol</TableCell>
                  <TableCell>Last Price (USD)</TableCell>
                  <TableCell width="50"></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {coins.map((c) => (
                  <TableRow
                    key={c.id}
                    hover
                    selected={c.id === selectedCoinId}
                    onClick={() => setSelectedCoinId(c.id)}
                    sx={{ cursor: 'pointer' }}
                  >
                    <TableCell>{c.name}</TableCell>
                    <TableCell>{c.symbol}</TableCell>
                    <TableCell>{c.lastPriceUsd ?? '-'}</TableCell>
                    <TableCell>
                      <Button
                        size="small"
                        color="error"
                        onClick={(e) => handleDelete(c.id, e)}
                        sx={{ minWidth: 'auto', p: 0.5 }}
                      >
                        <DeleteIcon fontSize="small" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
          </Card>
        </Box>

        {selectedCoin && selectedCoin.history && selectedCoin.history.length > 0 && (
          <Box>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <Typography variant="h6">
                    Price History
                  </Typography>
                  {getPriceTrend(selectedCoin.history) === 'up' && (
                    <TrendingUpIcon sx={{ color: 'success.main' }} />
                  )}
                  {getPriceTrend(selectedCoin.history) === 'down' && (
                    <TrendingDownIcon sx={{ color: 'error.main' }} />
                  )}
                </Box>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  {selectedCoin.name} ({selectedCoin.symbol})
                </Typography>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Time</TableCell>
                      <TableCell align="right">Price (USD)</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {selectedCoin.history.map((h) => (
                      <TableRow key={h.id}>
                        <TableCell>{new Date(h.createdAt).toLocaleTimeString()}</TableCell>
                        <TableCell align="right">{h.priceUsd}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </Box>
        )}
      </Box>
    </Box>
  );
};
