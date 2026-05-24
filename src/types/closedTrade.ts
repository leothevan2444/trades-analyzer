export type ClosedTrade = {

    symbol: string

    entryDate: Date

    exitDate: Date

    qty: number

    entryPrice: number

    exitPrice: number

    pnl: number

    pnlPercent: number

    holdDays: number
}

export type OpenPosition = {

    symbol: string

    stock: string

    entryDate: Date

    qty: number

    entryPrice: number

    costBasis: number

    holdDays: number
}
