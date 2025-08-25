
import React, { useState } from 'react';

interface AddFundsModalProps {
    onClose: () => void;
    onConfirm: (amount: number) => void;
}

const AddFundsModal: React.FC<AddFundsModalProps> = ({ onClose, onConfirm }) => {
    const [amount, setAmount] = useState('');

    const handleConfirmClick = () => {
        const numAmount = parseFloat(amount);
        if (!isNaN(numAmount) && numAmount > 0) {
            onConfirm(numAmount);
        } else {
            onClose();
        }
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleConfirmClick();
    };

    const handleQuickAdd = (addValue: number) => {
        setAmount(prev => (parseFloat(prev || '0') + addValue).toString());
    };

    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 animate-fade-in">
            <div className="bg-gray-800 rounded-lg shadow-xl w-full max-w-sm text-white p-6 relative">
                 <button onClick={onClose} className="absolute top-3 right-3 text-gray-400 hover:text-white text-2xl">&times;</button>
                <form onSubmit={handleSubmit}>
                    <h2 className="text-lg font-bold mb-4">Add Virtual Funds</h2>
                    
                    <div className="mb-4">
                        <label htmlFor="fund-amount" className="block text-xs text-gray-400 mb-1">Amount (USDT)</label>
                        <input
                            id="fund-amount"
                            type="number"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder="e.g., 5000"
                            className="w-full bg-gray-900 border border-gray-700 rounded-md p-2 text-white focus:outline-none focus:ring-1 focus:ring-blue-500 text-lg"
                            autoFocus
                            step="any"
                            min="0"
                        />
                    </div>

                     <div className="flex justify-center space-x-2 mb-6">
                        <button type="button" onClick={() => handleQuickAdd(100)} className="bg-gray-700 hover:bg-gray-600 text-xs px-3 py-1.5 rounded-full transition-colors">+100</button>
                        <button type="button" onClick={() => handleQuickAdd(500)} className="bg-gray-700 hover:bg-gray-600 text-xs px-3 py-1.5 rounded-full transition-colors">+500</button>
                        <button type="button" onClick={() => handleQuickAdd(1000)} className="bg-gray-700 hover:bg-gray-600 text-xs px-3 py-1.5 rounded-full transition-colors">+1000</button>
                    </div>

                    <div className="flex justify-end space-x-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 rounded-md font-semibold text-gray-300 bg-gray-700 hover:bg-gray-600 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 rounded-md font-bold text-white bg-blue-600 hover:bg-blue-700 transition-colors"
                        >
                            Add to Balance
                        </button>
                    </div>
                </form>
            </div>
             <style>{`
                @keyframes fade-in {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                .animate-fade-in {
                    animation: fade-in 0.2s ease-out forwards;
                }
            `}</style>
        </div>
    );
};

export default AddFundsModal;