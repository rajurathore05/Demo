import { ChartData, LineData } from '../types';

/**
 * Calculates the Exponential Moving Average (EMA) for a given set of data.
 * @param data - The array of chart data points.
 * @param period - The period for the EMA (e.g., 20).
 * @returns An array of LineData points representing the EMA.
 */
export const calculateEMA = (data: ChartData[], period: number): LineData[] => {
    if (data.length < period) return [];
    
    const result: LineData[] = [];
    const multiplier = 2 / (period + 1);
    
    // Calculate initial SMA
    let sum = 0;
    for (let i = 0; i < period; i++) {
        sum += data[i].close;
    }
    let ema = sum / period;
    
    result.push({ time: data[period - 1].time, value: ema });
    
    // Calculate subsequent EMAs
    for (let i = period; i < data.length; i++) {
        ema = (data[i].close - ema) * multiplier + ema;
        result.push({ time: data[i].time, value: ema });
    }
    
    return result;
};
