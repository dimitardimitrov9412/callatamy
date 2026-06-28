import React from 'react';
import './StatsCard.css';

export default function StatsCard({ stats, children }) {
  // 👉 CUSTOM MODE (testimonial / anything else)
  if (children) {
    return <div className="stats-container">{children}</div>;
  }

  // 👉 DEFAULT MODE (stats grid)
  return (
    <div className="stats-container">
      {stats.map((item, index) => (
        <div key={index} className="stats-card">
          {item.secondaryValue ? (
            <div className="doubleCard">
              <div className="column">
                <h2>{item.value}</h2>
                <span>{item.label}</span>
              </div>

              <div className="divider" />

              <div className="column">
                <h2>{item.secondaryValue}</h2>
                <span>{item.secondaryLabel}</span>
              </div>
            </div>
          ) : (
            <>
              <h2>{item.value}</h2>
              <span>{item.label}</span>
            </>
          )}
        </div>
      ))}
    </div>
  );
}