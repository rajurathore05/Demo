import React from 'react';
import { RecentTrade } from '../types';

interface RecentTradesProps {
    trades: RecentTrade[];
}

const RecentTrades: React.FC<RecentTradesProps> = ({ trades }) => {
    return (
        <div className="h-1/3 flex flex-col pt-2 mt-2 border-t border-gray-700 overflow-hidden">
            <h3 className="text-sm font-bold mb-1 text-gray-200">Recent Trades</h3>
            <div className="overflow-y-auto">
                <table className="w-full text-left">
                    <thead className="text-gray-500 text-xs">
                        <tr>
                            <th className="font-normal p-0.5">Price</th>
                            <th className="font-normal p-0.5 text-right">Amount</th>
                            <th className="font-normal p-0.5 text-right">Time</th>
                        </tr>
                    </thead>
                    <tbody>
                        {trades.map((trade, index) => {
                             const colorClass = trade.isMaker ? 'text-red-500' : 'text-green-500';
                             const time = new Date(trade.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
                            return(
                                <tr key={index}>
                                    <td className={`p-0.5 text-xs font-mono ${colorClass}`}>{trade.price.toFixed(2)}</td>
                                    <td className="p-0.5 text-xs text-right font-mono">{trade.quantity.toFixed(4)}</td>
                                    <td className="p-0.5 text-xs text-right font-mono text-gray-500">{time}</td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default RecentTrades;