import React from 'react';
import MarketOverview from '../components/dashboard/MarketOverview';
import SignalsSummary from '../components/dashboard/SignalsSummary';
import TopMovers from '../components/dashboard/TopMovers';

export default function Dashboard() {
  return (
    <div>
      <h2 className="page-title">Dashboard</h2>
      <div className="dashboard-section">
        <MarketOverview />
      </div>
      <div className="dashboard-section">
        <SignalsSummary />
      </div>
      <div className="dashboard-section">
        <TopMovers />
      </div>
    </div>
  );
}
