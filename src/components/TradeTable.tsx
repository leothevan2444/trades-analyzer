import clsx from "clsx"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
    faSort,
    faSortDown,
    faSortUp,
} from "@fortawesome/free-solid-svg-icons"
import { ChevronLeft, ChevronRight } from "lucide-react"
import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react"

// import { ArrowDown, ArrowUp } from "lucide-react"

import { useTradeStore }
from "../stores/tradeStore"

import { useTradeFilter }
from "../hooks/useTradeFilter"
import type { SortKey }
from "../hooks/useTradeFilter"

import TradeTableToolbar
from "./TradeTableToolbar"

import "../styles/table.css"

type Props = {

    pageSize?: number
}

type SortHeaderProps = {

    label: string

    column: SortKey

    sortKey: SortKey

    sortAsc: boolean

    onSort: (
        key: SortKey
    ) => void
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

export default function TradeTable({

    pageSize = 15,

}: Props) {

    const trades =
        useTradeStore(
            (s) => s.trades
        )

    const {
        search,
        setSearch,

        sideFilter,
        setSideFilter,

        dateRange,
        setDateRange,

        sortKey,
        setSortKey,

        sortAsc,
        setSortAsc,

        filteredTrades,

    } = useTradeFilter(trades)

    const [page, setPage] =
        useState(1)

    const [dynamicPageSize, setDynamicPageSize] =
        useState(pageSize)

    const tableWrapperRef =
        useRef<HTMLDivElement | null>(null)

    const tableHeadRef =
        useRef<HTMLTableSectionElement | null>(null)

    const firstRowRef =
        useRef<HTMLTableRowElement | null>(null)

    const updateDynamicPageSize =
        useCallback(() => {

            const wrapper =
                tableWrapperRef.current

            if (!wrapper) return

            const wrapperHeight =
                wrapper.clientHeight

            const headHeight =
                tableHeadRef.current?.offsetHeight ?? 0

            const rowHeight =
                firstRowRef.current?.offsetHeight ?? 38

            const availableHeight =
                wrapperHeight - headHeight

            const nextPageSize =
                availableHeight > 0
                    ? Math.max(
                        1,
                        Math.floor(
                            availableHeight / rowHeight
                        )
                    )
                    : pageSize

            setDynamicPageSize((currentPageSize) =>
                currentPageSize === nextPageSize
                    ? currentPageSize
                    : nextPageSize
            )

        }, [pageSize])

    useEffect(() => {

        const wrapper =
            tableWrapperRef.current

        if (!wrapper) return

        const resizeObserver =
            new ResizeObserver(() => {
                updateDynamicPageSize()
            })

        resizeObserver.observe(wrapper)

        return () => {
            resizeObserver.disconnect()
        }

    }, [updateDynamicPageSize])

    const totalPages =
        Math.max(
            1,
            Math.ceil(
                filteredTrades.length / dynamicPageSize
            )
        )

    const currentPage =
        Math.min(
            page,
            totalPages
        )

    const paginatedTrades =
        useMemo(() => {

            const start =
                (currentPage - 1) * dynamicPageSize

            return filteredTrades.slice(
                start,
                start + dynamicPageSize
            )

        }, [
            filteredTrades,
            currentPage,
            dynamicPageSize,
        ])

    const handleSort = (
        key: SortKey
    ) => {

        if (sortKey === key) {

            setSortAsc(!sortAsc)
            setPage(1)

        } else {

            setSortKey(key)
            setSortAsc(true)
            setPage(1)
        }
    }

    return (

        <div className="trade-table-panel">

            <TradeTableToolbar
                search={search}
                setSearch={(value) => {
                    setSearch(value)
                    setPage(1)
                }}

                sideFilter={sideFilter}
                setSideFilter={(value) => {
                    setSideFilter(value)
                    setPage(1)
                }}

                dateRange={dateRange}
                setDateRange={(value) => {
                    setDateRange(value)
                    setPage(1)
                }}
            />

            <div
                className="trade-table-wrapper"
                ref={tableWrapperRef}
            >

                <table className="trade-table">

                    <thead ref={tableHeadRef}>

                        <tr>

                            <SortHeader
                                column="date"
                                label="Date"
                                onSort={handleSort}
                                sortAsc={sortAsc}
                                sortKey={sortKey}
                            />

                            <SortHeader
                                column="symbol"
                                label="Symbol"
                                onSort={handleSort}
                                sortAsc={sortAsc}
                                sortKey={sortKey}
                            />

                            <th>
                                Side
                            </th>

                            <SortHeader
                                column="qty"
                                label="Qty"
                                onSort={handleSort}
                                sortAsc={sortAsc}
                                sortKey={sortKey}
                            />

                            <SortHeader
                                column="price"
                                label="Price"
                                onSort={handleSort}
                                sortAsc={sortAsc}
                                sortKey={sortKey}
                            />

                        </tr>

                    </thead>

                    <tbody>

                        {paginatedTrades.map((trade, index) => (

                            <tr
                                key={trade.id}
                                ref={
                                    index === 0
                                        ? firstRowRef
                                        : undefined
                                }
                            >

                                <td>
                                    {
                                        trade.date
                                        .toLocaleDateString("zh-CN", {
                                            year: "numeric",
                                            month: "2-digit",
                                            day: "2-digit",
                                        })
                                    }
                                </td>

                                <td>
                                    {trade.symbol}
                                </td>

                                <td>

                                    <span
                                        className={clsx(
                                            trade.side === "BUY"
                                                ? "trade-buy"
                                                : "trade-sell"
                                        )}
                                    >
                                        {trade.side}
                                    </span>

                                </td>

                                <td>
                                    {trade.qty}
                                </td>

                                <td>
                                    ${trade.price.toFixed(2)}
                                </td>

                            </tr>

                        ))}

                    </tbody>

                </table>

            </div>

            <div className="table-pagination">
                <button
                    aria-label="Previous page"
                    disabled={currentPage <= 1}
                    onClick={() =>
                        setPage(
                            (activePage) =>
                                Math.max(
                                    1,
                                    activePage - 1
                                )
                        )
                    }
                    type="button"
                >
                    <ChevronLeft size={16} />
                </button>
                <span>
                    {currentPage} / {totalPages}
                </span>
                <button
                    aria-label="Next page"
                    disabled={currentPage >= totalPages}
                    onClick={() =>
                        setPage(
                            (activePage) =>
                                Math.min(
                                    totalPages,
                                    activePage + 1
                                )
                        )
                    }
                    type="button"
                >
                    <ChevronRight size={16} />
                </button>
                <strong>
                    {filteredTrades.length} rows
                </strong>
            </div>

        </div>
    )
}
