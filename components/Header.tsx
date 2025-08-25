
import React, { useState } from 'react';
import { View, CryptoPair, Position } from '../types';
import { LogoutIcon, RefreshIconSimple, SettingsIcon } from './icons/BottomNavIcons';
import PairSelectorModal from './PairSelectorModal';

interface HeaderProps {
    activeView: View;
    selectedPair: CryptoPair;
    openPositions: Position[];
    onLogout: () => void;
    cryptoData: CryptoPair[];
    onSelectPair: (pair: CryptoPair) => void;
}

const HomeHeader: React.FC<{onLogout: () => void}> = ({ onLogout }) => (
    <div className="flex justify-between items-center p-4 bg-[#171b26]">
        <div>
             <h1 className="text-2xl font-bold text-white">DeltaX</h1>
        </div>
    </div>
);

const TradeHeader: React.FC<{ selectedPair: CryptoPair, onOpenSelector: () => void }> = ({ selectedPair, onOpenSelector }) => {
    const priceChangeColor = selectedPair.change >= 0 ? 'text-green-400' : 'text-red-400';
    const changePercent = selectedPair.price > 0 ? (selectedPair.change / (selectedPair.price - selectedPair.change) * 100) : 0;

    return (
        <div className="bg-[#171b26] p-3 text-white border-b border-gray-800">
            <div className="flex justify-between items-center">
                <div className="flex items-center space-x-4">
                    <button onClick={onOpenSelector} className="flex items-center space-x-1">
                        <span className="text-xl font-bold">{selectedPair.symbol}</span>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                    </button>
                    <div>
                        <p className={`text-lg font-bold font-mono ${priceChangeColor}`}>{selectedPair.price.toFixed(2)}</p>
                        <p className={`text-sm font-mono ${priceChangeColor}`}>{changePercent >= 0 ? '+' : ''}{changePercent.toFixed(2)}%</p>
                    </div>
                </div>
                <div className="flex items-center space-x-4">
                    <button title="Refresh"><RefreshIconSimple className="h-5 w-5 text-gray-400" /></button>
                    <button title="Settings"><SettingsIcon className="h-5 w-5 text-gray-400" /></button>
                </div>
            </div>
        </div>
    );
};


const PortfolioHeader: React.FC<{openPositions: Position[]}> = ({ openPositions }) => (
    <div className="p-3 bg-gray-900">
         <div className="flex items-center space-x-2 text-lg font-semibold">
            <button className="text-white border-b-2 border-white pb-1">Main</button>
            <button className="text-gray-500">Isolated</button>
        </div>
    </div>
);


const DefaultHeader: React.FC<{ title: string, onLogout: () => void }> = ({ title, onLogout }) => (
     <div className="p-3 bg-gray-800 border-b border-gray-700/50 flex justify-between items-center">
         <div className="w-6"></div>
         <h1 className="text-lg font-bold text-white text-center">{title}</h1>
         <button onClick={onLogout} title="Logout" className="w-6">
            <LogoutIcon className="h-6 w-6 text-gray-400 hover:text-white" />
         </button>
    </div>
);


const Header: React.FC<HeaderProps> = ({ activeView, selectedPair, openPositions, onLogout, cryptoData, onSelectPair }) => {
    const [isPairSelectorOpen, setIsPairSelectorOpen] = useState(false);

    const renderHeaderContent = () => {
        switch(activeView) {
            case View.Home: return <HomeHeader onLogout={onLogout}/>;
            case View.Trade: return <TradeHeader selectedPair={selectedPair} onOpenSelector={() => setIsPairSelectorOpen(true)} />;
            case View.Portfolio: return <PortfolioHeader openPositions={openPositions} />;
            case View.Markets: return <DefaultHeader title="Markets" onLogout={onLogout} />;
            case View.Charts: return <DefaultHeader title="Charts" onLogout={onLogout} />;
            default: return <div className="p-4 bg-gray-800"><h1 className="text-xl font-bold">DeltaX</h1></div>;
        }
    };
    
    return (
        <header className="sticky top-0 z-40">
           {renderHeaderContent()}
           <PairSelectorModal
                isOpen={isPairSelectorOpen}
                onClose={() => setIsPairSelectorOpen(false)}
                cryptoData={cryptoData}
                onSelectPair={onSelectPair}
           />
        </header>
    );
};

export default Header;