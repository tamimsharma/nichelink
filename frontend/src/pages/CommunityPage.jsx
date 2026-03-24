import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link as RouterLink, useParams } from 'react-router-dom';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';

import api from '../lib/api';
import { fetchCommunity, joinCommunity } from '../store/communitiesSlice';

export default function CommunityPage() {
  const { slug } = useParams();
  const dispatch = useDispatch();
  const community = useSelector((s) => s.communities.active);
  const token = useSelector((s) => s.auth.token);
  const user = useSelector((s) => s.auth.user);

  const [posts, setPosts] = useState([]);
  const [error, setError] = useState(null);

  const canPost = useMemo(() => {
    return user?.subscriptionTier === 'pro' || user?.role === 'Admin';
  }, [user?.subscriptionTier, user?.role]);

  useEffect(() => {
    dispatch(fetchCommunity(slug));
    api
      .get(`/posts/community/${slug}`)
      .then((r) => setPosts(r.data))
      .catch((e) => setError(e.response?.data?.message || e.message));
  }, [dispatch, slug]);

  const handleJoin = async () => {
    setError(null);
    try {
      await dispatch(joinCommunity(slug)).unwrap();
      await dispatch(fetchCommunity(slug));
    } catch (e) {
      setError(e?.message || 'Join failed');
    }
  };

  return (
    <Container sx={{ py: 4 }}>
      <Stack spacing={2}>
        <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" spacing={2}>
          <Stack spacing={0.5}>
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography variant="h4" fontWeight={900}>
                {community?.name || slug}
              </Typography>
              {community?.isProOnly && <Chip size="small" label="Pro" color="warning" />}
            </Stack>
            <Typography variant="body2" sx={{ opacity: 0.8 }}>
              {community?.description || '—'}
            </Typography>
          </Stack>

          <Stack direction="row" spacing={1}>
            {token && (
              <Button onClick={handleJoin} variant="outlined">
                Join
              </Button>
            )}
            {token && (
              <Button
                component={RouterLink}
                to={`/communities/${slug}/new-post`}
                variant="contained"
                disabled={!canPost}
              >
                New post
              </Button>
            )}
          </Stack>
        </Stack>

        {error && <Typography color="error">{error}</Typography>}

        <Divider />

        <Stack spacing={2}>
          {posts.map((p) => (
            <Paper key={p._id} variant="outlined" sx={{ p: 2 }}>
              <Typography
                component={RouterLink}
                to={`/posts/${p._id}`}
                sx={{ fontWeight: 900, textDecoration: 'none', color: 'inherit' }}
              >
                {p.title}
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.8 }}>
                by {p.author?.displayName || p.author?.username}
              </Typography>
              <Typography
                variant="body2"
                sx={{ opacity: 0.85, mt: 1 }}
                dangerouslySetInnerHTML={{ __html: p.contentHtml?.slice(0, 280) + (p.contentHtml?.length > 280 ? '…' : '') }}
              />
            </Paper>
          ))}
          {posts.length === 0 && (
            <Typography sx={{ opacity: 0.7 }}>No posts yet.</Typography>
          )}
        </Stack>
      </Stack>
    </Container>
  );
}

