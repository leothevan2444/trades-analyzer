import clsx from "clsx"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
    faSort,
    faSortDown,
    faSortUp,
} from "@fortawesome/free-solid-svg-icons"
import { useMemo, useState } from "react"

import { calculateOpenPositions }
from "../services/calculateClosedTrades"

import type { OpenPosition } from "../types/closedTrade"

import type { TradeRecord } from "../types/trade"

type Props = {

    trades: TradeRecord[]
}

type OpenPositionSortKey =
    | "symbol"
    | "entryDate"
    | "qty"
    | "entryPrice"
    | "costBasis"
    | "holdDays"

type SortHeaderProps = {

    label: string

    column: OpenPositionSortKey

    sortKey: OpenPositionSortKey

    sortAsc: boolean

    onSort: (
        key: OpenPositionSortKey
    ) => void
}

const currencyFormatter =
    new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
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

function toDateInputValue(

    date: Date

) {

    return date.toISOString().slice(0, 10)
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

export default function OpenPositionTable({

    trades,

}: Props) {

    const latestTradeDate =
        useMemo(() => {

            const latestTime =
                trades.reduce(
                    (latest, trade) =>
                        Math.max(
                            latest,
                            trade.date.getTime()
                        ),
                    0
                )

            return latestTime > 0
                ? new Date(latestTime)
                : new Date()

        }, [trades])

    const [asOfDate, setAsOfDate] =
        useState("")

    const [search, setSearch] =
        useState("")

    const [sortKey, setSortKey] =
        useState<OpenPositionSortKey>(
            "costBasis"
        )

    const [sortAsc, setSortAsc] =
        useState(false)

    const activeDateValue =
        asOfDate || toDateInputValue(latestTradeDate)

    const snapshotDate =
        useMemo(
            () => new Date(activeDateValue),
            [activeDateValue]
        )

    const openPositions =
        useMemo(
            () => calculateOpenPositions(
                trades,
                snapshotDate
            ),
            [
                trades,
                snapshotDate,
            ]
        )

    const visiblePositions =
        useMemo(() => {

            const keyword =
                search.trim().toLowerCase()

            const result =
                keyword
                    ? openPositions.filter(
                        (position) =>
                            position.symbol
                                .toLowerCase()
                                .includes(keyword)
                            ||
                            position.stock
                                .toLowerCase()
                                .includes(keyword)
                    )
                    : [...openPositions]

            result.sort((a, b) => {

                let compare = 0

                switch (sortKey) {

                    case "symbol":
                        compare =
                            a.symbol.localeCompare(
                                b.symbol
                            )
                        break

                    case "entryDate":
                        compare =
                            a.entryDate.getTime()
                            -
                            b.entryDate.getTime()
                        break

                    case "qty":
                        compare = a.qty - b.qty
                        break

                    case "entryPrice":
                        compare =
                            a.entryPrice - b.entryPrice
                        break

                    case "costBasis":
                        compare =
                            a.costBasis - b.costBasis
                        break

                    case "holdDays":
                        compare =
                            a.holdDays - b.holdDays
                        break
                }

                return sortAsc
                    ? compare
                    : -compare
            })

            return result

        }, [
            openPositions,
            search,
            sortKey,
            sortAsc,
        ])

    const totalCostBasis =
        visiblePositions.reduce(
            (sum, position) =>
                sum + position.costBasis,
            0
        )

    const handleSort = (
        key: OpenPositionSortKey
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
            <div className="open-position-toolbar">
                <label className="table-filter-field">
                    <span>As Of</span>
                    <input
                        className="table-input"
                        type="date"
                        value={activeDateValue}
                        onChange={(event) =>
                            setAsOfDate(
                                event.target.value
                            )
                        }
                    />
                </label>

                <label className="table-filter-field">
                    <span>Search</span>
                    <input
                        className="table-input"
                        placeholder="Symbol or stock"
                        value={search}
                        onChange={(event) =>
                            setSearch(
                                event.target.value
                            )
                        }
                    />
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
                            <th>Stock</th>
                            <SortHeader
                                column="entryDate"
                                label="Entry"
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
                                column="costBasis"
                                label="Cost Basis"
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
                        {visiblePositions.map((
                            position: OpenPosition,
                            index
                        ) => (
                            <tr
                                key={[
                                    position.symbol,
                                    position.entryDate.toISOString(),
                                    position.qty,
                                    index,
                                ].join("-")}
                            >
                                <td>{position.symbol}</td>
                                <td>{position.stock}</td>
                                <td>
                                    {
                                        formatDate(
                                            position.entryDate
                                        )
                                    }
                                </td>
                                <td>{position.qty}</td>
                                <td>
                                    {
                                        currencyFormatter.format(
                                            position.entryPrice
                                        )
                                    }
                                </td>
                                <td>
                                    {
                                        currencyFormatter.format(
                                            position.costBasis
                                        )
                                    }
                                </td>
                                <td>{position.holdDays}</td>
                            </tr>
                        ))}
                    </tbody>
                    <tfoot>
                        <tr>
                            <td colSpan={5}>
                                Open Cost Basis
                            </td>
                            <td>
                                {
                                    currencyFormatter.format(
                                        totalCostBasis
                                    )
                                }
                            </td>
                            <td>
                                {visiblePositions.length}
                            </td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        </div>
    )
}
