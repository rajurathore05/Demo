
import React from 'react';
import { LeaderboardUser } from '../types';

interface LeaderboardViewProps {
    users: LeaderboardUser[];
}

const LeaderboardView: React.FC<LeaderboardViewProps> = ({ users }) => {
    return (
        <div className="bg-gray-800 p-4 rounded-lg max-w-2xl mx-auto">
            <h2 className="text-xl font-bold mb-4 text-center">Global Leaderboard</h2>
            <div className="space-y-3">
                {users.map((user, index) => (
                    <div key={user.rank} className={`p-3 rounded-lg flex items-center justify-between ${index < 3 ? 'bg-gray-700' : 'bg-gray-800/50'}`}>
                        <div className="flex items-center">
                            <span className="text-lg font-bold w-8 text-center">{user.rank}</span>
                            <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full ml-4 mr-3" />
                            <span className="font-semibold">{user.name}</span>
                        </div>
                        <div className="text-right">
                            <p className="font-mono text-green-400">+${user.pnl.toFixed(2)}</p>
                            <p className="text-xs text-gray-400">Total P/L</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default LeaderboardView;
