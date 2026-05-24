import { useEffect, useRef } from "react"
import {
    ColorType,
    createChart,
    LineSeries,
} from "lightweight-charts"
import type {
    IChartApi,
    ISeriesApi,
    LineData,
    Time,
} from "lightweight-charts"

export type EquityPoint = {

    time: Time

    value: number
}

export function useChart(

    points: EquityPoint[]

) {

    const containerRef =
        useRef<HTMLDivElement | null>(null)

    useEffect(() => {

        const container =
            containerRef.current

        if (!container) return

        const chart: IChartApi =
            createChart(container, {
                width: container.clientWidth,
                height: 280,
                layout: {
                    background: {
                        type: ColorType.Solid,
                        color: "transparent",
                    },
                    textColor: "#aaa",
                },
                grid: {
                    vertLines: {
                        color: "rgba(255,255,255,0.06)",
                    },
                    horzLines: {
                        color: "rgba(255,255,255,0.06)",
                    },
                },
                rightPriceScale: {
                    borderColor: "rgba(255,255,255,0.12)",
                },
                timeScale: {
                    borderColor: "rgba(255,255,255,0.12)",
                },
            })

        const series: ISeriesApi<"Line"> =
            chart.addSeries(LineSeries, {
                color: "#3b82f6",
                lineWidth: 2,
            })

        series.setData(points as LineData[])
        chart.timeScale().fitContent()

        const resizeObserver =
            new ResizeObserver(() => {
                chart.applyOptions({
                    width: container.clientWidth,
                })
            })

        resizeObserver.observe(container)

        return () => {
            resizeObserver.disconnect()
            chart.remove()
        }

    }, [points])

    return containerRef
}
