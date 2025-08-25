
import React from 'react';
import { CryptoPair } from '../types';

interface MarketsViewProps {
    cryptoData: CryptoPair[];
    onSelectCoin: (pair: CryptoPair) => void;
}

const MarketsView: React.FC<MarketsViewProps> = ({ cryptoData, onSelectCoin }) => {
    return (
        <div className="p-3">
            <h2 className="text-xl font-bold mb-4">All Markets</h2>
            <div className="bg-gray-800/50 p-2 rounded-lg space-y-1">
                {cryptoData.map(pair => {
                    const changePercent = pair.price > 0 ? (pair.change / (pair.price - pair.change) * 100) : 0;
                    return (
                        <div 
                            key={pair.symbol} 
                            className="grid grid-cols-3 items-center cursor-pointer p-2 rounded-md hover:bg-gray-700/50 transition-colors"
                            onClick={() => onSelectCoin(pair)}
                            role="button"
                            tabIndex={0}
                            aria-label={`Trade ${pair.name}`}
                        >
                            <div className="col-span-1">
                                <p className="font-semibold">{pair.symbol.replace('/USDT', '')}</p>
                                <p className="text-xs text-gray-400">{pair.name}</p>
                            </div>
                            <div className="col-span-1 text-right">
                                 <p className="font-mono">{pair.price.toFixed(pair.price > 1 ? 2 : 5)}</p>
                            </div>
                             <div className="col-span-1 flex justify-end">
                                <span className={`w-24 text-center py-2 rounded-md font-semibold text-white text-sm ${changePercent >= 0 ? 'bg-green-600/80' : 'bg-red-600/80'}`}>
                                    {changePercent.toFixed(2)}%
                                </span>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    );
};

export default MarketsView;
