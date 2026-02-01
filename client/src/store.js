import { configureStore } from '@reduxjs/toolkit';
import authReducer from './features/authSlice';
import marketReducer from './features/marketSlice';

export const store = configureStore({
    reducer: {
        auth: authReducer,
        market: marketReducer,
    },
    devTools: true
});
