import { useEffect, useRef, useState } from 'react';
import { createChart, ColorType, CandlestickSeries, BarSeries, LineSeries, AreaSeries, BaselineSeries, HistogramSeries, type IChartApi, type ISeriesApi, type Time } from 'lightweight-charts';
import {
    calculateSMA, calculateEMA, calculateBollingerBands,
    calculateAlligator, calculateCamarillaLevels,
    calculateRSI, calculateMACD, calculateATR
} from '../utils/indicators';

interface Props {
    lastMessage: any;
    chartType?: string;
    timeframe?: string;
    duration?: string;
    activeIndicators?: Array<{ id: string, type: string }>;
    onRemoveIndicator?: (id: string) => void;
    activeDrawingTool?: string | null;
    isMagnetEnabled?: boolean;
    isLocked?: boolean;
    isMaximized?: boolean;
}

export const ChartComponent = ({
    lastMessage,
    chartType = 'Candle',
    timeframe = '5m',
    duration = '1Y',
    activeIndicators = [],
    activeDrawingTool,
    isMagnetEnabled,
    isLocked,
    isMaximized
}: Props) => {
    const chartContainerRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const chartRef = useRef<IChartApi | null>(null);
    const mainSeriesRef = useRef<ISeriesApi<any> | null>(null);

    // Drawings: { type, p1: {time, price}, p2: {time, price} }
    const drawingsRef = useRef<any[]>([]);
    const [activeDrawing, setActiveDrawing] = useState<any | null>(null);

    // Dynamic series storage: ID -> Array of Series (e.g. BB has 3 lines)
    const indicatorSeriesRef = useRef<Map<string, ISeriesApi<any>[]>>(new Map());

    const lastPriceRef = useRef<number>(111.26);

    // Store data so we can re-render series when type changes
    const dataRef = useRef<any[]>([]);

    // Helper: Get interval in seconds
    const getIntervalSeconds = (tf: string): number => {
        if (tf.endsWith('m')) return parseInt(tf) * 60;
        if (tf.endsWith('h')) return parseInt(tf) * 3600;
        if (tf === 'Daily') return 86400;
        if (tf === 'Weekly') return 604800;
        if (tf === 'Monthly') return 2592000;
        if (tf === 'Quarterly') return 7776000;
        return 300; // Default 5m
    };

    // Helper: Get duration lookback in seconds (approx)
    const getDurationSeconds = (dur: string): number => {
        if (dur.endsWith('M')) return parseInt(dur) * 2592000;
        if (dur.endsWith('Y')) return parseInt(dur) * 31536000;
        if (dur === 'YTD') {
            const now = new Date();
            const start = new Date(now.getFullYear(), 0, 1);
            return (now.getTime() - start.getTime()) / 1000;
        }
        return 31536000; // Default 1Y
    };

    // Helper to create the correct series type
    const createMainSeries = (chart: IChartApi, type: string) => {
        switch (type) {
            case 'Bar (OHLC)':
                return chart.addSeries(BarSeries, {
                    thinBars: false,
                    upColor: '#9ca3af', // Monochrome (grey)
                    downColor: '#9ca3af',
                });
            case 'HLC':
                return chart.addSeries(BarSeries, {
                    upColor: '#26a69a',
                    downColor: '#ef5350',
                });
            case 'Line':
                return chart.addSeries(LineSeries, { color: '#2962ff' });
            case 'Area':
                return chart.addSeries(AreaSeries, {
                    lineColor: '#2962ff',
                    topColor: 'rgba(41, 98, 255, 0.3)',
                    bottomColor: 'rgba(41, 98, 255, 0)'
                });
            case 'Baseline':
                return chart.addSeries(BaselineSeries, {
                    baseValue: { type: 'price', price: 111.26 },
                    topLineColor: '#26a69a',
                    bottomLineColor: '#ef5350'
                });
            case 'Hollow Candle':
                return chart.addSeries(CandlestickSeries, {
                    upColor: 'transparent',
                    downColor: '#ef5350',
                    borderVisible: true,
                    borderColor: '#26a69a',
                    wickUpColor: '#26a69a',
                    wickDownColor: '#ef5350',
                });
            case 'Heikin Ashi':
                return chart.addSeries(CandlestickSeries, {
                    upColor: '#26a69a',
                    downColor: '#ef5350',
                    borderVisible: false,
                    wickUpColor: '#26a69a',
                    wickDownColor: '#ef5350',
                });
            case 'Renko':
                // Wickless candles to look like boxes
                return chart.addSeries(CandlestickSeries, {
                    upColor: '#2962ff',
                    downColor: '#ef5350',
                    borderVisible: true,
                    wickVisible: false,
                });
            case 'Scatter':
                // Using LineSeries with discrete style (Dashed) to simulate scatter
                return chart.addSeries(LineSeries, {
                    color: '#fbbf24',
                    lineWidth: 3,
                    lineStyle: 2, // Dashed (smaller segments than LargeDashed)
                });
            case 'Candle':
            default:
                return chart.addSeries(CandlestickSeries, {
                    upColor: '#26a69a',
                    downColor: '#ef5350',
                    borderVisible: false,
                    wickUpColor: '#26a69a',
                    wickDownColor: '#ef5350',
                });
        }
    };

    // Helper to format data based on series type
    const formatDataForSeries = (data: any[], type: string) => {
        // Line, Area, Baseline, Scatter expect { time, value }
        if (['Line', 'Area', 'Baseline', 'Scatter'].includes(type)) {
            return data.map(d => ({
                time: d.time,
                value: d.close
            }));
        }

        // Heikin Ashi Calculation
        if (type === 'Heikin Ashi') {
            const haData = [];
            let prevHAOpen = data.length > 0 ? data[0].open : 0;
            let prevHAClose = data.length > 0 ? data[0].close : 0;

            for (let i = 0; i < data.length; i++) {
                const d = data[i];
                const haClose = (d.open + d.high + d.low + d.close) / 4;
                const haOpen = i === 0 ? d.open : (prevHAOpen + prevHAClose) / 2;
                const haHigh = Math.max(d.high, haOpen, haClose);
                const haLow = Math.min(d.low, haOpen, haClose);

                haData.push({
                    time: d.time,
                    open: haOpen,
                    high: haHigh,
                    low: haLow,
                    close: haClose
                });

                prevHAOpen = haOpen;
                prevHAClose = haClose;
            }
            return haData;
        }

        // Candles and Bars expect { time, open, high, low, close }
        return data;
    };

    // Effect: Initialize Chart Instance (Mount only)
    useEffect(() => {
        if (!chartContainerRef.current) return;

        const handleResize = () => {
            if (chartRef.current && chartContainerRef.current) {
                chartRef.current.applyOptions({ width: chartContainerRef.current.clientWidth });
            }
        };

        const chart = createChart(chartContainerRef.current, {
            layout: {
                background: { type: ColorType.Solid, color: '#0f1114' },
                textColor: '#9ca3af',
            },
            grid: {
                vertLines: { color: '#1f2937' },
                horzLines: { color: '#1f2937' },
            },
            width: chartContainerRef.current.clientWidth,
            height: chartContainerRef.current.clientHeight,
            timeScale: {
                timeVisible: true,
                secondsVisible: false,
            },
        });

        chartRef.current = chart;

        window.addEventListener('resize', handleResize);

        const resizeObserver = new ResizeObserver(entries => {
            if (entries.length === 0 || entries[0].target !== chartContainerRef.current) { return; }
            const newRect = entries[0].contentRect;
            chart.applyOptions({ height: newRect.height, width: newRect.width });
        });
        resizeObserver.observe(chartContainerRef.current);

        return () => {
            window.removeEventListener('resize', handleResize);
            resizeObserver.disconnect();
            chart.remove();
        };
    }, []);

    // Effect: Disable pan/scroll when drawing
    useEffect(() => {
        if (!chartRef.current) return;
        chartRef.current.applyOptions({
            handleScroll: {
                mouseWheel: true,
                pressedMouseMove: !activeDrawingTool,
                horzTouchDrag: !activeDrawingTool,
                vertTouchDrag: !activeDrawingTool,
            },
            handleScale: {
                mouseWheel: true,
                pinch: true,
                axisPressedMouseMove: !activeDrawingTool,
            }
        });
    }, [activeDrawingTool]);

    // Flag to ensure we only generate data once we have a valid starting price
    const [hasInitialPrice, setHasInitialPrice] = useState(false);

    useEffect(() => {
        if (lastMessage && !hasInitialPrice) {
            setHasInitialPrice(true);
        }
    }, [lastMessage, hasInitialPrice]);

    // Effect: Generate Mock Data (Only on Timeframe/Duration change)
    useEffect(() => {
        if (!chartRef.current) return;

        // Wait for first message to have a realistic starting price if we don't have one yet
        if (!hasInitialPrice && !lastPriceRef.current && !lastMessage) return;

        const interval = getIntervalSeconds(timeframe);
        const lookback = getDurationSeconds(duration);
        const count = Math.min(Math.floor(lookback / interval), 1000);

        // Use the most recent price we know to seed the historical data
        const startPrice = lastMessage?.price || lastPriceRef.current || 150.00;
        const currentTime = Math.floor(Date.now() / 1000);
        const alignedEndTime = Math.floor(currentTime / interval) * interval;

        const newData: any[] = [];
        let currentPrice = startPrice;

        // Generate backwards starting from the PREVIOUS bar
        // This makes 'startPrice' the open of the current live bar.
        for (let i = 0; i < count; i++) {
            const time = alignedEndTime - ((i + 1) * interval);
            const volatility = 0.4;
            const change = (Math.random() - 0.5) * volatility;

            const close = currentPrice;
            const open = currentPrice - change;
            const high = Math.max(open, close) + Math.random() * 0.2;
            const low = Math.min(open, close) - Math.random() * 0.2;

            newData.push({
                time: time as any,
                open: Number(open.toFixed(2)),
                high: Number(high.toFixed(2)),
                low: Number(low.toFixed(2)),
                close: Number(close.toFixed(2)),
            });

            currentPrice = open;
        }

        // Lightweight Charts needs data sorted by time ascending
        newData.sort((a, b) => (a.time as number) - (b.time as number));

        dataRef.current = newData;
        lastPriceRef.current = startPrice;

    }, [timeframe, duration, hasInitialPrice]);

    // Effect: Manage Series Rendering (When Type or Data changes)
    useEffect(() => {
        if (!chartRef.current || dataRef.current.length === 0) return;

        // Cleanup old series
        if (mainSeriesRef.current) {
            chartRef.current.removeSeries(mainSeriesRef.current);
        }

        // Create new series
        const series = createMainSeries(chartRef.current, chartType);
        series.setData(formatDataForSeries(dataRef.current, chartType));
        mainSeriesRef.current = series;

        // Handle Dynamic Indicators (Re-render on data or type reset)

        // Handle Dynamic Indicators (Full Re-render on data reset)
        // Clear old
        indicatorSeriesRef.current.forEach(sList => sList.forEach(s => chartRef.current?.removeSeries(s)));
        indicatorSeriesRef.current.clear();

        // Render new
        // Calculate Layout
        const oscillators = activeIndicators.filter(i => ['RSI', 'MACD', 'ATR'].includes(i.type));
        const PANE_HEIGHT = 0.2; // 20% per oscillator
        const MAX_MAIN_SHRINK = 0.5; // Don't let main chart trigger smaller than 50%

        const totalOscHeight = Math.min(oscillators.length * PANE_HEIGHT, MAX_MAIN_SHRINK);
        const mainBottomMargin = totalOscHeight;

        // Apply margins to Main Price Scale (Right)
        chartRef.current.priceScale('right').applyOptions({
            scaleMargins: {
                top: 0.1, // Fixed top margin
                bottom: mainBottomMargin,
            },
        });

        let oscIndex = 0;

        activeIndicators.forEach(ind => {
            const inputData = dataRef.current.map((d: any) => ({ time: d.time, open: d.open, high: d.high, low: d.low, close: d.close }));
            const newSeriesList: ISeriesApi<any>[] = [];

            if (ind.type === 'SMA') {
                const data = calculateSMA(inputData, 20);
                const s = chartRef.current!.addSeries(LineSeries, {
                    color: 'yellow',
                    lineWidth: 2,
                    title: `SMA 20`
                });
                s.setData(data.map(d => ({ time: d.time as Time, value: d.value })));
                newSeriesList.push(s);
            }
            else if (ind.type === 'EMA') {
                const data = calculateEMA(inputData, 20);
                const s = chartRef.current!.addSeries(LineSeries, {
                    color: 'orange',
                    lineWidth: 2,
                    title: `EMA 20`
                });
                s.setData(data.map(d => ({ time: d.time as Time, value: d.value })));
                newSeriesList.push(s);
            }
            else if (ind.type === 'Bollinger Bands') {
                const data = calculateBollingerBands(inputData, 20, 2);
                const u = chartRef.current!.addSeries(LineSeries, { color: 'teal', lineWidth: 1, title: 'BB Upper' });
                const m = chartRef.current!.addSeries(LineSeries, { color: 'teal', lineWidth: 1, lineStyle: 2, title: 'BB Middle' });
                const l = chartRef.current!.addSeries(LineSeries, { color: 'teal', lineWidth: 1, title: 'BB Lower' });
                u.setData(data.map(d => ({ time: d.time as Time, value: d.upper })));
                m.setData(data.map(d => ({ time: d.time as Time, value: d.middle })));
                l.setData(data.map(d => ({ time: d.time as Time, value: d.lower })));
                newSeriesList.push(u, m, l);
            }
            else if (ind.type === 'Alligator') {
                const data = calculateAlligator(inputData);
                const j = chartRef.current!.addSeries(LineSeries, { color: 'blue', lineWidth: 1, title: 'Jaw' });
                const t = chartRef.current!.addSeries(LineSeries, { color: 'red', lineWidth: 1, title: 'Teeth' });
                const l = chartRef.current!.addSeries(LineSeries, { color: 'green', lineWidth: 1, title: 'Lips' });
                j.setData(data.jaw.map(d => ({ time: d.time as Time, value: d.value })));
                t.setData(data.teeth.map(d => ({ time: d.time as Time, value: d.value })));
                l.setData(data.lips.map(d => ({ time: d.time as Time, value: d.value })));
                newSeriesList.push(j, t, l);
            }
            else if (ind.type === 'Camarilla Pivots') {
                if (inputData.length > 0) {
                    const lastClose = inputData[inputData.length - 1].close;
                    const subset = inputData.slice(-200);
                    let h = -Infinity, l = Infinity;
                    subset.forEach((d: any) => { if (d.high > h) h = d.high; if (d.low < l) l = d.low; });

                    const levels = calculateCamarillaLevels(h, l, lastClose);
                    const r3 = chartRef.current!.addSeries(LineSeries, { color: 'red', lineWidth: 1, lineStyle: 2, title: 'R3' });
                    const s3 = chartRef.current!.addSeries(LineSeries, { color: 'green', lineWidth: 1, lineStyle: 2, title: 'S3' });
                    r3.setData(subset.map((d: any) => ({ time: d.time as Time, value: levels.r3 })));
                    s3.setData(subset.map((d: any) => ({ time: d.time as Time, value: levels.s3 })));
                    newSeriesList.push(r3, s3);
                }
            }
            else if (['RSI', 'MACD', 'ATR'].includes(ind.type)) {

                const myBottom = (oscillators.length - 1 - oscIndex) * PANE_HEIGHT;
                const myTop = 1.0 - (myBottom + PANE_HEIGHT);

                if (ind.type === 'RSI') {
                    const s = chartRef.current!.addSeries(LineSeries, {
                        color: 'purple',
                        lineWidth: 2,
                        priceScaleId: ind.id,
                        title: 'RSI'
                    });
                    chartRef.current!.priceScale(ind.id).applyOptions({
                        scaleMargins: { top: myTop, bottom: myBottom },
                    });
                    s.setData(calculateRSI(inputData, 14).map(d => ({ time: d.time as Time, value: d.value })));
                    newSeriesList.push(s);
                }
                else if (ind.type === 'MACD') {
                    const m = chartRef.current!.addSeries(LineSeries, { color: 'blue', priceScaleId: ind.id, title: 'MACD' });
                    chartRef.current!.priceScale(ind.id).applyOptions({
                        scaleMargins: { top: myTop, bottom: myBottom },
                    });
                    const sig = chartRef.current!.addSeries(LineSeries, { color: 'orange', priceScaleId: ind.id, title: 'Signal' });
                    const h = chartRef.current!.addSeries(HistogramSeries, { color: 'gray', priceScaleId: ind.id, title: 'Hist' });

                    const data = calculateMACD(inputData, 12, 26, 9);
                    m.setData(data.map(d => ({ time: d.time as Time, value: d.macd })));
                    sig.setData(data.map(d => ({ time: d.time as Time, value: d.signal })));
                    h.setData(data.map(d => ({ time: d.time as Time, value: d.histogram, color: d.histogram >= 0 ? '#26a69a' : '#ef5350' })));
                    newSeriesList.push(m, sig, h);
                }
                else if (ind.type === 'ATR') {
                    const s = chartRef.current!.addSeries(LineSeries, {
                        color: 'maroon',
                        lineWidth: 2,
                        priceScaleId: ind.id,
                        title: 'ATR'
                    });
                    chartRef.current!.priceScale(ind.id).applyOptions({
                        scaleMargins: { top: myTop, bottom: myBottom },
                    });
                    s.setData(calculateATR(inputData, 14).map(d => ({ time: d.time as Time, value: d.value })));
                    newSeriesList.push(s);
                }

                oscIndex++;
            }

            indicatorSeriesRef.current.set(ind.id, newSeriesList);
        });

    }, [timeframe, duration, chartType, activeIndicators]);

    // Effect: Handle Real-time WebSocket Updates
    useEffect(() => {
        if (!chartRef.current || !mainSeriesRef.current || !lastMessage) return;

        const interval = getIntervalSeconds(timeframe);
        const lastData = dataRef.current[dataRef.current.length - 1];
        const currentTime = Math.floor(Date.now() / 1000);
        const currentBarTime = Math.floor(currentTime / interval) * interval;

        const price = Number(lastMessage.price.toFixed(2));

        let updatedBar: any;

        if (lastData && lastData.time === currentBarTime) {
            updatedBar = {
                ...lastData,
                high: Math.max(lastData.high, price),
                low: Math.min(lastData.low, price),
                close: price,
            };
            dataRef.current[dataRef.current.length - 1] = updatedBar;
        } else {
            const prevClose = lastData ? lastData.close : price;
            updatedBar = {
                time: currentBarTime as any,
                open: prevClose,
                high: Math.max(prevClose, price),
                low: Math.min(prevClose, price),
                close: price,
            };
            dataRef.current.push(updatedBar);
        }

        // Update main series
        if (['Line', 'Area', 'Baseline', 'Scatter'].includes(chartType)) {
            mainSeriesRef.current.update({ time: updatedBar.time, value: updatedBar.close });
        } else if (chartType === 'Heikin Ashi') {
            const prevBar = dataRef.current[dataRef.current.length - 2];
            const haClose = (updatedBar.open + updatedBar.high + updatedBar.low + updatedBar.close) / 4;
            let haOpen = updatedBar.open;
            if (prevBar) {
                const prevHAClose = (prevBar.open + prevBar.high + prevBar.low + prevBar.close) / 4;
                const prevHAOpen = prevBar.open;
                haOpen = (prevHAOpen + prevHAClose) / 2;
            }
            mainSeriesRef.current.update({
                time: updatedBar.time,
                open: haOpen,
                high: Math.max(updatedBar.high, haOpen, haClose),
                low: Math.min(updatedBar.low, haOpen, haClose),
                close: haClose
            });
        } else {
            mainSeriesRef.current.update(updatedBar);
        }

        // Since oscillators/indicators are recalculated on state changes (activeIndicators, timeframe, etc.)
        // and we want them to update in real-time, we could either:
        // 1. Trigger a re-render of the indicators hook (expensive)
        // 2. Update them here if we have refs to their series.
        // For now, simpler to just ensure they aren't "idle" by making sure the data buffer is live.

        lastPriceRef.current = price;

    }, [lastMessage, chartType, timeframe]);



    // --- Drawing Engine Helpers ---
    const getPointFromEvent = (e: React.MouseEvent | MouseEvent) => {
        if (!chartRef.current || !mainSeriesRef.current || !chartContainerRef.current) return null;

        const rect = chartContainerRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const time = chartRef.current.timeScale().coordinateToTime(x);
        let price = mainSeriesRef.current.coordinateToPrice(y);

        if (isMagnetEnabled && price !== null && time !== null) {
            // Find nearest candle
            const nearest = dataRef.current.find(d => d.time === time);
            if (nearest) {
                const levels = [nearest.open, nearest.high, nearest.low, nearest.close];
                price = levels.reduce((prev, curr) => Math.abs(curr - price!) < Math.abs(prev - price!) ? curr : prev);
            }
        }

        return { x, y, time, price };
    };

    const handleMouseDown = (e: React.MouseEvent) => {
        if (!activeDrawingTool || isLocked) return;
        const point = getPointFromEvent(e);
        if (!point || !point.time || point.price === null) return;

        setActiveDrawing({
            type: activeDrawingTool,
            p1: { time: point.time, price: point.price },
            p2: { time: point.time, price: point.price },
            id: Date.now()
        });
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!activeDrawingTool || !activeDrawing || isLocked) return;
        const point = getPointFromEvent(e);
        if (!point || !point.time || point.price === null) return;

        setActiveDrawing((prev: any) => ({
            ...prev,
            p2: { time: point.time, price: point.price }
        }));
    };

    const handleMouseUp = () => {
        if (!activeDrawing || isLocked) return;
        drawingsRef.current.push(activeDrawing);
        setActiveDrawing(null);
    };

    // --- Sync Canvas Size ---
    useEffect(() => {
        if (!chartContainerRef.current || !canvasRef.current) return;
        const container = chartContainerRef.current;
        const canvas = canvasRef.current;

        const ro = new ResizeObserver(entries => {
            const entry = entries[0];
            if (entry) {
                canvas.width = entry.contentRect.width;
                canvas.height = entry.contentRect.height;
            }
        });
        ro.observe(container);
        return () => ro.disconnect();
    }, []);

    // Rendering loop for Canvas
    useEffect(() => {
        if (!chartRef.current || !mainSeriesRef.current || !canvasRef.current) return;
        const chart = chartRef.current;
        const series = mainSeriesRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const render = () => {
            const width = canvas.width;
            const height = canvas.height;
            ctx.clearRect(0, 0, width, height);

            const allDrawings = [...drawingsRef.current, ...(activeDrawing ? [activeDrawing] : [])];

            allDrawings.forEach(draw => {
                const x1 = chart.timeScale().timeToCoordinate(draw.p1.time);
                const y1 = series.priceToCoordinate(draw.p1.price);
                const x2 = chart.timeScale().timeToCoordinate(draw.p2.time);
                const y2 = series.priceToCoordinate(draw.p2.price);

                if (x1 === null || y1 === null || x2 === null || y2 === null) return;

                ctx.strokeStyle = '#2962ff';
                ctx.fillStyle = '#2962ff';
                ctx.lineWidth = 2;

                if (draw.type === 'trend') {
                    ctx.beginPath();
                    ctx.moveTo(x1, y1);
                    ctx.lineTo(x2, y2);
                    ctx.stroke();
                }
                else if (draw.type === 'fib') {
                    const levels = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1];
                    const diff = draw.p1.price - draw.p2.price;
                    levels.forEach(lvl => {
                        const price = draw.p2.price + diff * lvl;
                        const y = series.priceToCoordinate(price);
                        if (y !== null) {
                            ctx.beginPath();
                            ctx.strokeStyle = `rgba(255, 255, 255, ${0.2 + lvl * 0.3})`;
                            ctx.moveTo(0, y);
                            ctx.lineTo(width, y);
                            ctx.stroke();
                            ctx.fillStyle = '#9ca3af';
                            ctx.font = '10px Arial';
                            ctx.fillText(`${lvl.toFixed(3)}`, 5, y - 2);
                        }
                    });
                }
                else if (draw.type === 'ellipse') {
                    ctx.beginPath();
                    const rx = Math.abs(x1 - x2) / 2;
                    const ry = Math.abs(y1 - y2) / 2;
                    ctx.ellipse((x1 + x2) / 2, (y1 + y2) / 2, rx, ry, 0, 0, Math.PI * 2);
                    ctx.stroke();
                }
                else if (draw.type === 'arrow') {
                    ctx.beginPath();
                    ctx.moveTo(x1, y1);
                    ctx.lineTo(x1 - 10, y1 + 10);
                    ctx.lineTo(x1 + 10, y1 + 10);
                    ctx.closePath();
                    ctx.fill();
                }
                else if (draw.type === 'date') {
                    ctx.fillStyle = 'rgba(41, 98, 255, 0.1)';
                    ctx.fillRect(Math.min(x1, x2), 0, Math.abs(x1 - x2), height);
                }
            });
        };

        chart.timeScale().subscribeVisibleTimeRangeChange(render);
        chart.subscribeCrosshairMove(render);
        render(); // Initial

        return () => {
            chart.timeScale().unsubscribeVisibleTimeRangeChange(render);
            chart.unsubscribeCrosshairMove(render);
        };
    }, [activeDrawing, lastMessage, isMaximized]); // Add isMaximized to trigger render on layout change

    return (
        <div className="flex-1 relative w-full h-full">
            <div
                ref={chartContainerRef}
                className="w-full h-full relative"
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
            >
                <canvas
                    ref={canvasRef}
                    className="absolute inset-0 pointer-events-none z-20"
                />
            </div>
        </div>
    );
};
