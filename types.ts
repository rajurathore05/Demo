import type React from 'react';

export enum View {
    Home = 'Home',
    Markets = 'Markets',
    Trade = 'Trade',
    Charts = 'Charts',
    Portfolio = 'Portfolio',
    Leaderboard = 'Leaderboard',
    Education = 'Education'
}

export type OrderType = 'Market' | 'Limit';

export type CryptoCategory = 'ALL' | 'NEW' | 'LAYER 1' | 'SMART CONTRACT' | 'MEME' | 'AI' | 'DEFI' | 'GAMING' | 'INFRASTRUCTURE';


export interface CryptoPair {
    symbol: string;
    name: string;
    price: number;
    change: number;
    icon: React.ComponentType;
    apiSymbol: string;
    high24h: number;
    low24h: number;
    volume24h: number;
    volume24hQuote: number;
    openInterest: number;
    fundingRate: number;
    circulatingSupply: number;
    category?: CryptoCategory;
}

export interface Trade {
    id: number;
    symbol: string;
    type: 'long' | 'short';
    amount: number;
    entryPrice: number;
    exitPrice: number;
    leverage: number;
    pnl: number;
    timestamp: Date;
}

export interface Position {
    id: number;
    symbol: string;
    type: 'long' | 'short';
    amount: number;
    entryPrice: number;
    leverage: number;
    margin: number;
    liquidationPrice: number;
}

export interface OpenOrder {
    id: number;
    symbol: string;
    type: 'long' | 'short';
    amount: number;
    price: number;
}

export interface LeaderboardUser {
    rank: number;
    name: string;
    pnl: number;
    avatar: string;
}

export interface EducationSection {
    title: string;
    content: string;
}

export interface ChartData {
    time: number;
    open: number;
    close: number;
    high: number;
    low: number;
    volume?: number;
}

export interface OrderBookEntry {
    price: number;
    quantity: number;
}

export interface OrderBookData {
    bids: OrderBookEntry[];
    asks: OrderBookEntry[];
}

export interface RecentTrade {
    price: number;
    quantity: number;
    time: number;
    isMaker: boolean;
}

// Added for indicator data compatibility
export interface LineData {
    time: number;
    value: number;
}

// Added for indicator configuration
export interface IndicatorConfig {
    id: string; // e.g., 'ema-20'
    name: 'EMA';
    period: number;
    color: string;
}