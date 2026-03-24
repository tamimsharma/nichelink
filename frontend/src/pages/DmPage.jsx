import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';

import { io } from 'socket.io-client';
import { addMessage, fetchMessages, listConversations, setActiveConversation } from '../store/dmSlice';
import { createConversation } from '../store/dmSlice';
import api from '../lib/api';

export default function DmPage() {
  const dispatch = useDispatch();
  const token = useSelector((s) => s.auth.token);
  const { conversations, activeConversationId, messagesByConversation } = useSelector((s) => s.dm);

  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [message, setMessage] = useState('');
  const socketRef = useRef(null);

  const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

  const activeMessages = messagesByConversation[activeConversationId] || [];

  useEffect(() => {
    dispatch(listConversations());
  }, [dispatch]);

  useEffect(() => {
    let cancelled = false;
    if (!query.trim()) {
      setSearchResults([]);
      return () => {};
    }
    api
      .get(`/users/search?q=${encodeURIComponent(query.trim())}`)
      .then((r) => {
        if (!cancelled) setSearchResults(r.data);
      })
      .catch(() => {
        if (!cancelled) setSearchResults([]);
      });
    return () => {
      cancelled = true;
    };
  }, [query]);

  useEffect(() => {
    if (!token) return;
    const socket = io(apiBase, {
      auth: { token },
    });
    socketRef.current = socket;

    socket.on('dm:message', (payload) => {
      dispatch(addMessage(payload));
    });

    return () => {
      socket.disconnect();
    };
  }, [apiBase, dispatch, token]);

  const openConversation = async (id) => {
    dispatch(setActiveConversation(id));
    await dispatch(fetchMessages(id));
  };

  const handleStartConversation = async (otherUserId) => {
    const convo = await dispatch(createConversation(otherUserId)).unwrap();
    await dispatch(listConversations());
    await openConversation(convo._id);
    setQuery('');
    setSearchResults([]);
  };

  const handleSend = async () => {
    if (!activeConversationId || !message.trim()) return;
    const socket = socketRef.current;
    socket?.emit('dm:send', { conversationId: activeConversationId, body: message.trim() });
    setMessage('');
  };

  return (
    <Container sx={{ py: 4 }}>
      <Stack spacing={2}>
        <Typography variant="h4" fontWeight={900}>
          Direct messages
        </Typography>

        <Paper variant="outlined" sx={{ p: 2 }}>
          <Typography variant="body2" sx={{ opacity: 0.8 }}>
            Start a conversation by searching a user.
          </Typography>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={1} sx={{ mt: 1 }}>
            <TextField
              fullWidth
              label="Search by username or name"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </Stack>
          {searchResults.length > 0 && (
            <Stack spacing={1} sx={{ mt: 2 }}>
              {searchResults.map((u) => (
                <Paper key={u._id} variant="outlined" sx={{ p: 1 }}>
                  <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
                    <Typography variant="body2">
                      <b>{u.displayName}</b> @{u.username}
                    </Typography>
                    <Button size="small" variant="contained" onClick={() => handleStartConversation(u._id)}>
                      Message
                    </Button>
                  </Stack>
                </Paper>
              ))}
            </Stack>
          )}
        </Paper>

        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems="stretch">
          <Paper variant="outlined" sx={{ width: { xs: '100%', md: 320 } }}>
            <Typography sx={{ p: 2, fontWeight: 900 }}>Conversations</Typography>
            <Divider />
            <List dense>
              {conversations.map((c) => (
                <ListItemButton
                  key={c._id}
                  selected={c._id === activeConversationId}
                  onClick={() => openConversation(c._id)}
                >
                  <ListItemText primary={c._id} secondary={c.lastMessageAt ? new Date(c.lastMessageAt).toLocaleString() : '—'} />
                </ListItemButton>
              ))}
              {conversations.length === 0 && (
                <Typography sx={{ p: 2, opacity: 0.7 }}>No conversations.</Typography>
              )}
            </List>
          </Paper>

          <Paper variant="outlined" sx={{ flex: 1, p: 2, minHeight: 420 }}>
            <Stack spacing={1} sx={{ height: '100%' }}>
              <Typography fontWeight={900}>Messages</Typography>
              <Divider />
              <div style={{ flex: 1, overflow: 'auto' }}>
                <Stack spacing={1} sx={{ py: 1 }}>
                  {activeMessages.map((m) => (
                    <Paper key={m._id || m.createdAt} variant="outlined" sx={{ p: 1 }}>
                      <Typography variant="caption" sx={{ opacity: 0.8 }}>
                        {m.sender} · {m.createdAt ? new Date(m.createdAt).toLocaleTimeString() : ''}
                      </Typography>
                      <Typography>{m.body}</Typography>
                    </Paper>
                  ))}
                  {!activeConversationId && (
                    <Typography sx={{ opacity: 0.7 }}>Pick a conversation.</Typography>
                  )}
                </Stack>
              </div>
              <Stack direction="row" spacing={1}>
                <TextField
                  fullWidth
                  label="Type a message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  disabled={!activeConversationId}
                />
                <Button variant="contained" onClick={handleSend} disabled={!activeConversationId || !message.trim()}>
                  Send
                </Button>
              </Stack>
            </Stack>
          </Paper>
        </Stack>
      </Stack>
    </Container>
  );
}

