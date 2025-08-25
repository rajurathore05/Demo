
import React, { useState } from 'react';
import { CryptoPair, CryptoCategory } from '../types';
import { StarIcon } from './icons/BottomNavIcons';

interface MarketsViewProps {
    cryptoData: CryptoPair[];
    onSelectCoin: (pair: CryptoPair) => void;
    watchlist: string[];
    setWatchlist: React.Dispatch<React.SetStateAction<string[]>>;
}

type TopTab = 'Watchlist' | 'Options' | 'Futures' | 'Tracker';
const CATEGORIES: CryptoCategory[] = ['ALL', 'NEW', 'LAYER 1', 'SMART CONTRACT', 'MEME', 'AI', 'GAMING', 'DEFI'];

const MarketsView: React.FC<MarketsViewProps> = ({ cryptoData, onSelectCoin, watchlist, setWatchlist }) => {
    const [activeTopTab, setActiveTopTab] = useState<TopTab>('Futures');
    const [activeCategory, setActiveCategory] = useState<CryptoCategory>('ALL');

    const handleStarClick = (e: React.MouseEvent, apiSymbol: string) => {
        e.stopPropagation();
        setWatchlist(prev =>
            prev.includes(apiSymbol)
                ? prev.filter(s => s !== apiSymbol)
                : [...prev, apiSymbol]
        );
    };

    const formatVolume = (volume: number): string => {
        if (volume >= 1_000_000_000) return `$${(volume / 1_000_000_000).toFixed(2)}B`;
        if (volume >= 1_000_000) return `$${(volume / 1_000_000).toFixed(2)}M`;
        if (volume > 0) return `$${(volume / 1_000).toFixed(2)}K`;
        return `$-`;
    };

    const topTabs: TopTab[] = ['Watchlist', 'Options', 'Futures', 'Tracker'];

    let displayedCoins = cryptoData;

    if (activeTopTab === 'Watchlist') {
        displayedCoins = cryptoData.filter(pair => watchlist.includes(pair.apiSymbol));
    } else if (activeTopTab === 'Futures' && activeCategory !== 'ALL') {
        displayedCoins = cryptoData.filter(pair => pair.category === activeCategory);
    }
    
    const renderContent = () => {
        if (activeTopTab === 'Options' || activeTopTab === 'Tracker') {
            return <div className="text-center p-10 text-gray-500">Coming Soon</div>;
        }

        return (
            <>
                {activeTopTab === 'Futures' && (
                    <div className="flex space-x-2 p-3 overflow-x-auto scrollbar-hide">
                        {CATEGORIES.map(cat => (
                            <button
                                key={cat}
                                onClick={() => setActiveCategory(cat)}
                                className={`px-3 py-1 text-xs font-semibold rounded-full flex-shrink-0 ${activeCategory === cat ? 'bg-orange-500 text-white' : 'bg-gray-700 text-gray-300'}`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                )}
                
                <div className="flex-grow overflow-y-auto">
                    {displayedCoins.length > 0 ? displayedCoins.map(pair => {
                        const changePercent = pair.price > 0 && (pair.price - pair.change) !== 0 ? (pair.change / (pair.price - pair.change) * 100) : 0;
                        const isWatched = watchlist.includes(pair.apiSymbol);
                        return (
                            <div
                                key={pair.symbol}
                                className="grid grid-cols-3 items-center cursor-pointer p-3 border-b border-gray-800/50"
                                onClick={() => onSelectCoin(pair)}
                                role="button"
                                tabIndex={0}
                                aria-label={`Trade ${pair.name}`}
                            >
                                <div className="col-span-1 flex items-center space-x-2">
                                    <button onClick={(e) => handleStarClick(e, pair.apiSymbol)}>
                                        <StarIcon className={`w-5 h-5 ${isWatched ? 'text-yellow-400' : 'text-gray-600'}`} filled={isWatched} />
                                    </button>
                                    <div>
                                        <p className="font-semibold text-sm flex items-center">{pair.symbol.replace('/USDT', '')} <span className="ml-1.5 text-xs bg-gray-700 px-1.5 py-0.5 rounded text-orange-400 font-bold">200x</span></p>
                                    </div>
                                </div>
                                <div className="col-span-1 text-left">
                                    <p className="font-bold font-mono text-sm">{pair.price.toFixed(pair.price > 1 ? 2 : 5)}</p>
                                    <p className="text-xs text-gray-400">Vol: {formatVolume(pair.volume24hQuote)}</p>
                                </div>
                                <div className="col-span-1 flex justify-end">
                                    <span className={`w-20 text-center py-2 rounded-md font-semibold text-white text-xs ${changePercent >= 0 ? 'bg-green-600/80' : 'bg-red-600/80'}`}>
                                        {changePercent >= 0 ? '+' : ''}{changePercent.toFixed(2)}%
                                    </span>
                                </div>
                            </div>
                        )
                    }) : (
                        <div className="text-center p-10 text-gray-500">
                           {activeTopTab === 'Watchlist' ? 'Your watchlist is empty.' : 'No coins in this category.'}
                        </div>
                    )}
                </div>
            </>
        )
    }

    return (
        <div className="h-full flex flex-col">
            {/* Top Navigation */}
            <div className="flex border-b border-gray-700">
                {topTabs.map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTopTab(tab)}
                        className={`px-4 py-2 text-sm font-semibold relative transition-colors ${activeTopTab === tab ? 'text-white' : 'text-gray-500 hover:text-gray-300'}`}
                    >
                        {tab}
                        {activeTopTab === tab && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-orange-500"></div>}
                    </button>
                ))}
            </div>
            
            {renderContent()}
        </div>
    );
};

export default MarketsView;