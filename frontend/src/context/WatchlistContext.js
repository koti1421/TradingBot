import React, { createContext, useContext, useState, useEffect } from 'react';

const WatchlistContext = createContext();

export function WatchlistProvider({ children }) {
  const [symbols, setSymbols] = useState(() => {
    try {
      const saved = localStorage.getItem('watchlist');
      return saved ? JSON.parse(saved) : ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA'];
    } catch {
      return ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA'];
    }
  });

  useEffect(() => {
    localStorage.setItem('watchlist', JSON.stringify(symbols));
  }, [symbols]);

  const addSymbol = (symbol) => {
    const upper = symbol.toUpperCase();
    if (!symbols.includes(upper)) {
      setSymbols((prev) => [...prev, upper]);
    }
  };

  const removeSymbol = (symbol) => {
    setSymbols((prev) => prev.filter((s) => s !== symbol.toUpperCase()));
  };

  const isWatched = (symbol) => symbols.includes(symbol.toUpperCase());

  return (
    <WatchlistContext.Provider value={{ symbols, addSymbol, removeSymbol, isWatched }}>
      {children}
    </WatchlistContext.Provider>
  );
}

export const useWatchlist = () => useContext(WatchlistContext);
