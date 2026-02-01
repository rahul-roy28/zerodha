import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getWatchlists, getAllInstruments, addToWatchlist, removeFromWatchlist } from '../api/marketApi';

// Async Thunks
export const fetchWatchlists = createAsyncThunk('market/fetchWatchlists', async () => {
    const data = await getWatchlists();
    return data.data.watchlists;
});

export const fetchInstruments = createAsyncThunk('market/fetchInstruments', async () => {
    const data = await getAllInstruments();
    return data.data.instruments;
});

export const addItem = createAsyncThunk('market/addItem', async ({ watchlistId, instrumentId }, { dispatch }) => {
    await addToWatchlist(watchlistId, instrumentId);
    dispatch(fetchWatchlists()); // Refresh to get updated list
    return { watchlistId, instrumentId };
});

export const removeItem = createAsyncThunk('market/removeItem', async ({ watchlistId, instrumentId }, { dispatch }) => {
    await removeFromWatchlist(watchlistId, instrumentId);
    dispatch(fetchWatchlists()); // Refresh
    return { watchlistId, instrumentId };
});

const marketSlice = createSlice({
    name: 'market',
    initialState: {
        watchlists: [],
        selectedWatchlistIndex: 0,
        allInstruments: [], // For search
        loading: false,
        error: null
    },
    reducers: {
        setSelectedWatchlistIndex: (state, action) => {
            state.selectedWatchlistIndex = action.payload;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchWatchlists.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchWatchlists.fulfilled, (state, action) => {
                state.loading = false;
                state.watchlists = action.payload;
            })
            .addCase(fetchWatchlists.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            })
            .addCase(fetchInstruments.fulfilled, (state, action) => {
                state.allInstruments = action.payload;
            });
    }
});

export const { setSelectedWatchlistIndex } = marketSlice.actions;
export default marketSlice.reducer;

export const selectWatchlists = (state) => state.market.watchlists;
export const selectSelectedWatchlistIndex = (state) => state.market.selectedWatchlistIndex;
export const selectCurrentWatchlist = (state) => state.market.watchlists[state.market.selectedWatchlistIndex];
export const selectAllInstruments = (state) => state.market.allInstruments;
