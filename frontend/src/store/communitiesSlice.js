import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api from '../lib/api';

export const fetchCommunities = createAsyncThunk('communities/list', async () => {
  const { data } = await api.get('/communities');
  return data;
});

export const fetchCommunity = createAsyncThunk('communities/get', async (slug) => {
  const { data } = await api.get(`/communities/${slug}`);
  return data;
});

export const joinCommunity = createAsyncThunk('communities/join', async (slug) => {
  const { data } = await api.post(`/communities/${slug}/join`);
  return { slug, data };
});

const communitiesSlice = createSlice({
  name: 'communities',
  initialState: {
    items: [],
    active: null,
    status: 'idle',
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCommunities.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchCommunities.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchCommunities.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error?.message || 'Failed to load communities';
      })
      .addCase(fetchCommunity.fulfilled, (state, action) => {
        state.active = action.payload;
      });
  },
});

export default communitiesSlice.reducer;

