import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link as RouterLink } from 'react-router-dom';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';

import { fetchCommunities } from '../store/communitiesSlice';

export default function CommunitiesPage() {
  const dispatch = useDispatch();
  const { items, status, error } = useSelector((s) => s.communities);

  useEffect(() => {
    dispatch(fetchCommunities());
  }, [dispatch]);

  return (
    <Container sx={{ py: 4 }}>
      <Stack spacing={1} sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight={900}>
          Communities
        </Typography>
        <Typography variant="body2" sx={{ opacity: 0.8 }}>
          Browse tribes. Pro-only tribes require a Pro subscription.
        </Typography>
      </Stack>

      {status === 'failed' && (
        <Typography color="error">{error || 'Failed to load'}</Typography>
      )}

      <Grid container spacing={2}>
        {items.map((c) => (
          <Grid item xs={12} md={6} lg={4} key={c._id}>
            <Paper variant="outlined" sx={{ p: 2, height: '100%' }}>
              <Stack spacing={1}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Typography fontWeight={800}>{c.name}</Typography>
                  {c.isProOnly && <Chip size="small" label="Pro" color="warning" />}
                </Stack>
                <Typography variant="body2" sx={{ opacity: 0.8 }}>
                  {c.description || '—'}
                </Typography>
                <Button
                  component={RouterLink}
                  to={`/communities/${c.slug}`}
                  variant="contained"
                  size="small"
                >
                  Open
                </Button>
              </Stack>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
}

