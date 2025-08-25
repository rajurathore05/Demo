
import React, { useState } from 'react';
import { CryptoPair } from '../types';

interface PairSelectorModalProps {
    isOpen: boolean;
    onClose: () => void;
    cryptoData: CryptoPair[];
    onSelectPair: (pair: CryptoPair) => void;
}

const PairSelectorModal: React.FC<PairSelectorModalProps> = ({ isOpen, onClose, cryptoData, onSelectPair }) => {
    const [searchTerm, setSearchTerm] = useState('');

    if (!isOpen) return null;

    const filteredPairs = cryptoData.filter(pair =>
        pair.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pair.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleSelect = (pair: CryptoPair) => {
        onSelectPair(pair);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 rounded-lg shadow-xl w-full max-w-sm h-[70vh] flex flex-col">
                <header className="flex justify-between items-center p-4 border-b border-gray-700">
                    <h2 className="text-lg font-bold">Select Market</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl">&times;</button>
                </header>
                <div className="p-2">
                    <input
                        type="text"
                        placeholder="Search pair..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-gray-900 border border-gray-700 rounded-md p-2 text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                </div>
                <ul className="flex-1 overflow-y-auto">
                    {filteredPairs.map(pair => (
                        <li key={pair.symbol} onClick={() => handleSelect(pair)} className="px-4 py-3 hover:bg-gray-700 cursor-pointer flex justify-between items-center">
                            <div>
                                <span className="font-bold">{pair.symbol.replace('/USDT', '')}</span>
                                <span className="text-xs text-gray-400 ml-2">{pair.name}</span>
                            </div>
                            <div className="text-right">
                                <span className={`font-mono ${pair.change >= 0 ? 'text-green-500' : 'text-red-500'}`}>{pair.price.toFixed(pair.price > 1 ? 2 : 5)}</span>
                                <p className={`text-xs ${pair.change >= 0 ? 'text-green-500' : 'text-red-500'}`}>{(pair.change / pair.price * 100).toFixed(2)}%</p>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
};

export default PairSelectorModal;
