import React from 'react';
import { Bot } from 'lucide-react';
import './analysis.css';

export default function BotRecommendation({ recommendation }) {
  if (!recommendation) return null;

  return (
    <div className="card recommendation-card">
      <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Bot size={18} /> Bot Analysis
      </h3>
      <div className="recommendation-summary">
        {recommendation.summary}
      </div>
    </div>
  );
}
