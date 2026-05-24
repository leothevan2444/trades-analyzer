import { subDays, subYears } from "date-fns"

import type { DateRange } from "../types/filter"

export function getRangeStart(

    range: DateRange

): Date {

    const now = new Date()

    switch (range) {

        case "7D":
            return subDays(now, 7)

        case "30D":
            return subDays(now, 30)

        case "90D":
            return subDays(now, 90)

        case "1Y":
            return subYears(now, 1)

        case "5Y":
            return subYears(now, 5)

        case "ALL":
            return new Date(0)

        default:
            return new Date(0)
    }
}
