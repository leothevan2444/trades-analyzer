import "./styles/theme.css"

import { useEffect, useMemo } from "react"

import CSVUploader from "./components/CSVUploader"

import ClosedTradeTable from "./components/ClosedTradeTable"

import OpenPositionTable from "./components/OpenPositionTable"

import StatisticsCards from "./components/StatisticsCards"

import TradeTable from "./components/TradeTable"

import TradeChart from "./components/chart/TradeChart"

import { calculateTradeLots }
from "./services/calculateClosedTrades"

import { calculateStatistics }
from "./services/calculateStatistics"

import { useTradeStore }
from "./stores/tradeStore"

export default function App() {

    useEffect(() => {

        document.documentElement.dataset.scheme = "dark"

    }, [])

    const trades =
        useTradeStore(
            (s) => s.trades
        )

    const tradeLots =
        useMemo(
            () => calculateTradeLots(trades),
            [trades]
        )

    const closedTrades =
        tradeLots.closedTrades

    const statistics =
        useMemo(
            () => calculateStatistics(closedTrades),
            [closedTrades]
        )

    return (

        <div
            className="app-shell"
        >
            <main className="app-main">
                <div className="app-titlebar">
                    <div>
                        <h1>
                            Trades Analyzer
                        </h1>
                        <p>
                            FIFO realized PnL and remaining open lots
                        </p>
                    </div>
                    <CSVUploader />
                </div>

                <StatisticsCards
                    statistics={statistics}
                />

                <TradeChart
                    closedTrades={closedTrades}
                />

                <div className="app-section">
                    <div className="section-header">
                        <h2>Open Positions</h2>
                        <span>
                            Remaining FIFO lots not matched by sells
                        </span>
                    </div>
                    <OpenPositionTable
                        trades={trades}
                    />
                </div>

                <div className="app-section">
                    <div className="section-header">
                        <h2>Closed Trades</h2>
                        <span>
                            FIFO lots matched from buys to sells
                        </span>
                    </div>
                    <ClosedTradeTable
                        closedTrades={closedTrades}
                    />
                </div>
            </main>

            <aside className="raw-trades-panel">
                <div className="section-header">
                    <h2>Raw Trades</h2>
                    <span>
                        Uploaded orders
                    </span>
                </div>
                <TradeTable />
            </aside>
        </div>
    )
}
