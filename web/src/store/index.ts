import { configureStore } from "@reduxjs/toolkit";
import authReducer from "@/features/auth/authSlice";
import optionChainReducer from "@/features/option-chain/optionChainSlice";
import strategyReducer from "@/features/strategies/strategySlice";

export const makeStore = () => {
    return configureStore({
        reducer: {
            auth: authReducer,
            optionChain: optionChainReducer,
            strategies: strategyReducer,
        },
    });
};

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];