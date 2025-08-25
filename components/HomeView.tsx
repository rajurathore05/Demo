import React from 'react';
import { CryptoPair, Position, OpenOrder, View, Trade } from '../types';

interface HomeViewProps {
    cryptoData: CryptoPair[];
    openPositions: Position[];
    openOrders: OpenOrder[];
    tradeHistory: Trade[];
    balance: number;
    onSelectPairAndTrade: (pair: CryptoPair) => void;
    onOpenAddFundsModal: () => void;
}

const HomeView: React.FC<HomeViewProps> = ({ cryptoData, openPositions, balance, onSelectPairAndTrade, onOpenAddFundsModal }) => {
    
    const unrealizedPnl = openPositions.reduce((acc, pos) => {
        const currentPrice = cryptoData.find(p => p.symbol === pos.symbol)?.price || pos.entryPrice;
        return acc + (pos.type === 'long' ? (currentPrice - pos.entryPrice) * pos.amount : (pos.entryPrice - currentPrice) * pos.amount);
    }, 0);
    const totalMargin = openPositions.reduce((acc, pos) => acc + pos.margin, 0);
    const accountValue = balance + totalMargin + unrealizedPnl;

    const formatMarketCap = (cap: number): string => {
        if (cap >= 1_000_000_000) {
            return `$${(cap / 1_000_000_000).toFixed(2)}B`;
        }
        if (cap >= 1_000_000) {
            return `$${(cap / 1_000_000).toFixed(2)}M`;
        }
        if (cap > 0) {
             return `$${(cap / 1_000_000).toFixed(2)}M`;
        }
        return `$-`;
    };

    return (
        <div className="p-4 space-y-5">
            {/* Account Value Section */}
            <div className="flex justify-between items-center">
                <div className="flex items-end space-x-6">
                    <div>
                        <p className="text-sm text-gray-400">Account Value</p>
                        <p className="text-2xl font-bold font-mono tracking-tight">${accountValue.toFixed(2)}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-400">UPNL</p>
                        <p className={`text-lg font-mono font-semibold ${unrealizedPnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>${unrealizedPnl.toFixed(2)}</p>
                    </div>
                </div>
                 <button
                    onClick={onOpenAddFundsModal}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md text-sm transition-colors"
                >
                    + Add Funds
                </button>
            </div>

            {/* Promo Card */}
            <div 
                className="bg-gradient-to-r from-indigo-500 to-purple-600 p-4 rounded-lg text-white cursor-pointer transition-transform transform hover:scale-[1.02] shadow-lg"
                role="button"
                tabIndex={0}
                onClick={onOpenAddFundsModal}
            >
                <div className="flex justify-between items-center">
                    <div>
                        <h3 className="font-bold text-md">Win 1250 Delta Cash</h3>
                        <p className="text-xs opacity-90">Trade 18/30 Days to win</p>
                    </div>
                    <div className="text-center font-mono bg-black/20 px-3 py-1 rounded-md text-sm">
                        02d:13h
                    </div>
                </div>
            </div>
            
            {/* Market List */}
            <div className="bg-[#1C202E] p-3 rounded-lg">
                <div className="grid grid-cols-4 text-xs text-gray-400 pb-2 border-b border-gray-700/50 px-2">
                    <span className="col-span-1">Name</span>
                    <span className="col-span-1 text-right">Price</span>
                    <span className="col-span-1 text-right flex justify-end items-center">
                        Market Cap
                        <span className="inline-block animate-spin-slow text-gray-500 ml-1 text-sm">↻</span>
                    </span>
                    <span className="col-span-1 text-right">% Change</span>
                </div>
                <div className="space-y-1 mt-1">
                    {cryptoData.map(pair => {
                        const changePercent = pair.price > 0 && (pair.price - pair.change) !== 0 ? (pair.change / (pair.price - pair.change) * 100) : 0;
                        const marketCap = (pair.circulatingSupply || 0) * pair.price;
                        return (
                            <div 
                                key={pair.symbol} 
                                className="grid grid-cols-4 items-center p-2 rounded-lg hover:bg-gray-800/50 cursor-pointer"
                                onClick={() => onSelectPairAndTrade(pair)}
                                role="button"
                                tabIndex={0}
                                aria-label={`Trade ${pair.name}`}
                            >
                                <div className="col-span-1">
                                    <p className="font-bold text-sm">{pair.symbol.replace('/USDT', '')}</p>
                                    <p className="text-xs text-gray-400">{pair.name}</p>
                                </div>
                                <div className="col-span-1 text-right">
                                     <p className="font-mono text-sm">${pair.price.toFixed(pair.price > 1 ? 2 : 5)}</p>
                                </div>
                                <div className="col-span-1 text-right">
                                     <p className="font-mono text-sm">{formatMarketCap(marketCap)}</p>
                                </div>
                                 <div className="col-span-1 flex justify-end">
                                    <span className={`px-2 py-1.5 rounded-md font-semibold text-white text-xs w-20 text-center ${changePercent >= 0 ? 'bg-green-600/80' : 'bg-red-600/80'}`}>
                                        {changePercent >= 0 ? '+' : ''}{changePercent.toFixed(2)}%
                                    </span>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
    );
};

export default HomeView;