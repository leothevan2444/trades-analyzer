import clsx from "clsx"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
    faSort,
    faSortDown,
    faSortUp,
} from "@fortawesome/free-solid-svg-icons"
import { useMemo, useState } from "react"

import { getRangeStart } from "../hooks/useDateRange"

import type { DateRange } from "../types/filter"

import type { ClosedTrade } from "../types/closedTrade"

type Props = {

    closedTrades: ClosedTrade[]
}

type ClosedTradeSortKey =
    | "symbol"
    | "entryDate"
    | "exitDate"
    | "qty"
    | "entryPrice"
    | "exitPrice"
    | "pnl"
    | "pnlPercent"
    | "holdDays"

type PnlFilter =
    | "ALL"
    | "WIN"
    | "LOSS"
    | "FLAT"

type SortHeaderProps = {

    label: string

    column: ClosedTradeSortKey

    sortKey: ClosedTradeSortKey

    sortAsc: boolean

    onSort: (
        key: ClosedTradeSortKey
    ) => void
}

const currencyFormatter =
    new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
    })

const percentFormatter =
    new Intl.NumberFormat("en-US", {
        maximumFractionDigits: 2,
    })

function formatDate(

    date: Date

) {

    return date.toLocaleDateString("zh-CN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    })
}

function SortHeader({

    label,
    column,
    sortKey,
    sortAsc,
    onSort,

}: SortHeaderProps) {

    const isActive =
        sortKey === column

    const icon =
        isActive
            ? (
                sortAsc
                    ? faSortUp
                    : faSortDown
            )
            : faSort

    return (
        <th
            aria-sort={
                isActive
                    ? (
                        sortAsc
                            ? "ascending"
                            : "descending"
                    )
                    : "none"
            }
            onClick={() =>
                onSort(column)
            }
        >
            <span className="sort-header">
                {label}
                <FontAwesomeIcon
                    className={clsx(
                        "sort-icon",
                        isActive && "active"
                    )}
                    icon={icon}
                />
            </span>
        </th>
    )
}

function compareClosedTrades(

    a: ClosedTrade,

    b: ClosedTrade,

    sortKey: ClosedTradeSortKey

) {

    switch (sortKey) {

        case "symbol":
            return a.symbol.localeCompare(b.symbol)

        case "entryDate":
            return (
                a.entryDate.getTime()
                -
                b.entryDate.getTime()
            )

        case "exitDate":
            return (
                a.exitDate.getTime()
                -
                b.exitDate.getTime()
            )

        case "qty":
            return a.qty - b.qty

        case "entryPrice":
            return a.entryPrice - b.entryPrice

        case "exitPrice":
            return a.exitPrice - b.exitPrice

        case "pnl":
            return a.pnl - b.pnl

        case "pnlPercent":
            return a.pnlPercent - b.pnlPercent

        case "holdDays":
            return a.holdDays - b.holdDays
    }
}

export default function ClosedTradeTable({

    closedTrades,

}: Props) {

    const [search, setSearch] =
        useState("")

    const [dateRange, setDateRange] =
        useState<DateRange>("ALL")

    const [pnlFilter, setPnlFilter] =
        useState<PnlFilter>("ALL")

    const [sortKey, setSortKey] =
        useState<ClosedTradeSortKey>(
            "exitDate"
        )

    const [sortAsc, setSortAsc] =
        useState(false)

    const visibleTrades =
        useMemo(() => {

            const keyword =
                search.trim().toLowerCase()

            let result =
                [...closedTrades]

            if (keyword) {

                result = result.filter(
                    (trade) =>
                        trade.symbol
                            .toLowerCase()
                            .includes(keyword)
                )
            }

            if (dateRange !== "ALL") {

                const rangeStart =
                    getRangeStart(dateRange)

                result = result.filter(
                    (trade) =>
                        trade.exitDate >= rangeStart
                )
            }

            if (pnlFilter !== "ALL") {

                result = result.filter((trade) => {

                    switch (pnlFilter) {

                        case "WIN":
                            return trade.pnl > 0

                        case "LOSS":
                            return trade.pnl < 0

                        case "FLAT":
                            return Math.abs(trade.pnl) < 0.01
                    }
                })
            }

            result.sort((a, b) => {

                const primaryCompare =
                    compareClosedTrades(
                        a,
                        b,
                        sortKey
                    )

                if (primaryCompare !== 0) {

                    return sortAsc
                        ? primaryCompare
                        : -primaryCompare
                }

                const sameExitDateEntryCompare =
                    b.entryDate.getTime()
                    -
                    a.entryDate.getTime()

                if (
                    sortKey === "exitDate"
                    &&
                    sameExitDateEntryCompare !== 0
                ) {

                    return sameExitDateEntryCompare
                }

                return a.symbol.localeCompare(
                    b.symbol
                )
            })

            return result

        }, [
            closedTrades,
            search,
            dateRange,
            pnlFilter,
            sortKey,
            sortAsc,
        ])

    const summary =
        useMemo(() => {

            const totalTrades =
                visibleTrades.length

            const totalPnl =
                visibleTrades.reduce(
                    (sum, trade) => sum + trade.pnl,
                    0
                )

            const totalQty =
                visibleTrades.reduce(
                    (sum, trade) => sum + trade.qty,
                    0
                )

            const winningTrades =
                visibleTrades.filter(
                    (trade) => trade.pnl > 0
                )

            const averageHoldDays =
                totalTrades > 0
                    ? visibleTrades.reduce(
                        (sum, trade) =>
                            sum + trade.holdDays,
                        0
                    )
                    /
                    totalTrades
                    : 0

            return {
                totalTrades,
                totalPnl,
                averagePnl:
                    totalTrades > 0
                        ? totalPnl / totalTrades
                        : 0,
                totalQty,
                winRate:
                    totalTrades > 0
                        ? winningTrades.length
                        /
                        totalTrades
                        *
                        100
                        : 0,
                averageHoldDays,
            }

        }, [visibleTrades])

    const handleSort = (
        key: ClosedTradeSortKey
    ) => {

        if (sortKey === key) {

            setSortAsc(!sortAsc)

        } else {

            setSortKey(key)
            setSortAsc(true)
        }
    }

    return (
        <div>
            <div className="closed-trade-toolbar">
                <label className="table-filter-field">
                    <span>Search</span>
                    <input
                        className="table-input"
                        placeholder="Symbol"
                        value={search}
                        onChange={(event) =>
                            setSearch(
                                event.target.value
                            )
                        }
                    />
                </label>

                <label className="table-filter-field">
                    <span>Exit Range</span>
                    <select
                        className="table-select"
                        value={dateRange}
                        onChange={(event) =>
                            setDateRange(
                                event.target.value as DateRange
                            )
                        }
                    >
                        <option value="7D">7D</option>
                        <option value="30D">30D</option>
                        <option value="90D">90D</option>
                        <option value="1Y">1Y</option>
                        <option value="5Y">5Y</option>
                        <option value="ALL">ALL</option>
                    </select>
                </label>

                <label className="table-filter-field">
                    <span>PnL</span>
                    <select
                        className="table-select"
                        value={pnlFilter}
                        onChange={(event) =>
                            setPnlFilter(
                                event.target.value as PnlFilter
                            )
                        }
                    >
                        <option value="ALL">All</option>
                        <option value="WIN">Profit</option>
                        <option value="LOSS">Loss</option>
                        <option value="FLAT">Flat</option>
                    </select>
                </label>
            </div>

            <div className="trade-table-wrapper">
                <table className="trade-table">
                    <thead>
                        <tr>
                            <SortHeader
                                column="symbol"
                                label="Symbol"
                                onSort={handleSort}
                                sortAsc={sortAsc}
                                sortKey={sortKey}
                            />
                            <SortHeader
                                column="entryDate"
                                label="Entry"
                                onSort={handleSort}
                                sortAsc={sortAsc}
                                sortKey={sortKey}
                            />
                            <SortHeader
                                column="exitDate"
                                label="Exit"
                                onSort={handleSort}
                                sortAsc={sortAsc}
                                sortKey={sortKey}
                            />
                            <SortHeader
                                column="qty"
                                label="Qty"
                                onSort={handleSort}
                                sortAsc={sortAsc}
                                sortKey={sortKey}
                            />
                            <SortHeader
                                column="entryPrice"
                                label="Entry Price"
                                onSort={handleSort}
                                sortAsc={sortAsc}
                                sortKey={sortKey}
                            />
                            <SortHeader
                                column="exitPrice"
                                label="Exit Price"
                                onSort={handleSort}
                                sortAsc={sortAsc}
                                sortKey={sortKey}
                            />
                            <SortHeader
                                column="pnl"
                                label="PnL"
                                onSort={handleSort}
                                sortAsc={sortAsc}
                                sortKey={sortKey}
                            />
                            <SortHeader
                                column="pnlPercent"
                                label="PnL %"
                                onSort={handleSort}
                                sortAsc={sortAsc}
                                sortKey={sortKey}
                            />
                            <SortHeader
                                column="holdDays"
                                label="Hold Days"
                                onSort={handleSort}
                                sortAsc={sortAsc}
                                sortKey={sortKey}
                            />
                        </tr>
                    </thead>
                    <tbody>
                        {visibleTrades.map((trade, index) => (
                            <tr
                                key={[
                                    trade.symbol,
                                    trade.entryDate.toISOString(),
                                    trade.exitDate.toISOString(),
                                    trade.qty,
                                    index,
                                ].join("-")}
                            >
                                <td>{trade.symbol}</td>
                                <td>{formatDate(trade.entryDate)}</td>
                                <td>{formatDate(trade.exitDate)}</td>
                                <td>{trade.qty}</td>
                                <td>
                                    {
                                        currencyFormatter.format(
                                            trade.entryPrice
                                        )
                                    }
                                </td>
                                <td>
                                    {
                                        currencyFormatter.format(
                                            trade.exitPrice
                                        )
                                    }
                                </td>
                                <td
                                    className={
                                        trade.pnl >= 0
                                            ? "trade-buy"
                                            : "trade-sell"
                                    }
                                >
                                    {
                                        currencyFormatter.format(
                                            trade.pnl
                                        )
                                    }
                                </td>
                                <td
                                    className={
                                        trade.pnlPercent >= 0
                                            ? "trade-buy"
                                            : "trade-sell"
                                    }
                                >
                                    {
                                        `${percentFormatter.format(
                                            trade.pnlPercent
                                        )}%`
                                    }
                                </td>
                                <td>{trade.holdDays}</td>
                            </tr>
                        ))}
                    </tbody>
                    <tfoot>
                        <tr>
                            <td colSpan={3}>
                                Filtered Summary
                            </td>
                            <td>{summary.totalQty}</td>
                            <td>
                                Avg {
                                    currencyFormatter.format(
                                        summary.averagePnl
                                    )
                                }
                            </td>
                            <td>
                                Win {
                                    percentFormatter.format(
                                        summary.winRate
                                    )
                                }%
                            </td>
                            <td
                                className={
                                    summary.totalPnl >= 0
                                        ? "trade-buy"
                                        : "trade-sell"
                                }
                            >
                                {
                                    currencyFormatter.format(
                                        summary.totalPnl
                                    )
                                }
                            </td>
                            <td>
                                {summary.totalTrades} trades
                            </td>
                            <td>
                                {
                                    summary.averageHoldDays
                                        .toFixed(1)
                                } days
                            </td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        </div>
    )
}
