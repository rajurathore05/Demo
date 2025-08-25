import React, { useEffect, useRef } from 'react';
import { createChart, ColorType, IChartApi, ISeriesApi, CandlestickData, HistogramData, PriceLineOptions, LineData, UTCTimestamp } from 'lightweight-charts';
import { ChartData, CryptoPair, IndicatorConfig } from '../types';
import { calculateEMA } from '../services/indicatorService';

interface ChartProps {
    data: ChartData[];
    selectedPair: CryptoPair;
    activeIndicators: IndicatorConfig[];
    isLiteMode: boolean;
    timeframe: string;
    isChartLoading: boolean;
}

const Chart: React.FC<ChartProps> = ({ data, selectedPair, activeIndicators, isLiteMode, timeframe, isChartLoading }) => {
    const chartContainerRef = useRef<HTMLDivElement>(null);
    const chartRef = useRef<IChartApi | null>(null);
    const candleSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
    const volumeSeriesRef = useRef<ISeriesApi<'Histogram'> | null>(null);
    const priceLineRef = useRef<any>(null);
    const indicatorSeriesRefs = useRef<Map<string, ISeriesApi<'Line'>>>(new Map());
    const isInitialDataSet = useRef(false);


    useEffect(() => {
        if (!chartContainerRef.current) return;

        const chart = createChart(chartContainerRef.current, {
            layout: {
                background: { type: ColorType.Solid, color: '#111827' },
                textColor: '#D1D5DB',
            },
            grid: {
                vertLines: { color: '#374151' },
                horzLines: { color: '#374151' },
            },
            crosshair: {
                mode: isLiteMode ? 0 : 1, // 0 = Normal, 1 = Magnet
            },
            rightPriceScale: {
                borderColor: '#4B5563',
            },
            timeScale: {
                borderColor: '#4B5563',
                timeVisible: true,
                secondsVisible: false,
            },
            width: chartContainerRef.current.clientWidth,
            height: chartContainerRef.current.clientHeight,
        });

        chartRef.current = chart;

        const candleSeries = (chart as any).addCandlestickSeries({
            upColor: '#22c55e',
            downColor: '#ef4444',
            borderDownColor: '#ef4444',
            borderUpColor: '#22c55e',
            wickDownColor: '#ef4444',
            wickUpColor: '#22c55e',
        });
        candleSeriesRef.current = candleSeries;

        const volumeSeries = (chart as any).addHistogramSeries({
            color: '#374151',
            priceFormat: {
                type: 'volume',
            },
            priceScaleId: '', // Attach to main scale, but invisible
        });
        // Make volume scale invisible
        chart.priceScale('').applyOptions({
             visible: false,
        });

        volumeSeries.priceScale().applyOptions({
            scaleMargins: {
                top: 0.8,
                bottom: 0,
            },
        });


        volumeSeriesRef.current = volumeSeries;

        const handleResize = () => {
            if (chartContainerRef.current && chartRef.current) {
                chartRef.current.applyOptions({ width: chartContainerRef.current.clientWidth });
            }
        };

        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
            chart.remove();
        };
    }, [isLiteMode]);

    useEffect(() => {
        if (chartRef.current) {
            chartRef.current.applyOptions({
                 crosshair: {
                    mode: isLiteMode ? 0 : 1,
                },
            });
        }
    }, [isLiteMode]);

    useEffect(() => {
        if (!candleSeriesRef.current || !volumeSeriesRef.current || !chartRef.current) {
            return;
        }
    
        if (data.length === 0) {
            candleSeriesRef.current.setData([]);
            volumeSeriesRef.current.setData([]);
            isInitialDataSet.current = false; // Reset for the next dataset
            return;
        }

        const candleData: CandlestickData[] = data.map(d => ({
            time: d.time as UTCTimestamp, open: d.open, high: d.high, low: d.low, close: d.close,
        }));
        
        const volumeData: HistogramData[] = data.map(d => ({
            time: d.time as UTCTimestamp, value: d.volume || 0,
            color: d.close >= d.open ? 'rgba(34, 197, 94, 0.5)' : 'rgba(239, 68, 68, 0.5)',
        }));
    
        candleSeriesRef.current.setData(candleData);
        volumeSeriesRef.current.setData(volumeData);
    
        if (!isInitialDataSet.current) {
            chartRef.current.timeScale().fitContent();
            isInitialDataSet.current = true;
        }
    
    }, [data]);

     useEffect(() => {
        if (!chartRef.current || !data || data.length === 0) return;

        const currentSeries = indicatorSeriesRefs.current;
        const activeIndicatorIds = new Set(activeIndicators.map(ind => ind.id));

        // Remove old series
        for (const [id, series] of currentSeries.entries()) {
            if (!activeIndicatorIds.has(id)) {
                chartRef.current.removeSeries(series);
                currentSeries.delete(id);
            }
        }

        // Add or update series
        activeIndicators.forEach(indicator => {
            let series = currentSeries.get(indicator.id);
            if (!series) {
                series = (chartRef.current! as any).addLineSeries({
                    color: indicator.color,
                    lineWidth: 2,
                    crosshairMarkerVisible: false,
                    lastValueVisible: false,
                    priceLineVisible: false,
                });
                currentSeries.set(indicator.id, series);
            }
             series.applyOptions({ color: indicator.color });

            if (indicator.name === 'EMA') {
                const emaData = calculateEMA(data, indicator.period);
                series.setData(emaData as LineData[]);
            }
        });

    }, [activeIndicators, data]);
    
    useEffect(() => {
        if (!candleSeriesRef.current || !selectedPair) return;

        const price = selectedPair.price;
        const color = selectedPair.change >= 0 ? '#22c55e' : '#ef4444';
        
        const lineOptions: PriceLineOptions = {
            price,
            color,
            lineWidth: 1,
            lineStyle: 2, // Dotted
            axisLabelVisible: true,
            title: '',
            lineVisible: true,
            axisLabelColor: color,
            axisLabelTextColor: '#ffffff',
        };

        if (priceLineRef.current) {
            priceLineRef.current.applyOptions(lineOptions);
        } else {
            priceLineRef.current = candleSeriesRef.current.createPriceLine(lineOptions);
        }

    }, [selectedPair.price, selectedPair.change]);


    if (data.length === 0 && !isChartLoading) {
        return <div className="flex items-center justify-center h-full text-gray-500">No chart data available.</div>;
    }

    return <div ref={chartContainerRef} className="w-full h-full" />;
};

export default Chart;