import Papa from "papaparse"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faUpload } from "@fortawesome/free-solid-svg-icons"
import {
    useCallback,
    useEffect,
    useState,
} from "react"
import { useTradeStore } from "../stores/tradeStore"
import tradesCsv from "../assets/trades.csv?raw"
import type { TradeRecord } from "../types/trade"

type CsvTradeRow = {

    date?: string

    stock?: string

    symbol?: string

    side?: string

    qty?: string

    price?: string

    fee?: string
}

export default function CSVUploader() {

    const [fileName, setFileName] =
        useState("Sample CSV")

    const setTrades =
        useTradeStore(
            (s) => s.setTrades
        )

    const handleFile = useCallback((file: File) => {
        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: (result) => {
                const trades =
                    (result.data as CsvTradeRow[])
                        .map(
                            (row, index): TradeRecord | null => {

                                const side =
                                    row.side?.trim().toUpperCase()

                                if (
                                    side !== "BUY"
                                    &&
                                    side !== "SELL"
                                ) {

                                    return null
                                }

                                const date =
                                    new Date(row.date ?? "")

                                const qty =
                                    Number(row.qty)

                                const price =
                                    Number(row.price)

                                if (
                                    Number.isNaN(date.getTime())
                                    ||
                                    !Number.isFinite(qty)
                                    ||
                                    !Number.isFinite(price)
                                ) {

                                    return null
                                }

                                return {
                                    id: String(index),
                                    date,
                                    stock:
                                        row.stock?.trim() ?? "",
                                    symbol:
                                        row.symbol?.trim() ?? "",
                                    side,
                                    qty,
                                    price,
                                    fee:
                                        Number(row.fee ?? 0) || 0,
                                }
                            }
                        )
                        .filter(
                            (trade): trade is TradeRecord =>
                                trade !== null
                        )

                setTrades(trades)
            }
        })
    }, [setTrades])

    const selectFile = (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {

        const file =
            e.target.files?.[0]

        if (!file) return

        setFileName(file.name)
        handleFile(file)
    }

    useEffect(() => {

        const file =
            new File([tradesCsv], "", {
                type: "text/plain",
            })

        handleFile(file)

    }, [handleFile])


    return (
        <label className="csv-upload">
            <input
                type="file"
                accept=".csv"
                onChange={selectFile}
            />
            <span className="csv-upload-button">
                <FontAwesomeIcon icon={faUpload} />
                Upload CSV
            </span>
            <span className="csv-upload-name">
                {fileName}
            </span>
        </label>
    )
}
