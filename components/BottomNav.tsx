
import React from 'react';
import { View } from '../types';
import { HomeIcon, MarketsIcon, TradeIcon, ChartsIcon, PortfolioIcon } from './icons/BottomNavIcons';

interface BottomNavProps {
    activeView: View;
    setActiveView: (view: View) => void;
}

const navItems = [
    { view: View.Home, label: 'Home', icon: HomeIcon },
    { view: View.Markets, label: 'Markets', icon: MarketsIcon },
    { view: View.Trade, label: 'Trade', icon: TradeIcon },
    { view: View.Charts, label: 'Charts', icon: ChartsIcon },
    { view: View.Portfolio, label: 'Portfolio', icon: PortfolioIcon },
];

const BottomNav: React.FC<BottomNavProps> = ({ activeView, setActiveView }) => {
    return (
        <footer className="fixed bottom-0 left-0 right-0 bg-[#171b26] border-t border-gray-800 z-40">
            <nav className="flex justify-around items-center h-16">
                {navItems.map((item) => {
                    const isActive = activeView === item.view;
                    return (
                        <button
                            key={item.view}
                            onClick={() => setActiveView(item.view)}
                            className="flex flex-col items-center justify-center space-y-1 w-full h-full transition-colors text-gray-400 hover:text-white"
                        >
                            <item.icon className={`h-6 w-6 ${isActive ? 'text-orange-400' : 'text-gray-400'}`} />
                            <span className={`text-xs font-medium ${isActive ? 'text-orange-400' : 'text-gray-400'}`}>{item.label}</span>
                        </button>
                    );
                })}
            </nav>
        </footer>
    );
};

export default BottomNav;