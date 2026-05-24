import type { TradeStatistics } from "../services/calculateStatistics"

type Props = {

    statistics: TradeStatistics
}

const currencyFormatter =
    new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
    })

const percentFormatter =
    new Intl.NumberFormat("en-US", {
        maximumFractionDigits: 1,
    })

const numberFormatter =
    new Intl.NumberFormat("en-US", {
        maximumFractionDigits: 1,
    })

function formatCurrency(

    value: number

) {

    return currencyFormatter.format(value)
}

function formatPercent(

    value: number

) {

    return `${percentFormatter.format(value)}%`
}

export default function StatisticsCards({

    statistics,

}: Props) {

    const cards = [
        {
            label: "Closed Trades",
            value: String(statistics.totalClosedTrades),
        },
        {
            label: "Total PnL",
            value: formatCurrency(statistics.totalPnl),
            tone:
                statistics.totalPnl >= 0
                    ? "positive"
                    : "negative",
        },
        {
            label: "Win Rate",
            value: formatPercent(statistics.winRate),
        },
        {
            label: "Average PnL",
            value: formatCurrency(statistics.averagePnl),
            tone:
                statistics.averagePnl >= 0
                    ? "positive"
                    : "negative",
        },
        {
            label: "Gross Profit",
            value: formatCurrency(statistics.grossProfit),
            tone: "positive",
        },
        {
            label: "Gross Loss",
            value: formatCurrency(statistics.grossLoss),
            tone:
                statistics.grossLoss < 0
                    ? "negative"
                    : undefined,
        },
        {
            label: "Best Trade",
            value: formatCurrency(statistics.bestTrade),
            tone:
                statistics.bestTrade >= 0
                    ? "positive"
                    : "negative",
        },
        {
            label: "Avg Hold Days",
            value:
                numberFormatter.format(
                    statistics.averageHoldDays
                ),
        },
    ]

    return (
        <div className="stats-grid">
            {cards.map((card) => (
                <div
                    className="stat-card"
                    key={card.label}
                >
                    <div className="stat-label">
                        {card.label}
                    </div>
                    <div
                        className={
                            card.tone
                                ? `stat-value ${card.tone}`
                                : "stat-value"
                        }
                    >
                        {card.value}
                    </div>
                </div>
            ))}
        </div>
    )
}
