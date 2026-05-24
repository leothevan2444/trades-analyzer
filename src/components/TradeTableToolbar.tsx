import { Search } from "lucide-react"

import type { DateRange } from "../types/filter"

type SideFilter =
    | "ALL"
    | "BUY"
    | "SELL"

type Props = {

    search: string

    setSearch: (
        value: string
    ) => void

    sideFilter: SideFilter

    setSideFilter: (
        value: SideFilter
    ) => void

    dateRange: DateRange

    setDateRange: (
        value: DateRange
    ) => void

}

export default function TradeTableToolbar({
    search,
    setSearch,

    sideFilter,
    setSideFilter,

    dateRange,
    setDateRange,
}: Props) {

    return (

        <div className="table-toolbar">

            <div
                className="table-search"
                style={{
                    position: "relative"
                }}
            >

                <Search
                    size={16}
                    style={{
                        position: "absolute",
                        left: 12,
                        top: 12,
                        opacity: 0.6,
                    }}
                />

                <input
                    className="table-input"
                    style={{
                        paddingLeft: 36,
                    }}
                    placeholder="Search Symbol"
                    value={search}
                    onChange={(e) =>
                        setSearch(
                            e.target.value
                        )
                    }
                />

            </div>

            <label className="table-filter-field">
                <span>Side</span>
                <select
                    className="table-select table-filter-select"
                    value={sideFilter}
                    onChange={(e) =>
                        setSideFilter(
                            e.target.value as SideFilter
                        )
                    }
                >

                    <option value="ALL">
                        ALL
                    </option>

                    <option value="BUY">
                        BUY
                    </option>

                    <option value="SELL">
                        SELL
                    </option>

                </select>
            </label>

            <label className="table-filter-field">
                <span>Range</span>
                <select
                    className="table-select table-filter-select"
                    value={dateRange}
                    onChange={(e) =>
                        setDateRange(
                            e.target.value as DateRange
                        )
                    }
                >
                    <option value="7D">
                        7D
                    </option>
                    <option value="30D">
                        30D
                    </option>

                    <option value="90D">
                        90D
                    </option>

                    <option value="1Y">
                        1Y
                    </option>

                    <option value="5Y">
                        5Y
                    </option>

                    <option value="ALL">
                        ALL
                    </option>
                </select>
            </label>
        </div>
    )
}
