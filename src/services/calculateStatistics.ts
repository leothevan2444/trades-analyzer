import type { ClosedTrade } from "../types/closedTrade"

export type TradeStatistics = {

    totalClosedTrades: number

    totalPnl: number

    grossProfit: number

    grossLoss: number

    winRate: number

    averagePnl: number

    bestTrade: number

    worstTrade: number

    averageHoldDays: number
}

export function calculateStatistics(

    closedTrades: ClosedTrade[]

): TradeStatistics {

    const totalClosedTrades =
        closedTrades.length

    if (totalClosedTrades === 0) {

        return {
            totalClosedTrades: 0,
            totalPnl: 0,
            grossProfit: 0,
            grossLoss: 0,
            winRate: 0,
            averagePnl: 0,
            bestTrade: 0,
            worstTrade: 0,
            averageHoldDays: 0,
        }
    }

    const totalPnl =
        closedTrades.reduce(
            (sum, trade) => sum + trade.pnl,
            0
        )

    const winningTrades =
        closedTrades.filter(
            (trade) => trade.pnl > 0
        )

    const grossProfit =
        winningTrades.reduce(
            (sum, trade) => sum + trade.pnl,
            0
        )

    const grossLoss =
        closedTrades
            .filter((trade) => trade.pnl < 0)
            .reduce(
                (sum, trade) => sum + trade.pnl,
                0
            )

    const bestTrade =
        Math.max(
            ...closedTrades.map(
                (trade) => trade.pnl
            )
        )

    const worstTrade =
        Math.min(
            ...closedTrades.map(
                (trade) => trade.pnl
            )
        )

    const averageHoldDays =
        closedTrades.reduce(
            (sum, trade) => sum + trade.holdDays,
            0
        )
        /
        totalClosedTrades

    return {
        totalClosedTrades,
        totalPnl,
        grossProfit,
        grossLoss,
        winRate:
            winningTrades.length
            /
            totalClosedTrades
            *
            100,
        averagePnl:
            totalPnl / totalClosedTrades,
        bestTrade,
        worstTrade,
        averageHoldDays,
    }
}
