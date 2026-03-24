import { useEffect, useState } from 'react';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';

import api from '../lib/api';

export default function ProjectMatchesPage() {
  const [items, setItems] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');
  const [error, setError] = useState(null);

  const load = async () => {
    const { data } = await api.get('/project-matches');
    setItems(data);
  };

  useEffect(() => {
    load().catch((e) => setError(e.response?.data?.message || e.message));
  }, []);

  const create = async () => {
    setError(null);
    try {
      await api.post('/project-matches', {
        title,
        description,
        tags: tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      });
      setTitle('');
      setDescription('');
      setTags('');
      await load();
    } catch (e) {
      setError(e.response?.data?.message || e.message);
    }
  };

  return (
    <Container sx={{ py: 4 }}>
      <Stack spacing={2}>
        <Typography variant="h4" fontWeight={900}>
          Project Match (Pro)
        </Typography>
        {error && <Typography color="error">{error}</Typography>}

        <Paper variant="outlined" sx={{ p: 2 }}>
          <Typography fontWeight={900}>Post a collaboration request</Typography>
          <Stack spacing={2} sx={{ mt: 2 }}>
            <TextField label="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
            <TextField
              label="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              multiline
              minRows={3}
            />
            <TextField
              label="Tags (comma separated)"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
            />
            <Button variant="contained" onClick={create} disabled={!title || !description}>
              Post
            </Button>
          </Stack>
        </Paper>

        <Divider />

        <Stack spacing={1}>
          {items.map((m) => (
            <Paper key={m._id} variant="outlined" sx={{ p: 2 }}>
              <Typography fontWeight={900}>{m.title}</Typography>
              <Typography variant="body2" sx={{ opacity: 0.8, whiteSpace: 'pre-wrap', mt: 1 }}>
                {m.description}
              </Typography>
              {m.tags?.length ? (
                <Typography variant="caption" sx={{ opacity: 0.7 }}>
                  Tags: {m.tags.join(', ')}
                </Typography>
              ) : null}
            </Paper>
          ))}
          {items.length === 0 && <Typography sx={{ opacity: 0.7 }}>No posts yet.</Typography>}
        </Stack>
      </Stack>
    </Container>
  );
}

