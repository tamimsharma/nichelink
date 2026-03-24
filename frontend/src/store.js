import { configureStore } from '@reduxjs/toolkit';
import authReducer from './store/authSlice';
import communitiesReducer from './store/communitiesSlice';
import dmReducer from './store/dmSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    communities: communitiesReducer,
    dm: dmReducer,
  },
});

