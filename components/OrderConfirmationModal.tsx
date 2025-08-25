
import React from 'react';
import { Position } from '../types';

interface OrderConfirmationModalProps {
    position: Position | null;
    onClose: () => void;
    percentageUsed: number | null;
}

const OrderConfirmationModal: React.FC<OrderConfirmationModalProps> = ({ position, onClose, percentageUsed }) => {
    if (!position) return null;

    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 animate-fade-in">
            <div className="bg-gray-800 rounded-lg shadow-xl w-full max-w-sm text-white p-6 relative">
                <div className="text-center">
                    <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
                        <svg className="h-6 w-6 text-green-600" stroke="currentColor" fill="none" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-medium text-white">Order Placed Successfully</h3>
                </div>

                <div className="mt-4 space-y-2 text-sm">
                    <div className="flex justify-between"><span className="text-gray-400">Symbol</span><span className="font-semibold">{position.symbol}</span></div>
                    <div className="flex justify-between"><span className="text-gray-400">Side</span><span className={`font-semibold ${position.type === 'long' ? 'text-green-400' : 'text-red-400'}`}>{position.type.toUpperCase()}</span></div>
                    <div className="flex justify-between"><span className="text-gray-400">Entry Price</span><span>${position.entryPrice.toFixed(position.entryPrice > 1 ? 2 : 5)}</span></div>
                    <div className="flex justify-between"><span className="text-gray-400">Leverage</span><span>{position.leverage}x</span></div>
                    {percentageUsed && <div className="flex justify-between"><span className="text-gray-400">Margin Used</span><span>{percentageUsed}% of Capital</span></div>}
                    <div className="flex justify-between"><span className="text-gray-400">Est. Liq. Price</span><span className="text-orange-400">${position.liquidationPrice.toFixed(position.liquidationPrice > 1 ? 2 : 5)}</span></div>
                </div>

                <div className="mt-6">
                    <button onClick={onClose} className="w-full py-2.5 rounded-md font-bold text-white bg-blue-600 hover:bg-blue-700 transition-colors">
                        OK
                    </button>
                </div>
            </div>
            <style>{`
                @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
                .animate-fade-in { animation: fade-in 0.2s ease-out forwards; }
            `}</style>
        </div>
    );
};

export default OrderConfirmationModal;
