import { create } from "zustand"
import type { TradeRecord } from "../types/trade"

type TradeState = {
    trades: TradeRecord[]

    setTrades: (
        trades: TradeRecord[]
    ) => void
}

export const useTradeStore =
create<TradeState>((set) => ({
    trades: [],

    setTrades: (trades) =>
        set({ trades }),
}))