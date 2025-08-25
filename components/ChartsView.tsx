import React, { useState, useRef, useEffect } from 'react';
import { ChartData, CryptoPair, IndicatorConfig } from '../types';
import Chart from './Chart';
import IndicatorSettingsModal from './IndicatorSettingsModal';

interface ChartsViewProps {
    chartData: ChartData[];
    selectedPair: CryptoPair;
    timeframe: string;
    setTimeframe: (tf: string) => void;
    cryptoData: CryptoPair[];
    setSelectedPair: (pair: CryptoPair) => void;
    isChartLoading: boolean;
    chartError: boolean;
    onRetry: () => void;
}

const TIMEFRAME_OPTIONS = ['1m', '5m', '15m', '1h', '4h', '1d'];

const ChartsView: React.FC<ChartsViewProps> = (props) => {
    const { chartData, selectedPair, timeframe, setTimeframe, cryptoData, setSelectedPair, isChartLoading, chartError, onRetry } = props;
    const [isPairSelectorOpen, setIsPairSelectorOpen] = useState(false);
    const [isIndicatorModalOpen, setIsIndicatorModalOpen] = useState(false);
    const [activeIndicators, setActiveIndicators] = useState<IndicatorConfig[]>([]);
    const [isLiteMode, setIsLiteMode] = useState(false);
    const pairSelectorRef = useRef<HTMLDivElement>(null);

    const handlePairSelect = (pair: CryptoPair) => {
        setSelectedPair(pair);
        setIsPairSelectorOpen(false);
    }

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (pairSelectorRef.current && !pairSelectorRef.current.contains(event.target as Node)) {
                setIsPairSelectorOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="h-[calc(100vh-120px)] flex flex-col bg-gray-900 text-sm">
            <div className="flex items-center p-2 border-b border-gray-800">
                <div className="relative" ref={pairSelectorRef}>
                    <button onClick={() => setIsPairSelectorOpen(!isPairSelectorOpen)} className="flex items-center space-x-2 font-bold text-lg">
                        <span>{selectedPair.symbol.replace('/USDT', '')}</span>
                        <svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 transition-transform ${isPairSelectorOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                    </button>
                    {isPairSelectorOpen && (
                        <div className="absolute top-full left-0 mt-2 w-72 bg-gray-800 border border-gray-700 rounded-md shadow-lg z-20">
                            <div className="p-2">
                                <input type="text" placeholder="Search" className="w-full bg-gray-900 text-white px-2 py-1 rounded-md" />
                            </div>
                            <ul className="max-h-60 overflow-y-auto">
                                {cryptoData.map(pair => (
                                    <li key={pair.symbol} onClick={() => handlePairSelect(pair)} className="px-4 py-2 hover:bg-gray-700 cursor-pointer flex justify-between items-center">
                                        <span>{pair.symbol}</span>
                                        <span className={pair.change >= 0 ? 'text-green-500' : 'text-red-500'}>{pair.price.toFixed(2)}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
                 <div className="ml-4 text-xs">
                    <span className={`font-mono ${selectedPair.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>{selectedPair.price.toFixed(selectedPair.price > 1 ? 2 : 5)}</span>
                </div>
            </div>
            
            <div className="flex-grow relative">
                 <Chart 
                    key={`${selectedPair.symbol}-${timeframe}`}
                    data={chartData} 
                    selectedPair={selectedPair} 
                    activeIndicators={activeIndicators} 
                    isLiteMode={isLiteMode} 
                    timeframe={timeframe} 
                    isChartLoading={isChartLoading} 
                 />
                 {(isChartLoading || chartError) && (
                    <div className="absolute inset-0 bg-gray-900 bg-opacity-75 flex flex-col items-center justify-center z-10">
                        {chartError ? (
                            <>
                                <p className="text-red-400 mb-4">Failed to load chart data.</p>
                                <button onClick={onRetry} className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md">
                                    Retry
                                </button>
                            </>
                        ) : (
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400"></div>
                        )}
                    </div>
                 )}
            </div>

            <div className="flex items-center space-x-2 p-1 bg-gray-900 border-t border-gray-800 overflow-x-auto">
                {TIMEFRAME_OPTIONS.map(tf => (
                    <button key={tf} onClick={() => setTimeframe(tf)}
                        className={`px-3 py-1 text-xs rounded ${timeframe === tf ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}>
                        {tf}
                    </button>
                ))}
                <span className="border-l border-gray-700 h-5" />
                 <button onClick={() => setIsIndicatorModalOpen(true)} className="px-2 py-1 text-xs bg-gray-800 text-gray-400 hover:bg-gray-700 rounded flex items-center">
                    <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18" /></svg>
                    Indicators
                </button>
                <div className="flex items-center space-x-2 pl-2">
                    <label htmlFor="lite-mode-toggle" className="text-xs text-gray-400">Lite Mode</label>
                    <button role="switch" aria-checked={isLiteMode} onClick={() => setIsLiteMode(!isLiteMode)} id="lite-mode-toggle" className={`relative inline-flex items-center h-5 w-9 rounded-full transition-colors ${isLiteMode ? 'bg-blue-600' : 'bg-gray-700'}`}>
                        <span className={`inline-block w-3.5 h-3.5 transform bg-white rounded-full transition-transform ${isLiteMode ? 'translate-x-4' : 'translate-x-1'}`} />
                    </button>
                </div>
            </div>
            {isIndicatorModalOpen && (
                <IndicatorSettingsModal 
                    isOpen={isIndicatorModalOpen}
                    onClose={() => setIsIndicatorModalOpen(false)}
                    activeIndicators={activeIndicators}
                    setActiveIndicators={setActiveIndicators}
                />
            )}
        </div>
    );
};

export default ChartsView;