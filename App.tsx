
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { CryptoPair, Trade, Position, View, ChartData, OrderBookData, OpenOrder } from './types';
import { INITIAL_BALANCE, CRYPTO_PAIRS } from './constants';
import Header from './components/Header';
import TradeView from './components/TradeView';
import LeaderboardView from './components/LeaderboardView';
import EducationView from './components/EducationView';
import Notification from './components/Notification';
import { RewardsModal } from './components/RewardsModal';
import PortfolioView from './components/PortfolioView';
import BottomNav from './components/BottomNav';
import HomeView from './components/HomeView';
import MarketsView from './components/MarketsView';
import ChartsView from './components/ChartsView';
import AddFundsModal from './components/AddFundsModal';
import { useAuth } from './contexts/AuthContext';
import LoginView from './components/LoginView';


const App: React.FC = () => {
    const { user, loading, logout } = useAuth();
    
    // Core User Data States
    const [balance, setBalance] = useState<number>(INITIAL_BALANCE);
    const [openPositions, setOpenPositions] = useState<Position[]>([]);
    const [openOrders, setOpenOrders] = useState<OpenOrder[]>([]);
    const [tradeHistory, setTradeHistory] = useState<Trade[]>([]);
    const [watchlist, setWatchlist] = useState<string[]>([]);

    // UI and App States
    const [activeView, setActiveView] = useState<View>(View.Home);
    const [cryptoData, setCryptoData] = useState<CryptoPair[]>(CRYPTO_PAIRS);
    const [chartData, setChartData] = useState<ChartData[]>([]);
    const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
    const [isRewardsModalOpen, setIsRewardsModalOpen] = useState(false);
    const [isAddFundsModalOpen, setIsAddFundsModalOpen] = useState(false);
    
    const [selectedPair, setSelectedPair] = useState<CryptoPair>(CRYPTO_PAIRS[0]);
    const [orderBook, setOrderBook] = useState<OrderBookData>({ bids: [], asks: [] });
    const [timeframe, setTimeframe] = useState('15m');
    const [isChartLoading, setIsChartLoading] = useState(false);
    const [chartError, setChartError] = useState<boolean>(false);
    
    const wsRef = useRef<WebSocket | null>(null);
    const candleCache = useRef<Record<string, ChartData[]>>({});
    const dataStreamIdRef = useRef(0);

    // Load user data from localStorage on login
    useEffect(() => {
        if (user) {
            const userData = localStorage.getItem(`userData_${user.email}`);
            if (userData) {
                const parsedData = JSON.parse(userData);
                setBalance(parsedData.balance || INITIAL_BALANCE);
                setOpenPositions(parsedData.openPositions || []);
                setOpenOrders(parsedData.openOrders || []);
                setTradeHistory(parsedData.tradeHistory || []);
                setWatchlist(parsedData.watchlist || []);
            } else {
                // Initialize for new user
                setBalance(INITIAL_BALANCE);
                setOpenPositions([]);
                setOpenOrders([]);
                setTradeHistory([]);
                setWatchlist([]);
            }
        }
    }, [user]);

    // Persist user data to localStorage whenever it changes
    useEffect(() => {
        if (user) {
            const userData = {
                balance,
                openPositions,
                openOrders,
                tradeHistory,
                watchlist
            };
            localStorage.setItem(`userData_${user.email}`, JSON.stringify(userData));
        }
    }, [balance, openPositions, openOrders, tradeHistory, watchlist, user]);


    const showNotification = (message: string, type: 'success' | 'error') => {
        setNotification({ message, type });
        setTimeout(() => setNotification(null), 3000);
    };

    const handlePlaceOrder = (orderDetails: { symbol: string; type: 'long' | 'short'; amount: number; price: number; }) => {
        const { symbol, type, amount, price } = orderDetails;
        const newOrder: OpenOrder = { id: Date.now(), symbol, type, amount, price };
        setOpenOrders(prev => [...prev, newOrder]);
        showNotification(`Limit ${type} order placed for ${amount} ${symbol.split('/')[0]} at $${price}`, 'success');
    };
    
    const handleCancelOrder = (orderId: number) => {
        setOpenOrders(prev => prev.filter(o => o.id !== orderId));
        showNotification('Limit order cancelled', 'success');
    };

    const handleOpenPosition = (tradeDetails: { symbol: string, type: 'long' | 'short', amount: number, price: number, leverage: number }): Position | null => {
        const { symbol, type, amount, price, leverage } = tradeDetails;
        const positionSize = price * amount;
        const margin = positionSize / leverage;

        if (balance < margin) {
            showNotification('Insufficient balance for margin', 'error');
            return null;
        }

        const priceChangeForLiquidation = margin / amount;
        const liquidationPrice = type === 'long' 
            ? price - priceChangeForLiquidation 
            : price + priceChangeForLiquidation;

        const newPosition: Position = {
            id: Date.now(),
            symbol,
            type,
            amount,
            entryPrice: price,
            leverage,
            margin,
            liquidationPrice,
        };

        setBalance(prev => prev - margin);
        setOpenPositions(prev => [...prev, newPosition]);
        return newPosition;
    };
    
    const handleClosePosition = (positionId: number, closePrice: number) => {
        const positionToClose = openPositions.find(p => p.id === positionId);
        if (!positionToClose) return;

        const pnl = positionToClose.type === 'long'
            ? (closePrice - positionToClose.entryPrice) * positionToClose.amount
            : (positionToClose.entryPrice - closePrice) * positionToClose.amount;
        
        setBalance(prev => prev + positionToClose.margin + pnl);
        setOpenPositions(prev => prev.filter(p => p.id !== positionId));

        const newTrade: Trade = {
            id: positionToClose.id,
            symbol: positionToClose.symbol,
            type: positionToClose.type,
            amount: positionToClose.amount,
            entryPrice: positionToClose.entryPrice,
            exitPrice: closePrice,
            leverage: positionToClose.leverage,
            pnl,
            timestamp: new Date(),
        };
        setTradeHistory(prev => [newTrade, ...prev]);
        showNotification(`Position closed. PnL: ${pnl.toFixed(2)} USDT`, pnl >= 0 ? 'success' : 'error');
    };

    const handleAddToPosition = (positionId: number, amountToAdd: number) => {
        const position = openPositions.find(p => p.id === positionId);
        if (!position) return false;

        const currentPriceData = cryptoData.find(c => c.symbol === position.symbol);
        if (!currentPriceData) {
            showNotification('Could not find current price to add to position', 'error');
            return false;
        }
        const currentPrice = currentPriceData.price;

        const additionalMargin = (amountToAdd * currentPrice) / position.leverage;

        if (balance < additionalMargin) {
            showNotification('Insufficient balance for additional margin', 'error');
            return false;
        }

        setBalance(prev => prev - additionalMargin);
        setOpenPositions(prev => prev.map(p => {
            if (p.id === positionId) {
                const newTotalAmount = p.amount + amountToAdd;
                const newAvgEntryPrice = ((p.entryPrice * p.amount) + (currentPrice * amountToAdd)) / newTotalAmount;
                const newTotalMargin = p.margin + additionalMargin;

                const priceChangeForLiquidation = newTotalMargin / newTotalAmount;
                const newLiquidationPrice = p.type === 'long' 
                    ? newAvgEntryPrice - priceChangeForLiquidation 
                    : newAvgEntryPrice + priceChangeForLiquidation;

                return {
                    ...p,
                    amount: newTotalAmount,
                    entryPrice: newAvgEntryPrice,
                    margin: newTotalMargin,
                    liquidationPrice: newLiquidationPrice,
                };
            }
            return p;
        }));

        showNotification(`Added ${amountToAdd} ${position.symbol.split('/')[0]} to your position`, 'success');
        return true;
    };

    const applyReward = (amount: number, message: string) => {
      setBalance(prev => prev + amount);
      showNotification(message, 'success');
      setIsRewardsModalOpen(false);
    };
    
    const handleAddFunds = (amount: number) => {
        setBalance(prev => prev + amount);
        showNotification(`Successfully added ${amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' })} to your balance.`, 'success');
        setIsAddFundsModalOpen(false);
    };

    useEffect(() => {
        const fetchAllTickers = async () => {
            try {
                const response = await fetch(`https://api.binance.com/api/v3/ticker/24hr`);
                if (!response.ok) {
                    console.error(`Ticker API request failed with status ${response.status}`);
                    return;
                }
                const allTickers: any[] = await response.json();
                const tickerMap = new Map(allTickers.map((t) => [t.symbol, t]));

                setCryptoData(prevData =>
                    prevData.map(pair => {
                        const ticker = tickerMap.get(pair.apiSymbol.toUpperCase());
                        if (ticker) {
                            return { 
                                ...pair, 
                                price: parseFloat(ticker.lastPrice), 
                                change: parseFloat(ticker.priceChange),
                                high24h: parseFloat(ticker.highPrice),
                                low24h: parseFloat(ticker.lowPrice),
                                volume24h: parseFloat(ticker.volume),
                                volume24hQuote: parseFloat(ticker.quoteVolume),
                            };
                        }
                        return pair; // Return original pair data if not found in API response
                    })
                );
            } catch (error) {
                console.error("Error fetching all tickers:", error);
            }
        };

        fetchAllTickers();
        const interval = setInterval(fetchAllTickers, 5000); // Update every 5 seconds

        return () => clearInterval(interval);
    }, []);

    const fetchCandlestickData = useCallback(async (): Promise<ChartData[] | null> => {
        const cacheKey = `${selectedPair.apiSymbol}-${timeframe}`;
        if (candleCache.current[cacheKey]) {
            return candleCache.current[cacheKey];
        }

        const MAX_RETRIES = 3;
        const RETRY_DELAY = 3000; // 3 seconds

        for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
            try {
                const response = await fetch(`https://api.binance.com/api/v3/klines?symbol=${selectedPair.apiSymbol.toUpperCase()}&interval=${timeframe}&limit=200`);
                if (!response.ok) {
                    throw new Error(`API request failed with status ${response.status} (attempt ${attempt})`);
                }
                const data = await response.json();
                const formattedData: ChartData[] = data.map((d: any) => ({
                    time: Math.floor(d[0] / 1000),
                    open: parseFloat(d[1]),
                    high: parseFloat(d[2]),
                    low: parseFloat(d[3]),
                    close: parseFloat(d[4]),
                    volume: parseFloat(d[5]),
                }));
                candleCache.current[cacheKey] = formattedData;
                return formattedData;
            } catch (error) {
                console.error(`Fetch kline data attempt ${attempt} failed:`, error);
                if (attempt < MAX_RETRIES) {
                    await new Promise(resolve => setTimeout(resolve, RETRY_DELAY));
                }
            }
        }
        
        console.error("Failed to fetch kline data after all retries");
        return null;
    }, [selectedPair.apiSymbol, timeframe]);

    useEffect(() => {
        dataStreamIdRef.current += 1;
        const currentStreamId = dataStreamIdRef.current;
        
        if (wsRef.current) {
            wsRef.current.onclose = null;
            wsRef.current.onerror = null;
            wsRef.current.close();
            wsRef.current = null;
        }
    
        setChartData([]);
        setOrderBook({ bids: [], asks: [] });

        let isMounted = true;
    
        const connectWebSocket = () => {
             if (!isMounted || dataStreamIdRef.current !== currentStreamId) return;

            const pairApiSymbol = selectedPair.apiSymbol;
            const ws = new WebSocket(`wss://stream.binance.com:9443/ws/${pairApiSymbol}@trade/${pairApiSymbol}@depth/${pairApiSymbol}@kline_${timeframe}`);
            wsRef.current = ws;
    
            ws.onmessage = (event) => {
                if (!isMounted || dataStreamIdRef.current !== currentStreamId) return;

                try {
                    const message = JSON.parse(event.data);
                    
                    if (message.e === 'trade') {
                        const newPrice = parseFloat(message.p);

                        // Update price across the app
                        setSelectedPair(prev => ({...prev, price: newPrice}));
                        setCryptoData(prevData =>
                            prevData.map(pair =>
                                pair.symbol === selectedPair.symbol
                                    ? { ...pair, price: newPrice }
                                    : pair
                            )
                        );
                        
                        setOpenOrders(currentOrders => currentOrders.filter(order => {
                            const shouldExecute = order.symbol === selectedPair.symbol && (
                                (order.type === 'long' && newPrice <= order.price) ||
                                (order.type === 'short' && newPrice >= order.price)
                            );
                            if (shouldExecute) {
                                const newPosition = handleOpenPosition({
                                    symbol: order.symbol, type: order.type, amount: order.amount,
                                    price: order.price, leverage: 10
                                });
                                if(newPosition) showNotification(`Limit ${order.type} order for ${order.amount} ${order.symbol.split('/')[0]} filled at $${order.price}`, 'success');
                                return !newPosition;
                            }
                            return true;
                        }));
    
                        setOpenPositions(currentPositions => {
                            const positionsToLiquidate = currentPositions.filter(pos => 
                                pos.symbol === selectedPair.symbol && (
                                    (pos.type === 'long' && newPrice <= pos.liquidationPrice) ||
                                    (pos.type === 'short' && newPrice >= pos.liquidationPrice)
                                )
                            );
    
                            if (positionsToLiquidate.length > 0) {
                                positionsToLiquidate.forEach(pos => {
                                    showNotification(`Position for ${pos.symbol} liquidated!`, 'error');
                                    const newTrade: Trade = {
                                        id: pos.id, symbol: pos.symbol, type: pos.type, amount: pos.amount,
                                        entryPrice: pos.entryPrice, exitPrice: pos.liquidationPrice,
                                        leverage: pos.leverage, pnl: -pos.margin, timestamp: new Date(),
                                    };
                                    setTradeHistory(prev => [newTrade, ...prev]);
                                });
                                return currentPositions.filter(p => !positionsToLiquidate.some(lp => lp.id === p.id));
                            }
                            return currentPositions;
                        });
                    }
    
                    if (message.e === 'depthUpdate') {
                        setOrderBook(prev => ({
                            bids: [...message.b.map(([p, q]: string[]) => ({ price: parseFloat(p), quantity: parseFloat(q) })), ...prev.bids]
                                  .filter((b, i, self) => i === self.findIndex(t => t.price === b.price)).filter(b => b.quantity > 0).sort((a,b) => b.price - a.price).slice(0, 50),
                            asks: [...message.a.map(([p, q]: string[]) => ({ price: parseFloat(p), quantity: parseFloat(q) })), ...prev.asks]
                                  .filter((a, i, self) => i === self.findIndex(t => t.price === a.price)).filter(a => a.quantity > 0).sort((a,b) => a.price - b.price).slice(0, 50),
                        }));
                    }
    
                     if (message.e === 'kline') {
                        const kline = message.k;
                        const newCandle: ChartData = {
                            time: Math.floor(kline.t / 1000),
                            open: parseFloat(kline.o),
                            high: parseFloat(kline.h),
                            low: parseFloat(kline.l),
                            close: parseFloat(kline.c),
                            volume: parseFloat(kline.v),
                        };

                        setChartData(prev => {
                            if (prev.length === 0) {
                                return prev;
                            }
                            
                            const lastCandle = prev[prev.length - 1];
                            
                            if (newCandle.time < lastCandle.time) {
                                return prev;
                            }
                            
                            if (newCandle.time === lastCandle.time) {
                                const newChartData = [...prev];
                                newChartData[prev.length - 1] = newCandle;
                                return newChartData;
                            }
                            
                            if (newCandle.time > lastCandle.time) {
                                return [...prev, newCandle].slice(-500);
                            }
                    
                            return prev;
                        });
                    }
                } catch (error) {
                    console.error("Error processing WebSocket message:", error);
                }
            };
    
            ws.onerror = (error) => {
                 if (isMounted) {
                    console.error("WebSocket Error:", error);
                }
            };

            ws.onclose = () => {
                if (isMounted && dataStreamIdRef.current === currentStreamId) {
                    console.log(`Chart WebSocket for ${selectedPair.symbol} closed. Reconnecting in 3s...`);
                    setTimeout(connectWebSocket, 3000);
                }
            };
        };
    
        const initializeChartAndStream = async () => {
            setIsChartLoading(true);
            setChartError(false);
            const historicalData = await fetchCandlestickData();
            
            if (!isMounted || dataStreamIdRef.current !== currentStreamId) return;

            setIsChartLoading(false);
            if (historicalData) {
                setChartData(historicalData);
                connectWebSocket();
            } else {
                setChartError(true);
            }
        };
    
        initializeChartAndStream();
    
        return () => {
            isMounted = false;
            if (wsRef.current) {
                wsRef.current.onclose = null;
                wsRef.current.onerror = null;
                wsRef.current.close();
                wsRef.current = null;
            }
        };
    }, [selectedPair.symbol, selectedPair.apiSymbol, timeframe, fetchCandlestickData]);
    
    if (loading) {
        return (
            <div className="min-h-screen bg-gray-900 flex items-center justify-center">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-400"></div>
            </div>
        );
    }

    if (!user) {
        return <LoginView />;
    }

    const handleSelectPairAndTrade = (pair: CryptoPair) => {
        setSelectedPair(pair);
        setActiveView(View.Trade);
    };

    const renderView = () => {
        switch (activeView) {
            case View.Home:
                return <HomeView 
                    cryptoData={cryptoData} 
                    openPositions={openPositions}
                    openOrders={openOrders}
                    tradeHistory={tradeHistory} 
                    balance={balance} 
                    onSelectPairAndTrade={handleSelectPairAndTrade}
                    onOpenAddFundsModal={() => setIsAddFundsModalOpen(true)}
                />;
            case View.Markets:
                return <MarketsView 
                    cryptoData={cryptoData} 
                    onSelectCoin={(pair) => {
                        setSelectedPair(pair);
                        setActiveView(View.Trade);
                    }}
                    watchlist={watchlist}
                    setWatchlist={setWatchlist}
                />;
            case View.Charts:
                 return <ChartsView 
                    chartData={chartData} 
                    selectedPair={selectedPair} 
                    timeframe={timeframe} 
                    setTimeframe={setTimeframe}
                    cryptoData={cryptoData}
                    setSelectedPair={setSelectedPair}
                    isChartLoading={isChartLoading}
                    chartError={chartError}
                    onRetry={() => setTimeframe(tf => tf)}
                  />;
            case View.Portfolio:
                const unrealizedPnl = openPositions.reduce((acc, pos) => {
                    const currentPrice = cryptoData.find(p => p.symbol === pos.symbol)?.price || pos.entryPrice;
                    return acc + (pos.type === 'long' ? (currentPrice - pos.entryPrice) * pos.amount : (pos.entryPrice - currentPrice) * pos.amount);
                }, 0);
                return <PortfolioView 
                    openPositions={openPositions}
                    openOrders={openOrders}
                    tradeHistory={tradeHistory}
                    cryptoData={cryptoData}
                    onClosePosition={handleClosePosition}
                    onCancelOrder={handleCancelOrder}
                    onAddToPosition={handleAddToPosition}
                    totalUPNL={unrealizedPnl}
                    balance={balance}
                />;
            case View.Trade:
            default:
                return <TradeView 
                    onOpenPosition={handleOpenPosition} 
                    onPlaceOrder={handlePlaceOrder}
                    balance={balance}
                    selectedPair={selectedPair}
                    orderBook={orderBook}
                    showNotification={showNotification}
                />;
        }
    };

    return (
        <div className="min-h-screen bg-[#171b26] font-sans flex flex-col text-xs text-gray-200">
            <Header
                activeView={activeView}
                selectedPair={selectedPair}
                openPositions={openPositions}
                onLogout={logout}
                cryptoData={cryptoData}
                onSelectPair={setSelectedPair}
            />
            <main className="flex-grow pb-20">
                {renderView()}
            </main>
            {notification && <Notification message={notification.message} type={notification.type} />}
            {isRewardsModalOpen && <RewardsModal onClose={() => setIsRewardsModalOpen(false)} onReward={applyReward} />}
            {isAddFundsModalOpen && <AddFundsModal onClose={() => setIsAddFundsModalOpen(false)} onConfirm={handleAddFunds} />}
            <BottomNav activeView={activeView} setActiveView={setActiveView} />
        </div>
    );
};

export default App;