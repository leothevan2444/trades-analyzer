import { useMemo } from "react"

import type { ClosedTrade } from "../../types/closedTrade"

import { useChart } from "./useChart"
import type { EquityPoint } from "./useChart"

type Props = {

    closedTrades: ClosedTrade[]
}

function toDateString(

    date: Date

) {

    return date.toISOString().slice(0, 10)
}

export default function TradeChart({

    closedTrades,

}: Props) {

    const points = useMemo<EquityPoint[]>(() => {

        const sortedTrades =
            [...closedTrades].sort(
                (a, b) =>
                    a.exitDate.getTime()
                    -
                    b.exitDate.getTime()
            )

        let cumulativePnl = 0

        const dailyPnl =
            new Map<string, number>()

        for (const trade of sortedTrades) {

            const day =
                toDateString(trade.exitDate)

            dailyPnl.set(
                day,
                (dailyPnl.get(day) ?? 0)
                +
                trade.pnl
            )
        }

        return [...dailyPnl.entries()]
            .map(([time, pnl]) => {

                cumulativePnl += pnl

                return {
                    time,
                    value: cumulativePnl,
                }
            })

    }, [closedTrades])

    const chartRef =
        useChart(points)

    return (
        <div className="chart-panel">
            <div className="section-header">
                <h2>FIFO Realized PnL</h2>
                <span>
                    Cumulative closed-trade profit and loss
                </span>
            </div>
            {points.length > 0 ? (
                <div
                    className="trade-chart"
                    ref={chartRef}
                />
            ) : (
                <div className="empty-state">
                    No closed trades yet.
                </div>
            )}
        </div>
    )
}
