
import React from 'react';
import { OrderBookEntry } from '../types';

interface DepthChartProps {
    bids: OrderBookEntry[];
    asks: OrderBookEntry[];
}

const DepthChart: React.FC<DepthChartProps> = ({ bids, asks }) => {
    // Take more entries for a smoother visual
    const topAsks = [...asks].sort((a, b) => a.price - b.price).slice(0, 8).reverse();
    const topBids = [...bids].sort((a, b) => b.price - a.price).slice(0, 8);
    
    const allQuantities = [...topAsks, ...topBids].map(o => o.quantity);
    const maxQuantity = Math.max(...allQuantities, 0);

    const renderBar = (order: OrderBookEntry, type: 'bid' | 'ask') => {
        const percentage = maxQuantity > 0 ? (order.quantity / maxQuantity) * 100 : 0;
        const bgColor = type === 'bid' ? 'bg-green-500/20' : 'bg-red-500/20';
        const priceColor = type === 'bid' ? 'text-green-400' : 'text-red-400';

        return (
            <div key={order.price} className="relative h-[12.5%] flex items-center justify-end text-xs font-mono pr-1">
                <span className={`z-10 ${priceColor}`}>{order.price.toFixed(2)}</span>
                <div className={`absolute right-0 top-0 bottom-0 ${bgColor}`} style={{ width: `${percentage}%` }}></div>
            </div>
        );
    };

    return (
        <div className="absolute top-10 right-0 h-[calc(100%-5rem)] w-24 bg-transparent flex flex-col justify-center pointer-events-none z-10">
            <div className="flex-1 flex flex-col-reverse justify-start">
                {topAsks.map(ask => renderBar(ask, 'ask'))}
            </div>
             <div className="flex-1 flex flex-col justify-start">
                {topBids.map(bid => renderBar(bid, 'bid'))}
            </div>
        </div>
    );
};

export default DepthChart;
