
import React, { useState } from 'react';
import { Position, CryptoPair, Trade, OpenOrder } from '../types';
import { ShareIcon } from './icons/BottomNavIcons';
import AddMarginModal from './AddMarginModal';

interface PortfolioViewProps {
    openPositions: Position[];
    openOrders: OpenOrder[];
    tradeHistory: Trade[];
    cryptoData: CryptoPair[];
    onClosePosition: (positionId: number, closePrice: number) => void;
    onCancelOrder: (orderId: number) => void;
    onAddToPosition: (positionId: number, amountToAdd: number) => boolean;
    totalUPNL: number;
    balance: number;
}

const PortfolioView: React.FC<PortfolioViewProps> = (props) => {
    const { totalUPNL, openPositions, onClosePosition, cryptoData } = props;
    const [activeTab, setActiveTab] = useState<'balances' | 'positions' | 'orders' | 'history'>('balances');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [selectedPosition, setSelectedPosition] = useState<Position | null>(null);

    const cryptoPriceMap = new Map(cryptoData.map(c => [c.symbol, c.price]));

    const handleCloseAll = () => {
        openPositions.forEach(pos => {
            const currentPrice = cryptoPriceMap.get(pos.symbol);
            if (currentPrice) {
                onClosePosition(pos.id, currentPrice);
            }
        });
    };
    
    const handleOpenAddModal = (position: Position) => {
        setSelectedPosition(position);
        setIsAddModalOpen(true);
    };

    const handleCloseAddModal = () => {
        setSelectedPosition(null);
        setIsAddModalOpen(false);
    }


    return (
        <div className="h-full flex flex-col text-white p-2">
            <div className="flex border-b border-gray-700">
                {['Balances', 'Positions', 'Orders', 'History'].map(tab => {
                    const tabKey = tab.toLowerCase() as typeof activeTab;
                    const isActive = activeTab === tabKey;
                    const count = tabKey === 'positions' ? props.openPositions.length : tabKey === 'orders' ? props.openOrders.length : 0;
                     return (
                         <button
                            key={tab}
                            onClick={() => setActiveTab(tabKey)}
                            className={`px-4 py-2 text-sm font-semibold relative ${isActive ? 'text-white' : 'text-gray-500'}`}
                        >
                            {tab} {count > 0 && `(${count})`}
                            {isActive && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-white"></div>}
                        </button>
                    )
                })}
            </div>
            
            {activeTab === 'positions' && (
                 <div className="flex justify-between items-center p-2 my-2 bg-gray-800/50 rounded-md">
                    <div className="text-sm">
                        Total UPNL <span className={totalUPNL >= 0 ? 'text-green-400' : 'text-red-400'}>{totalUPNL.toFixed(2)} USD</span>
                    </div>
                    <div className="flex items-center space-x-4">
                        <button onClick={handleCloseAll} className="text-xs border border-gray-600 px-3 py-1 rounded-md">Close All</button>
                    </div>
                </div>
            )}

            <div className="flex-grow overflow-y-auto">
               {activeTab === 'positions' && <PositionsContent {...props} onOpenAddModal={handleOpenAddModal} />}
               {activeTab === 'orders' && <OrdersContent {...props} />}
               {activeTab === 'history' && <HistoryContent {...props} />}
               {activeTab === 'balances' && <BalancesContent {...props} />}
            </div>
             {isAddModalOpen && selectedPosition && (
                <AddMarginModal 
                    position={selectedPosition}
                    onClose={handleCloseAddModal}
                    onAddMargin={props.onAddToPosition}
                    currentPrice={cryptoPriceMap.get(selectedPosition.symbol) || 0}
                />
            )}
        </div>
    );
};

interface PositionsContentProps extends Omit<PortfolioViewProps, 'totalUPNL' | 'onAddToPosition' | 'onCancelOrder'> {
    onOpenAddModal: (position: Position) => void;
}

const BalancesContent: React.FC<PortfolioViewProps> = ({ balance, totalUPNL, openPositions, tradeHistory }) => {
    const totalMargin = openPositions.reduce((acc, pos) => acc + pos.margin, 0);
    const accountValue = balance + totalMargin + totalUPNL;
    
    const totalTrades = tradeHistory.length;
    const winningTrades = tradeHistory.filter(trade => trade.pnl > 0).length;
    const winningRate = totalTrades > 0 ? (winningTrades / totalTrades) * 100 : 0;
    
    return (
        <div className="p-4 space-y-4">
            <div className="bg-gray-800 p-4 rounded-lg">
                <h3 className="text-gray-400 text-sm">Total Account Value</h3>
                <p className="text-2xl font-bold font-mono">${accountValue.toFixed(2)}</p>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="bg-gray-800 p-3 rounded-lg">
                    <p className="text-gray-400">Available Balance</p>
                    <p className="font-mono">${balance.toFixed(2)}</p>
                </div>
                 <div className="bg-gray-800 p-3 rounded-lg">
                    <p className="text-gray-400">Total Margin</p>
                    <p className="font-mono">${totalMargin.toFixed(2)}</p>
                </div>
                 <div className="bg-gray-800 p-3 rounded-lg">
                    <p className="text-gray-400">Unrealized PNL</p>
                    <p className={`font-mono ${totalUPNL >= 0 ? 'text-green-400' : 'text-red-400'}`}>${totalUPNL.toFixed(2)}</p>
                </div>
                <div className="bg-gray-800 p-3 rounded-lg">
                    <p className="text-gray-400">Trading Performance</p>
                    <div className="mt-2 space-y-1">
                        <div className="flex justify-between">
                            <span>Total Trades Taken</span>
                            <span className="font-mono">{totalTrades}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Winning Rate</span>
                            <span className={`font-mono ${winningRate >= 50 ? 'text-green-400' : 'text-red-400'}`}>
                                {winningRate.toFixed(1)}%
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}


const PositionsContent: React.FC<PositionsContentProps> = ({ openPositions, cryptoData, onClosePosition, onOpenAddModal }) => {
    const cryptoPriceMap = new Map(cryptoData.map(c => [c.symbol, c.price]));
    
    if (openPositions.length === 0) {
        return <div className="text-center p-8 text-gray-500">No open positions.</div>;
    }

    return (
        <div className="space-y-3 p-1">
            {openPositions.map(pos => {
                const currentPrice = cryptoPriceMap.get(pos.symbol) || pos.entryPrice;
                const pnl = pos.type === 'long'
                    ? (currentPrice - pos.entryPrice) * pos.amount
                    : (pos.entryPrice - currentPrice) * pos.amount;
                const notional = pos.amount * currentPrice;
                const pnlPercent = pos.margin > 0 ? (pnl / pos.margin) * 100 : 0;
                
                return (
                    <div key={pos.id} className="bg-gray-800 rounded-lg p-3">
                        <div className="flex justify-between items-center mb-2">
                             <div className="flex items-center space-x-2">
                                <span className={`font-bold ${pos.type === 'long' ? 'text-green-500' : 'text-red-500'}`}>{pos.symbol.replace('/USDT', '')}</span>
                                <span className="text-xs bg-gray-700 px-1.5 py-0.5 rounded">{pos.leverage}x</span>
                                <span className={`text-xs font-semibold ${pnlPercent >= 0 ? 'text-green-500' : 'text-red-500'}`}>{pnlPercent.toFixed(2)}%</span>
                            </div>
                            <ShareIcon />
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-xs">
                             <div>
                                <p className="text-gray-400">Notional</p>
                                <p className="font-mono">{notional.toFixed(2)} USD</p>
                            </div>
                            <div>
                                <p className="text-gray-400">Size</p>
                                <p className="font-mono">{pos.type === 'short' ? '-' : ''}{pos.amount} {pos.symbol.split('/')[0]}</p>
                            </div>
                            <div>
                                <p className="text-gray-400">UPL@Mark</p>
                                <p className={`font-mono ${pnl >= 0 ? 'text-green-500' : 'text-red-500'}`}>{pnl.toFixed(2)} USD</p>
                            </div>
                        </div>
                         <div className="grid grid-cols-2 gap-2 mt-3">
                            <button onClick={() => onOpenAddModal(pos)} className="bg-gray-700/70 hover:bg-gray-700 w-full py-1.5 rounded text-sm">Add</button>
                            <button onClick={() => onClosePosition(pos.id, currentPrice)} className="bg-gray-700/70 hover:bg-gray-700 w-full py-1.5 rounded text-sm">Close</button>
                        </div>
                    </div>
                );
            })}
        </div>
    )
}

const OrdersContent: React.FC<PortfolioViewProps> = ({ openOrders, onCancelOrder }) => {
     if (openOrders.length === 0) {
        return <div className="text-center p-8 text-gray-500">No open orders.</div>;
    }
    return (
         <div className="overflow-auto">
            <table className="w-full text-left text-xs">
                <thead className="text-gray-400">
                    <tr>
                        <th className="p-2 font-normal">Symbol</th>
                        <th className="p-2 font-normal">Type</th>
                        <th className="p-2 font-normal text-right">Amount</th>
                        <th className="p-2 font-normal text-right">Price</th>
                        <th className="p-2 font-normal text-center">Action</th>
                    </tr>
                </thead>
                <tbody>
                    {openOrders.map((order) => (
                        <tr key={order.id} className="border-b border-gray-700/50">
                            <td className="p-2 font-semibold">{order.symbol}</td>
                            <td className={`p-2 font-semibold ${order.type === 'long' ? 'text-green-500' : 'text-red-500'}`}>{order.type.toUpperCase()}</td>
                            <td className="p-2 text-right font-mono">{order.amount.toFixed(4)}</td>
                            <td className="p-2 text-right font-mono">${order.price.toFixed(2)}</td>
                            <td className="p-2 text-center">
                                <button onClick={() => onCancelOrder(order.id)} className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold py-1 px-2 rounded">
                                    Cancel
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

const HistoryContent: React.FC<PortfolioViewProps> = ({ tradeHistory }) => {
    if (tradeHistory.length === 0) {
        return <div className="text-center p-8 text-gray-500">No trade history.</div>;
    }
    return (
         <div className="overflow-auto">
            <table className="w-full text-left text-xs">
                <thead className="text-gray-400">
                    <tr>
                        <th className="p-2 font-normal">Date</th>
                        <th className="p-2 font-normal">Pair</th>
                        <th className="p-2 font-normal text-right">P&L</th>
                    </tr>
                </thead>
                <tbody>
                    {tradeHistory.map((trade) => (
                        <tr key={trade.id} className="border-b border-gray-700/50">
                            <td className="p-2 text-gray-400">{new Date(trade.timestamp).toLocaleTimeString()}</td>
                            <td className="p-2 font-semibold">{trade.symbol}</td>
                            <td className={`p-2 text-right font-mono ${trade.pnl >= 0 ? 'text-green-500' : 'text-red-500'}`}>${trade.pnl.toFixed(2)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default PortfolioView;
