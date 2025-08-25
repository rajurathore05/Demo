
import React, { useRef, useEffect } from 'react';

interface LeverageSelectorProps {
    leverage: number;
    onLeverageChange: (value: number) => void;
}

const leverageOptions = [1, 2, 5, 10, 25, 50, 75, 100, 125, 150, 175, 200];

const LeverageSelector: React.FC<LeverageSelectorProps> = ({ leverage, onLeverageChange }) => {
    const scrollRef = useRef<HTMLDivElement>(null);

    // Scroll the selected leverage into view when leverage changes
    useEffect(() => {
        const selectedElement = scrollRef.current?.querySelector(`[data-leverage='${leverage}']`);
        if (selectedElement) {
            selectedElement.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        }
    }, [leverage]);

    return (
        <div className="bg-gray-800/50 p-2 rounded-lg shadow-md">
            <div className="flex justify-between items-center mb-2 px-1">
                <span className="text-xs text-gray-400 font-semibold">LEVERAGE</span>
                <span className="text-sm font-bold text-white">{leverage}x</span>
            </div>
            <div ref={scrollRef} className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-hide">
                {leverageOptions.map(opt => (
                    <button
                        key={opt}
                        data-leverage={opt}
                        onClick={() => onLeverageChange(opt)}
                        className={`flex-shrink-0 px-4 py-1.5 rounded-md text-sm font-semibold transition-colors duration-150 ${
                            leverage === opt
                                ? 'bg-blue-600 text-white shadow-sm'
                                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        }`}
                    >
                        {opt}x
                    </button>
                ))}
            </div>
        </div>
    );
};

export default LeverageSelector;