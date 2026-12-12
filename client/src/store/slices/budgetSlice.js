import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '../../api/axiosInstance';

export const fetchBudgets = createAsyncThunk(
  'budgets/fetchByMonth',
  async (month, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.get('/budgets', {
        params: month ? { month } : {},
      });
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch budgets');
    }
  }
);

export const createBudget = createAsyncThunk(
  'budgets/create',
  async (budgetData, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.post('/budgets', budgetData);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create budget');
    }
  }
);

export const updateBudget = createAsyncThunk(
  'budgets/update',
  async ({ id, updatedData }, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.put(`/budgets/${id}`, updatedData);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update budget');
    }
  }
);

export const deleteBudget = createAsyncThunk(
  'budgets/delete',
  async (id, { rejectWithValue }) => {
    try {
      await axiosInstance.delete(`/budgets/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete budget');
    }
  }
);

const budgetSlice = createSlice({
  name: 'budgets',
  initialState: {
    month: '',
    categories: ['Food', 'Travel', 'Shopping', 'Bills & Utilities', 'Entertainment', 'Other'],
    summary: {
      totalBudgetLimit: 0,
      totalActualSpent: 0,
      totalRemaining: 0,
    },
    items: [],
    loading: false,
    actionLoading: false,
    error: null,
  },
  reducers: {
    clearBudgetError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBudgets.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBudgets.fulfilled, (state, action) => {
        state.loading = false;
        state.month = action.payload.month;
        state.categories = action.payload.categories;
        state.summary = action.payload.summary;
        state.items = action.payload.budgets;
      })
      .addCase(fetchBudgets.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createBudget.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(createBudget.fulfilled, (state) => {
        state.actionLoading = false;
      })
      .addCase(createBudget.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload;
      })
      .addCase(updateBudget.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(updateBudget.fulfilled, (state) => {
        state.actionLoading = false;
      })
      .addCase(updateBudget.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload;
      })
      .addCase(deleteBudget.fulfilled, (state, action) => {
        state.items = state.items.filter((b) => b._id !== action.payload);
      });
  },
});

export const { clearBudgetError } = budgetSlice.actions;
export default budgetSlice.reducer;