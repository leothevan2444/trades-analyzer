import { useMemo, useState } from "react"

import type { DateRange } from "../types/filter"

import type { TradeRecord } from "../types/trade"

import { getRangeStart } from "./useDateRange"

export type SortKey =
    | "date"
    | "symbol"
    | "qty"
    | "price"

export function useTradeFilter(
    trades: TradeRecord[]
) {

    const [search, setSearch] =
        useState("")

    const [sideFilter, setSideFilter] =
        useState<
            "ALL"
            | "BUY"
            | "SELL"
        >("ALL")

    const [dateRange, setDateRange] =
        useState<DateRange>("ALL")

    const [sortKey, setSortKey] =
        useState<SortKey>("date")

    const [sortAsc, setSortAsc] =
        useState(false)

    const filteredTrades = useMemo(() => {

        let result = [...trades]

        if (search.trim()) {

            const keyword =
                search.toLowerCase()

            result = result.filter((t) =>
                t.symbol
                    .toLowerCase()
                    .includes(keyword)
            )
        }

        if (sideFilter !== "ALL") {

            result = result.filter(
                (t) => t.side === sideFilter
            )
        }

        if (dateRange !== "ALL") {

            const rangeStart =
                getRangeStart(dateRange)

            result = result.filter(
                (t) => t.date >= rangeStart
            )
        }

        result.sort((a, b) => {

            let compare = 0

            switch (sortKey) {

                case "date":
                    compare =
                        a.date.getTime()
                        -
                        b.date.getTime()
                    break

                case "symbol":
                    compare =
                        a.symbol.localeCompare(
                            b.symbol
                        )
                    break

                case "qty":
                    compare = a.qty - b.qty
                    break

                case "price":
                    compare =
                        a.price - b.price
                    break
            }

            return sortAsc
                ? compare
                : -compare
        })

        return result

    }, [
        trades,
        search,
        sideFilter,
        dateRange,
        sortKey,
        sortAsc,
    ])

    return {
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
    }
}
