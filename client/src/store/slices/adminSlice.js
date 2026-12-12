import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '../../api/axiosInstance';

export const fetchAdminOverview = createAsyncThunk(
  'admin/fetchOverview',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.get('/admin/overview');
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to load admin overview');
    }
  }
);

export const toggleUserAccountStatus = createAsyncThunk(
  'admin/toggleUserStatus',
  async ({ userId, isActive }, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.patch(`/admin/users/${userId}/status`, { isActive });
      return data.user;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update user status');
    }
  }
);

const adminSlice = createSlice({
  name: 'admin',
  initialState: {
    stats: {
      totalUsers: 0,
      activeUsers: 0,
      inactiveUsers: 0,
      totalTransactions: 0,
    },
    users: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminOverview.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminOverview.fulfilled, (state, action) => {
        state.loading = false;
        state.stats = action.payload.stats;
        state.users = action.payload.users;
      })
      .addCase(fetchAdminOverview.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(toggleUserAccountStatus.fulfilled, (state, action) => {
        const updatedUser = action.payload;
        const idx = state.users.findIndex((u) => u._id === updatedUser._id);
        if (idx !== -1) {
          state.users[idx] = updatedUser;
          const activeCount = state.users.filter((u) => u.isActive).length;
          state.stats.activeUsers = activeCount;
          state.stats.inactiveUsers = state.users.length - activeCount;
        }
      })
      .addCase(toggleUserAccountStatus.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export default adminSlice.reducer;