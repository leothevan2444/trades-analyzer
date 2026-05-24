import { differenceInDays } from "date-fns"

import type { TradeRecord } from "../types/trade"

import type {
    ClosedTrade,
    OpenPosition,
} from "../types/closedTrade"

type OpenLot = {

    qty: number

    price: number

    date: Date

    feePerShare: number

    stock: string
}

export type TradeLots = {

    closedTrades: ClosedTrade[]

    openPositions: OpenPosition[]
}

export function calculateTradeLots(

    trades: TradeRecord[],

    openAsOfDate: Date = new Date()

): TradeLots {

    const closedTrades: ClosedTrade[] = []

    const symbolLots =
        new Map<string, OpenLot[]>()

    const sortedTrades =
        trades
            .map((trade, index) => ({
                trade,
                index,
            }))
            .sort((a, b) => {

                const dateCompare =
                    a.trade.date.getTime()
                    -
                    b.trade.date.getTime()

                if (dateCompare !== 0) {

                    return dateCompare
                }

                const symbolCompare =
                    a.trade.symbol.localeCompare(
                        b.trade.symbol
                    )

                if (symbolCompare !== 0) {

                    return symbolCompare
                }

                if (a.trade.side !== b.trade.side) {

                    return a.trade.side === "BUY"
                        ? -1
                        : 1
                }

                return a.index - b.index
            })
            .map(({ trade }) => trade)

    for (const trade of sortedTrades) {

        if (!symbolLots.has(trade.symbol)) {

            symbolLots.set(
                trade.symbol,
                []
            )
        }

        const lots =
            symbolLots.get(trade.symbol)!

        if (trade.side === "BUY") {

            lots.push({

                qty: trade.qty,

                price: trade.price,

                date: trade.date,

                feePerShare:
                    trade.qty > 0
                        ? trade.fee / trade.qty
                        : 0,

                stock:
                    trade.stock,
            })

        } else {

            let remainQty =
                trade.qty

            const exitFeePerShare =
                trade.qty > 0
                    ? trade.fee / trade.qty
                    : 0

            while (
                remainQty > 0
                &&
                lots.length > 0
            ) {

                const lot =
                    lots[0]

                const matchedQty =
                    Math.min(
                        remainQty,
                        lot.qty
                    )

                const pnl =

                    (
                        trade.price
                        -
                        lot.price
                    )
                    *
                    matchedQty
                    -
                    (
                        lot.feePerShare
                        +
                        exitFeePerShare
                    )
                    *
                    matchedQty

                const costBasis =
                    (
                        lot.price
                        +
                        lot.feePerShare
                    )
                    *
                    matchedQty

                closedTrades.push({

                    symbol:
                        trade.symbol,

                    entryDate:
                        lot.date,

                    exitDate:
                        trade.date,

                    qty:
                        matchedQty,

                    entryPrice:
                        lot.price,

                    exitPrice:
                        trade.price,

                    pnl,

                    pnlPercent:
                        costBasis > 0
                            ? pnl / costBasis * 100
                            : 0,

                    holdDays:

                        differenceInDays(
                            trade.date,
                            lot.date
                        ),
                })

                remainQty -= matchedQty

                lot.qty -= matchedQty

                if (lot.qty <= 0) {

                    lots.shift()
                }
            }
        }
    }

    const openPositions: OpenPosition[] = []

    for (const [symbol, lots] of symbolLots) {

        for (const lot of lots) {

            const costBasis =
                lot.price * lot.qty

            openPositions.push({
                symbol,
                stock:
                    lot.stock,
                entryDate:
                    lot.date,
                qty:
                    lot.qty,
                entryPrice:
                    lot.price,
                costBasis,
                holdDays:
                    differenceInDays(
                        openAsOfDate,
                        lot.date
                    ),
            })
        }
    }

    openPositions.sort(
        (a, b) =>
            b.costBasis
            -
            a.costBasis
    )

    return {
        closedTrades,
        openPositions,
    }
}

export function calculateClosedTrades(

    trades: TradeRecord[]

): ClosedTrade[] {

    return calculateTradeLots(trades).closedTrades
}

export function calculateOpenPositions(

    trades: TradeRecord[],

    asOfDate: Date

): OpenPosition[] {

    const endOfAsOfDate =
        new Date(asOfDate)

    endOfAsOfDate.setHours(
        23,
        59,
        59,
        999
    )

    return calculateTradeLots(
        trades.filter(
            (trade) =>
                trade.date <= endOfAsOfDate
        ),
        endOfAsOfDate
    ).openPositions
}
