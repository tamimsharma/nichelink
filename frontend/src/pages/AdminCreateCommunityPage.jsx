import { useState } from 'react';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';

import api from '../lib/api';

export default function AdminCreateCommunityPage() {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isProOnly, setIsProOnly] = useState(false);
  const [error, setError] = useState(null);
  const [created, setCreated] = useState(null);

  const create = async () => {
    setError(null);
    setCreated(null);
    try {
      const { data } = await api.post('/communities', { name, description, isProOnly });
      setCreated(data);
      setName('');
      setDescription('');
      setIsProOnly(false);
    } catch (e) {
      setError(e.response?.data?.message || e.message);
    }
  };

  return (
    <Container sx={{ py: 4 }}>
      <Paper variant="outlined" sx={{ p: 3, maxWidth: 720 }}>
        <Stack spacing={2}>
          <Typography variant="h4" fontWeight={900}>
            Admin: Create community
          </Typography>
          {error && <Typography color="error">{error}</Typography>}
          {created && (
            <Typography color="success.main">
              Created: {created.name} ({created.slug})
            </Typography>
          )}
          <TextField label="Name" value={name} onChange={(e) => setName(e.target.value)} />
          <TextField
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            multiline
            minRows={2}
          />
          <FormControlLabel
            control={<Switch checked={isProOnly} onChange={(e) => setIsProOnly(e.target.checked)} />}
            label="Pro-only community"
          />
          <Button variant="contained" onClick={create} disabled={!name}>
            Create
          </Button>
        </Stack>
      </Paper>
    </Container>
  );
}

