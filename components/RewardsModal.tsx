
import React from 'react';

interface RewardsModalProps {
    onClose: () => void;
    onReward: (amount: number, message: string) => void;
}

export const RewardsModal: React.FC<RewardsModalProps> = ({ onClose, onReward }) => {
    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 rounded-lg shadow-xl w-full max-w-md text-center p-6 relative">
                <button onClick={onClose} className="absolute top-2 right-2 text-gray-400 hover:text-white text-2xl">&times;</button>
                <h2 className="text-2xl font-bold text-blue-400 mb-4">Claim Your Rewards!</h2>
                <p className="text-gray-300 mb-6">Get more demo coins to practice your trading skills.</p>
                <div className="space-y-4">
                    <div className="bg-gray-700 p-4 rounded-lg flex items-center justify-between">
                        <div>
                            <h3 className="font-semibold text-lg">Daily Login Bonus</h3>
                            <p className="text-sm text-gray-400">Claim 1,000 USDT every day.</p>
                        </div>
                        <button 
                            onClick={() => onReward(1000, 'Daily bonus of 1,000 USDT claimed!')}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                            Claim
                        </button>
                    </div>
                    <div className="bg-gray-700 p-4 rounded-lg flex items-center justify-between">
                        <div>
                            <h3 className="font-semibold text-lg">Refer a Friend</h3>
                            <p className="text-sm text-gray-400">You both get 10,000 USDT.</p>
                        </div>
                        <button 
                            onClick={() => onReward(10000, 'Friend referral bonus of 10,000 USDT claimed!')}
                            className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                            Refer
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
