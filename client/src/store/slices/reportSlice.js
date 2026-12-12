import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '../../api/axiosInstance';

export const fetchDashboardSummary = createAsyncThunk(
  'reports/fetchDashboard',
  async (month, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.get('/reports/dashboard', {
        params: month ? { month } : {},
      });
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to load dashboard report');
    }
  }
);

const reportSlice = createSlice({
  name: 'reports',
  initialState: {
    month: '',
    kpis: {
      allTimeNetBalance: 0,
      allTimeIncome: 0,
      allTimeExpense: 0,
      monthlyIncome: 0,
      monthlyExpense: 0,
      monthlyNetSavings: 0,
    },
    categoryBreakdown: [],
    sixMonthTrend: [],
    recentTransactions: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardSummary.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDashboardSummary.fulfilled, (state, action) => {
        state.loading = false;
        state.month = action.payload.month;
        state.kpis = action.payload.kpis;
        state.categoryBreakdown = action.payload.categoryBreakdown;
        state.sixMonthTrend = action.payload.sixMonthTrend;
        state.recentTransactions = action.payload.recentTransactions;
      })
      .addCase(fetchDashboardSummary.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default reportSlice.reducer;