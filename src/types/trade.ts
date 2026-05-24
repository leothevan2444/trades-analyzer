export type TradeRecord = {

    id: string

    date: Date

    symbol: string

    stock: string

    side: "BUY" | "SELL"

    qty: number

    price: number

    fee: number
}