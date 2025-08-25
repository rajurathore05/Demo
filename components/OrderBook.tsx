
import React from 'react';
import { OrderBookEntry, CryptoPair } from '../types';

interface OrderBookProps {
    bids: OrderBookEntry[];
    asks: OrderBookEntry[];
    selectedPair: CryptoPair;
    onPriceClick: (price: number) => void;
    side: 'bids' | 'asks';
}

const OrderBook: React.FC<OrderBookProps> = ({ bids, asks, selectedPair, onPriceClick, side }) => {
    const baseCurrency = selectedPair.symbol.split('/')[0];

    const sortedAsks = [...asks].sort((a, b) => a.price - b.price).slice(0, 20).reverse();
    const sortedBids = [...bids].sort((a, b) => b.price - a.price).slice(0, 20);
    
    const maxQuantity = Math.max(
        ...sortedAsks.map(a => a.quantity),
        ...sortedBids.map(b => b.quantity),
        0
    );
    
    const priceFormatter = new Intl.NumberFormat('en-US', { 
        minimumFractionDigits: selectedPair.price > 1 ? 2 : 5, 
        maximumFractionDigits: selectedPair.price > 1 ? 2 : 5 
    });

    const renderRow = (entry: OrderBookEntry, type: 'bid' | 'ask') => {
        const depthPercentage = maxQuantity > 0 ? (entry.quantity / maxQuantity) * 100 : 0;
        const bgColor = type === 'bid' ? `rgba(34, 197, 94, 0.15)` : `rgba(239, 68, 68, 0.15)`;
        
        const background = type === 'bid' 
            ? `linear-gradient(to left, ${bgColor} ${depthPercentage}%, transparent ${depthPercentage}%)`
            : `linear-gradient(to left, ${bgColor} ${depthPercentage}%, transparent ${depthPercentage}%)`;
        
        const priceColor = type === 'bid' ? 'text-green-400' : 'text-red-400';

        return (
            <div key={entry.price} style={{ background }} className="grid grid-cols-2 gap-2 h-6 items-center px-1 font-mono">
                <span className={priceColor}>{priceFormatter.format(entry.price)}</span>
                <span className="text-gray-200 text-right">{entry.quantity.toFixed(4)}</span>
            </div>
        );
    };

    return (
        <div className="text-xs h-full flex flex-col flex-grow">
            <div className="grid grid-cols-2 gap-2 text-gray-500 px-1 mb-1">
                <span>Price (USDT)</span>
                <span className="text-right">Amount ({baseCurrency})</span>
            </div>
            
            <div className="flex-grow overflow-hidden">
                {side === 'asks' && (
                    <div className="flex flex-col justify-start">
                        {sortedAsks.map(ask => renderRow(ask, 'ask'))}
                    </div>
                )}

                {side === 'bids' && (
                    <div className="flex flex-col justify-start">
                        {sortedBids.map(bid => renderRow(bid, 'bid'))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default OrderBook;