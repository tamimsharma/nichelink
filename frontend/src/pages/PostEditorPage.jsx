import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';

import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

import api from '../lib/api';

export default function PostEditorPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [contentHtml, setContentHtml] = useState('');
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const quillModules = useMemo(
    () => ({
      toolbar: [
        [{ header: [1, 2, 3, false] }],
        ['bold', 'italic', 'underline', 'strike'],
        [{ list: 'ordered' }, { list: 'bullet' }],
        ['link', 'blockquote', 'code-block'],
        ['clean'],
      ],
    }),
    []
  );

  const onSave = async () => {
    setSaving(true);
    setError(null);
    try {
      await api.post(`/posts/community/${slug}`, { title, contentHtml });
      navigate(`/communities/${slug}`);
    } catch (e) {
      setError(e.response?.data?.message || e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Container sx={{ py: 4 }}>
      <Paper variant="outlined" sx={{ p: 3 }}>
        <Stack spacing={2}>
          <Typography variant="h5" fontWeight={900}>
            New post
          </Typography>
          {error && <Typography color="error">{error}</Typography>}
          <TextField
            label="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <div>
            <Typography variant="caption" sx={{ opacity: 0.75 }}>
              Content
            </Typography>
            <ReactQuill theme="snow" value={contentHtml} onChange={setContentHtml} modules={quillModules} />
          </div>
          <Stack direction="row" spacing={1}>
            <Button onClick={() => navigate(-1)} variant="outlined">
              Cancel
            </Button>
            <Button onClick={onSave} variant="contained" disabled={saving || !title || !contentHtml}>
              {saving ? 'Posting…' : 'Post'}
            </Button>
          </Stack>
        </Stack>
      </Paper>
    </Container>
  );
}

