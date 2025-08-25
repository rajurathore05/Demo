
import React, { useState, useEffect } from 'react';
import { CryptoPair, OrderBookData, Position, OrderType } from '../types';
import OrderBook from './OrderBook';
import LeverageSelector from './LeverageSelector';

interface TradeViewProps {
    onOpenPosition: (trade: { symbol: string, type: 'long' | 'short', amount: number, price: number, leverage: number }) => Position | null;
    onPlaceOrder: (order: { symbol: string; type: 'long' | 'short'; amount: number; price: number; }) => void;
    balance: number;
    selectedPair: CryptoPair;
    orderBook: OrderBookData;
    showNotification: (message: string, type: 'success' | 'error') => void;
}

const TradeView: React.FC<TradeViewProps> = ({ onOpenPosition, onPlaceOrder, balance, selectedPair, orderBook, showNotification }) => {
    const [orderType, setOrderType] = useState<OrderType>('Market');
    const [leverage, setLeverage] = useState<number>(200);
    const [amount, setAmount] = useState(''); // in base currency e.g. BTC
    const [limitPrice, setLimitPrice] = useState('');

    useEffect(() => {
        // When switching to limit, pre-fill with current price if empty
        if (orderType === 'Limit' && limitPrice === '') {
            setLimitPrice(selectedPair.price.toFixed(2));
        }
    }, [orderType, selectedPair.price, limitPrice]);
    
     const handlePriceClick = (price: number) => {
        setOrderType('Limit');
        setLimitPrice(price.toString());
    };

    const handleAmountPercentage = (percentage: number) => {
        const totalCapital = balance;
        const capitalToUse = totalCapital * (percentage / 100);
        const positionValue = capitalToUse * leverage;
        const price = parseFloat(limitPrice) || selectedPair.price;
        if (price > 0) {
            const calculatedAmount = positionValue / price;
            setAmount(calculatedAmount.toFixed(5));
        }
    };

    const handleTrade = (side: 'long' | 'short') => {
        const tradeAmount = parseFloat(amount);
        if (isNaN(tradeAmount) || tradeAmount <= 0) {
            showNotification('Please enter a valid amount.', 'error');
            return;
        }

        if (orderType === 'Market') {
            onOpenPosition({
                symbol: selectedPair.symbol,
                type: side,
                amount: tradeAmount,
                price: selectedPair.price,
                leverage,
            });
        } else { // Limit Order
            const tradePrice = parseFloat(limitPrice);
            if (isNaN(tradePrice) || tradePrice <= 0) {
                showNotification('Please enter a valid limit price.', 'error');
                return;
            }
            onPlaceOrder({
                symbol: selectedPair.symbol,
                type: side,
                amount: tradeAmount,
                price: tradePrice,
            });
        }
        // Reset amount after trade
        setAmount('');
    };
    
    const priceToUse = orderType === 'Limit' && limitPrice ? parseFloat(limitPrice) : selectedPair.price;
    const amountNum = parseFloat(amount) || 0;
    const fundsRequired = leverage > 0 ? (amountNum * priceToUse) / leverage : 0;
    const priceChangeColor = selectedPair.change >= 0 ? 'text-green-400' : 'text-red-400';

    return (
        <div className="h-[calc(100vh-128px)] flex flex-col bg-[#111827] text-gray-200">
            {/* Order Book Section */}
            <div className="flex-grow flex p-2 gap-2 overflow-hidden">
                <div className="w-1/2 flex flex-col">
                    <OrderBook side="asks" bids={orderBook.bids} asks={orderBook.asks} selectedPair={selectedPair} onPriceClick={handlePriceClick} />
                </div>
                <div className="w-1/2 flex flex-col">
                    <OrderBook side="bids" bids={orderBook.bids} asks={orderBook.asks} selectedPair={selectedPair} onPriceClick={handlePriceClick} />
                </div>
            </div>

            {/* Current Price */}
            <div className="py-2 text-center border-y border-gray-800">
                <span className={`text-2xl font-mono transition-colors duration-300 ${priceChangeColor}`}>{selectedPair.price.toFixed(2)} USDT</span>
            </div>

            {/* Trading Form */}
            <div className="p-3 bg-[#171b26] space-y-3 text-sm">
                <LeverageSelector leverage={leverage} onLeverageChange={setLeverage} />
                
                <div className="flex items-center bg-gray-800 rounded-md p-0.5 w-max">
                    <button onClick={() => setOrderType('Market')} className={`px-3 py-1 text-xs font-semibold rounded ${orderType === 'Market' ? 'bg-gray-700 text-white' : 'text-gray-400'}`}>Market</button>
                    <button onClick={() => setOrderType('Limit')} className={`px-3 py-1 text-xs font-semibold rounded ${orderType === 'Limit' ? 'bg-gray-700 text-white' : 'text-gray-400'}`}>Limit</button>
                </div>

                {orderType === 'Limit' && (
                    <div className="relative">
                        <input
                            type="number"
                            value={limitPrice}
                            onChange={(e) => setLimitPrice(e.target.value)}
                            placeholder="Price"
                            className="w-full bg-gray-800 rounded-md p-2 pl-3 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs">USDT</span>
                    </div>
                )}
                
                <div>
                    <div className="relative">
                        <input
                            type="number"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder="Quantity"
                            className="w-full bg-gray-800 rounded-md p-2 pl-3 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs">{selectedPair.symbol.split('/')[0]}</span>
                    </div>
                    <div className="grid grid-cols-4 gap-2 mt-2 text-xs">
                        {[10, 25, 50, 100].map(p => (
                            <button key={p} onClick={() => handleAmountPercentage(p)} className="bg-gray-800 hover:bg-gray-700 rounded py-1 transition-colors">{p}%</button>
                        ))}
                    </div>
                </div>
                
                <div className="space-y-1 text-xs text-gray-400">
                    <div className="flex justify-between">
                        <span>Funds Required</span>
                        <span className="font-mono">~${fundsRequired.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Available Margin</span>
                        <span className="font-mono">${balance.toFixed(2)}</span>
                    </div>
                </div>
            </div>
            
            <div className="grid grid-cols-2 gap-3 p-3 mt-auto bg-[#171b26] border-t border-gray-800">
                <button onClick={() => handleTrade('long')} className="w-full py-3 rounded-md font-semibold text-white bg-green-600 hover:bg-green-700 transition-colors shadow-md">Confirm Buy</button>
                <button onClick={() => handleTrade('short')} className="w-full py-3 rounded-md font-semibold text-white bg-red-600 hover:bg-red-700 transition-colors shadow-md">Confirm Sell</button>
            </div>
        </div>
    );
};

export default TradeView;
