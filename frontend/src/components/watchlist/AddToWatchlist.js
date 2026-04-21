import React from 'react';
import { Star } from 'lucide-react';
import { useWatchlist } from '../../context/WatchlistContext';

export default function AddToWatchlist({ symbol }) {
  const { isWatched, addSymbol, removeSymbol } = useWatchlist();
  const watched = isWatched(symbol);

  return (
    <button
      className={`btn ${watched ? 'btn-primary' : 'btn-outline'}`}
      onClick={() => (watched ? removeSymbol(symbol) : addSymbol(symbol))}
      title={watched ? 'Remove from watchlist' : 'Add to watchlist'}
    >
      <Star size={16} fill={watched ? 'white' : 'none'} />
      {watched ? 'Watching' : 'Watch'}
    </button>
  );
}
