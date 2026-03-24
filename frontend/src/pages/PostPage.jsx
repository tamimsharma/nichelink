import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';

import api from '../lib/api';

function buildTree(comments) {
  const byId = new Map();
  const roots = [];
  comments.forEach((c) => byId.set(c._id, { ...c, replies: [] }));
  byId.forEach((node) => {
    if (node.parentComment && byId.has(String(node.parentComment))) {
      byId.get(String(node.parentComment)).replies.push(node);
    } else {
      roots.push(node);
    }
  });
  return roots;
}

function CommentNode({ node, depth, onReply }) {
  return (
    <Paper variant="outlined" sx={{ p: 1.5, ml: depth * 2 }}>
      <Typography variant="caption" sx={{ opacity: 0.8 }}>
        {node.author?.displayName || node.author?.username}
      </Typography>
      <Typography sx={{ whiteSpace: 'pre-wrap' }}>{node.content}</Typography>
      <Button size="small" onClick={() => onReply(node._id)}>
        Reply
      </Button>
      <Stack spacing={1} sx={{ mt: 1 }}>
        {node.replies.map((r) => (
          <CommentNode key={r._id} node={r} depth={depth + 1} onReply={onReply} />
        ))}
      </Stack>
    </Paper>
  );
}

export default function PostPage() {
  const { postId } = useParams();
  const user = useSelector((s) => s.auth.user);
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [error, setError] = useState(null);

  const [content, setContent] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  const [sending, setSending] = useState(false);

  const tree = useMemo(() => buildTree(comments), [comments]);

  const load = async () => {
    const [p, c] = await Promise.all([
      api.get(`/posts/${postId}`),
      api.get(`/comments/post/${postId}`),
    ]);
    setPost(p.data);
    setComments(c.data);
  };

  useEffect(() => {
    load().catch((e) => setError(e.response?.data?.message || e.message));
  }, [postId]);

  const sendComment = async () => {
    setSending(true);
    setError(null);
    try {
      await api.post(`/comments/post/${postId}`, { content, parentComment: replyTo });
      setContent('');
      setReplyTo(null);
      await load();
    } catch (e) {
      setError(e.response?.data?.message || e.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <Container sx={{ py: 4 }}>
      <Stack spacing={2}>
        {error && <Typography color="error">{error}</Typography>}

        {post && (
          <Paper variant="outlined" sx={{ p: 2 }}>
            <Typography variant="h5" fontWeight={900}>
              {post.title}
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.8 }}>
              {post.author?.displayName || post.author?.username} · {post.community?.name}
            </Typography>
            <Divider sx={{ my: 2 }} />
            <div dangerouslySetInnerHTML={{ __html: post.contentHtml }} />
          </Paper>
        )}

        <Paper variant="outlined" sx={{ p: 2 }}>
          <Typography fontWeight={900}>Comments</Typography>
          <Typography variant="body2" sx={{ opacity: 0.8 }}>
            Commenting requires Pro.
          </Typography>

          <Stack spacing={1} sx={{ mt: 2 }}>
            <TextField
              label={replyTo ? 'Reply' : 'New comment'}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              multiline
              minRows={2}
            />
            <Stack direction="row" spacing={1}>
              {replyTo && (
                <Button variant="outlined" onClick={() => setReplyTo(null)}>
                  Cancel reply
                </Button>
              )}
              <Button
                variant="contained"
                onClick={sendComment}
                disabled={!user || sending || !content.trim()}
              >
                {sending ? 'Sending…' : 'Send'}
              </Button>
            </Stack>
          </Stack>
        </Paper>

        <Stack spacing={1}>
          {tree.map((node) => (
            <CommentNode
              key={node._id}
              node={node}
              depth={0}
              onReply={(id) => setReplyTo(id)}
            />
          ))}
          {comments.length === 0 && <Typography sx={{ opacity: 0.7 }}>No comments yet.</Typography>}
        </Stack>
      </Stack>
    </Container>
  );
}

