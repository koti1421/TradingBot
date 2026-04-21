const config = {
  port: process.env.PORT || 5001,
  cache: {
    quoteTTL: 30 * 1000,
    historyTTL: 5 * 60 * 1000,
    profileTTL: 60 * 60 * 1000,
    searchTTL: 5 * 60 * 1000,
  },
  defaultWatchlist: ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA'],
  popularStocks: ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA', 'META', 'NVDA', 'JPM', 'V', 'WMT'],
};

export default config;
