import React, { useState } from 'react';
import { Position } from '../types';

interface AddMarginModalProps {
    position: Position;
    onClose: () => void;
    onAddMargin: (positionId: number, amountToAdd: number) => boolean;
    currentPrice: number;
}

const AddMarginModal: React.FC<AddMarginModalProps> = ({ position, onClose, onAddMargin, currentPrice }) => {
    const [amount, setAmount] = useState('');

    const handleConfirm = () => {
        const amountToAdd = parseFloat(amount);
        if (isNaN(amountToAdd) || amountToAdd <= 0) {
            return;
        }
        
        const success = onAddMargin(position.id, amountToAdd);
        if (success) {
            onClose();
        }
    };

    const amountNum = parseFloat(amount) || 0;
    const additionalMargin = (amountNum * currentPrice) / position.leverage;

    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 rounded-lg shadow-xl w-full max-w-sm text-white p-6 relative">
                <button onClick={onClose} className="absolute top-3 right-3 text-gray-400 hover:text-white text-2xl">&times;</button>
                <h2 className="text-lg font-bold mb-4">Add to Position</h2>
                
                <div className="mb-4">
                    <p className="text-sm">Add more {position.symbol.split('/')[0]} to your <span className={position.type === 'long' ? 'text-green-500' : 'text-red-500'}>{position.type}</span> position.</p>
                </div>
                
                <div className="mb-4">
                    <label className="block text-xs text-gray-400 mb-1">Quantity to Add ({position.symbol.split('/')[0]})</label>
                    <input
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="0.00"
                        className="w-full bg-gray-900 border border-gray-700 rounded-md p-2 text-white focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm"
                        autoFocus
                    />
                </div>

                <div className="text-xs text-gray-400 mb-4 space-y-1">
                    <div className="flex justify-between">
                        <span>Funds required</span>
                        <span>~${additionalMargin.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Current Price</span>
                        <span>${currentPrice.toFixed(2)}</span>
                    </div>
                </div>

                <button
                    onClick={handleConfirm}
                    className="w-full py-2.5 rounded-md font-bold text-white bg-blue-600 hover:bg-blue-700 transition-colors"
                >
                    Confirm
                </button>
            </div>
        </div>
    );
};

export default AddMarginModal;
