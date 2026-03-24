import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';

import api from '../lib/api';
import { fetchMe } from '../store/authSlice';

export default function BillingPage() {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const startStripeCheckout = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.post('/billing/create-checkout-session');
      window.location.href = data.url;
    } catch (e) {
      setError(e.response?.data?.message || e.message);
    } finally {
      setLoading(false);
    }
  };

  const devUpgrade = async () => {
    setLoading(true);
    setError(null);
    try {
      await api.post('/billing/dev/upgrade');
      await dispatch(fetchMe());
    } catch (e) {
      setError(e.response?.data?.message || e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container sx={{ py: 4 }}>
      <Paper variant="outlined" sx={{ p: 3 }}>
        <Stack spacing={2}>
          <Typography variant="h4" fontWeight={900}>
            Upgrade
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.8 }}>
            Current tier: <b>{user?.subscriptionTier || 'free'}</b>
          </Typography>
          {error && <Typography color="error">{error}</Typography>}
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={1}>
            <Button variant="contained" onClick={startStripeCheckout} disabled={loading}>
              Upgrade with Stripe (test)
            </Button>
            <Button variant="outlined" onClick={devUpgrade} disabled={loading}>
              Dev upgrade (no Stripe)
            </Button>
          </Stack>
        </Stack>
      </Paper>
    </Container>
  );
}

