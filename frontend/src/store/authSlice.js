import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api from '../lib/api';

const TOKEN_KEY = 'nichelink_token';

export const register = createAsyncThunk('auth/register', async (payload) => {
  const { data } = await api.post('/auth/register', payload);
  return data;
});

export const login = createAsyncThunk('auth/login', async (payload) => {
  const { data } = await api.post('/auth/login', payload);
  return data;
});

export const fetchMe = createAsyncThunk('auth/me', async () => {
  const { data } = await api.get('/auth/me');
  return data;
});

const initialState = {
  token: window.localStorage.getItem(TOKEN_KEY) || null,
  user: null,
  status: 'idle',
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.token = null;
      state.user = null;
      window.localStorage.removeItem(TOKEN_KEY);
    },
  },
  extraReducers: (builder) => {
    const onAuthSuccess = (state, action) => {
      state.status = 'succeeded';
      state.error = null;
      state.token = action.payload.token;
      state.user = action.payload.user;
      window.localStorage.setItem(TOKEN_KEY, action.payload.token);
    };

    builder
      .addCase(register.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(register.fulfilled, onAuthSuccess)
      .addCase(register.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error?.message || 'Register failed';
      })
      .addCase(login.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(login.fulfilled, onAuthSuccess)
      .addCase(login.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error?.message || 'Login failed';
      })
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.user = action.payload;
      });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;

