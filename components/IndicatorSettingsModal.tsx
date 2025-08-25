import React, { useState } from 'react';
import { IndicatorConfig } from '../types';

interface IndicatorSettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
    activeIndicators: IndicatorConfig[];
    setActiveIndicators: React.Dispatch<React.SetStateAction<IndicatorConfig[]>>;
}

const INDICATOR_COLORS = ['#38BDF8', '#F471B5', '#818CF8', '#FBBF24'];

const IndicatorSettingsModal: React.FC<IndicatorSettingsModalProps> = ({ isOpen, onClose, activeIndicators, setActiveIndicators }) => {
    const [indicatorType, setIndicatorType] = useState<'EMA'>('EMA');
    const [period, setPeriod] = useState<string>('20');

    if (!isOpen) return null;

    const handleAddIndicator = () => {
        const periodNum = parseInt(period);
        if (isNaN(periodNum) || periodNum <= 1) {
            alert('Period must be a number greater than 1.');
            return;
        }

        const newIndicator: IndicatorConfig = {
            id: `${indicatorType.toLowerCase()}-${periodNum}-${Date.now()}`,
            name: indicatorType,
            period: periodNum,
            color: INDICATOR_COLORS[activeIndicators.length % INDICATOR_COLORS.length]
        };
        
        setActiveIndicators(prev => [...prev, newIndicator]);
        setPeriod('20');
    };

    const handleRemoveIndicator = (id: string) => {
        setActiveIndicators(prev => prev.filter(ind => ind.id !== id));
    };

    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 rounded-lg shadow-xl w-full max-w-sm text-white p-6 relative">
                <button onClick={onClose} className="absolute top-3 right-3 text-gray-400 hover:text-white text-2xl">&times;</button>
                <h2 className="text-lg font-bold mb-4 border-b border-gray-700 pb-2">Indicator Settings</h2>

                {/* Active Indicators */}
                <div className="mb-4">
                    <h3 className="text-sm font-semibold text-gray-400 mb-2">Active Indicators</h3>
                    {activeIndicators.length === 0 ? (
                        <p className="text-xs text-gray-500">No active indicators.</p>
                    ) : (
                        <ul className="space-y-2">
                            {activeIndicators.map(ind => (
                                <li key={ind.id} className="flex justify-between items-center bg-gray-700/50 p-2 rounded-md">
                                    <div className="flex items-center">
                                        <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: ind.color }}></div>
                                        <span className="font-semibold">{ind.name} ({ind.period})</span>
                                    </div>
                                    <button onClick={() => handleRemoveIndicator(ind.id)} className="text-red-500 hover:text-red-400 text-xs font-bold">REMOVE</button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {/* Add New Indicator */}
                <div className="border-t border-gray-700 pt-4">
                     <h3 className="text-sm font-semibold text-gray-400 mb-2">Add New</h3>
                     <div className="grid grid-cols-3 gap-2 items-end">
                        <div className="col-span-1">
                             <label className="block text-xs text-gray-400 mb-1">Type</label>
                             <select value={indicatorType} onChange={e => setIndicatorType(e.target.value as 'EMA')} className="w-full bg-gray-900 border border-gray-700 rounded-md p-2 text-white focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm">
                                 <option value="EMA">EMA</option>
                             </select>
                        </div>
                        <div className="col-span-1">
                             <label className="block text-xs text-gray-400 mb-1">Period</label>
                             <input
                                type="number"
                                value={period}
                                onChange={(e) => setPeriod(e.target.value)}
                                placeholder="e.g., 20"
                                className="w-full bg-gray-900 border border-gray-700 rounded-md p-2 text-white focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm"
                            />
                        </div>
                        <div className="col-span-1">
                             <button onClick={handleAddIndicator} className="w-full py-2 rounded-md font-bold text-white bg-blue-600 hover:bg-blue-700 transition-colors text-sm">
                                Add
                            </button>
                        </div>
                     </div>
                </div>

            </div>
        </div>
    );
};

export default IndicatorSettingsModal;
