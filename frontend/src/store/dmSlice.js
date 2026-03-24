import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api from '../lib/api';

export const listConversations = createAsyncThunk('dm/listConversations', async () => {
  const { data } = await api.get('/dm/conversations');
  return data;
});

export const createConversation = createAsyncThunk('dm/createConversation', async (otherUserId) => {
  const { data } = await api.post('/dm/conversations', { otherUserId });
  return data;
});

export const fetchMessages = createAsyncThunk('dm/fetchMessages', async (conversationId) => {
  const { data } = await api.get(`/dm/conversations/${conversationId}/messages`);
  return { conversationId, messages: data };
});

const dmSlice = createSlice({
  name: 'dm',
  initialState: {
    conversations: [],
    activeConversationId: null,
    messagesByConversation: {},
    status: 'idle',
    error: null,
  },
  reducers: {
    setActiveConversation(state, action) {
      state.activeConversationId = action.payload;
    },
    addMessage(state, action) {
      const { conversationId, message } = action.payload;
      const arr = state.messagesByConversation[conversationId] || [];
      state.messagesByConversation[conversationId] = [...arr, message];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(listConversations.fulfilled, (state, action) => {
        state.conversations = action.payload;
      })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        state.messagesByConversation[action.payload.conversationId] = action.payload.messages;
      });
  },
});

export const { setActiveConversation, addMessage } = dmSlice.actions;
export default dmSlice.reducer;

