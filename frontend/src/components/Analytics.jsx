import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend, Cell } from 'recharts';
import { TrendingUp, TrendingDown, Activity, AlertTriangle, Award, Gauge } from 'lucide-react';
import { getAllMTBF, getFailureTrends, getAssetById, getPredictedFailureDate, getFailures } from '../data/store';
import { useState } from 'react';

const tooltipStyle = { backgroundColor: '#1c2333', borderColor: 'rgba(255,255,255,0.08)', borderRadius: '8px', color: '#f0f6fc', fontSize: '0.8rem' };

function GaugeChart({ value, max, label, color }) {
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.min(value / max, 1);
  const offset = circumference - pct * circumference;

  return (
    <div className="gauge-container">
      <svg width="120" height="120" viewBox="0 0 120 120" className="gauge-circle">
        <circle cx="60" cy="60" r={radius} className="gauge-bg" />
        <circle cx="60" cy="60" r={radius} className="gauge-fill" stroke={color}
          strokeDasharray={circumference} strokeDashoffset={offset} />
      </svg>
      <div className="gauge-value" style={{ color }}>{value.toLocaleString()}</div>
      <div className="gauge-label">{label}</div>
    </div>
  );
}

export default function Analytics() {
  const mtbfData = getAllMTBF();
  const failureTrends = getFailureTrends();

  const ratingColors = { excellent: '#10b981', good: '#06b6d4', fair: '#f59e0b', poor: '#f97316', critical: '#ef4444' };
  const barColors = mtbfData.map(d => ratingColors[d.rating] || '#6e7681');

  const avgMTBF = Math.round(mtbfData.reduce((s, d) => s + d.mtbf, 0) / mtbfData.length);
  const totalFailures = mtbfData.reduce((s, d) => s + d.failures, 0);
  const bestAsset = mtbfData.reduce((best, d) => d.mtbf > best.mtbf ? d : best, mtbfData[0]);
  const worstAsset = mtbfData.filter(d => d.failures > 0).reduce((worst, d) => d.mtbf < worst.mtbf ? d : worst, mtbfData.filter(d => d.failures > 0)[0] || mtbfData[0]);

  const sortedByMTBF = [...mtbfData].sort((a, b) => b.mtbf - a.mtbf);
  
  const heatmapData = getFailures().reduce((acc, f) => {
    const d = f.date;
    acc[d] = (acc[d] || 0) + f.downtime;
    return acc;
  }, {});
  
  const generateCalendarDays = () => {
    const days = [];
    const end = new Date('2025-05-01'); // Mock end date
    const start = new Date(end);
    start.setDate(start.getDate() - 90); // 3 months back
    
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const dateStr = d.toISOString().split('T')[0];
      days.push({
        date: dateStr,
        intensity: heatmapData[dateStr] || 0
      });
    }
    return days;
  };
  
  const calendarDays = generateCalendarDays();

  return (
    <div className="animate-fade-in">
      <div className="section-header">
        <div>
          <h2 style={{ margin: 0 }}>MTBF Analytics</h2>
          <p style={{ margin: 0 }}>Mean Time Between Failures — Equipment reliability analysis</p>
        </div>
        <div style={{ padding: '0.5rem 1rem', background: 'var(--bg-secondary)', borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--glass-border)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          MTBF = Total Operating Hours ÷ Number of Failures
        </div>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.5rem' }} className="stagger-children">
        <div className="card glass-panel" style={{ textAlign: 'center' }}>
          <GaugeChart value={avgMTBF} max={10000} label="Avg MTBF (hrs)" color="var(--accent-primary)" />
          <p style={{ margin: '0.75rem 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Fleet Average</p>
        </div>
        <div className="card glass-panel">
          <div className="stat-card">
            <div className="stat-info">
              <h3>Total Failures</h3>
              <div className="value" style={{ color: 'var(--danger)' }}>{totalFailures}</div>
              <div className="change negative"><TrendingDown size={14} /> Across all assets</div>
            </div>
            <div className="stat-icon red"><AlertTriangle size={20} /></div>
          </div>
        </div>
        <div className="card glass-panel">
          <div className="stat-card">
            <div className="stat-info">
              <h3>Most Reliable</h3>
              <div className="value" style={{ fontSize: '1.2rem', color: 'var(--success)' }}>{bestAsset?.name?.split(' ').slice(0, 2).join(' ')}</div>
              <div className="change positive"><Award size={14} /> {bestAsset?.mtbf.toLocaleString()} hrs MTBF</div>
            </div>
            <div className="stat-icon green"><TrendingUp size={20} /></div>
          </div>
        </div>
        <div className="card glass-panel">
          <div className="stat-card">
            <div className="stat-info">
              <h3>Least Reliable</h3>
              <div className="value" style={{ fontSize: '1.2rem', color: 'var(--danger)' }}>{worstAsset?.name?.split(' ').slice(0, 2).join(' ')}</div>
              <div className="change negative"><AlertTriangle size={14} /> {worstAsset?.mtbf.toLocaleString()} hrs MTBF</div>
            </div>
            <div className="stat-icon red"><TrendingDown size={20} /></div>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="card glass-panel">
          <h3 style={{ marginBottom: '1rem' }}>MTBF by Asset (Hours)</h3>
          <div className="chart-container" style={{ height: '320px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mtbfData} margin={{ top: 10, right: 20, left: -10, bottom: 60 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="name" stroke="#6e7681" fontSize={10} angle={-35} textAnchor="end" interval={0} height={80} />
                <YAxis stroke="#6e7681" fontSize={11} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v.toLocaleString()} hrs`, 'MTBF']} />
                <Bar dataKey="mtbf" radius={[4, 4, 0, 0]}>
                  {mtbfData.map((entry, i) => (
                    <Cell key={i} fill={barColors[i]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card glass-panel">
          <h3 style={{ marginBottom: '1rem' }}>Failure Trend (6 Months)</h3>
          <div className="chart-container" style={{ height: '320px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={failureTrends} margin={{ top: 10, right: 20, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" stroke="#6e7681" fontSize={12} />
                <YAxis stroke="#6e7681" fontSize={12} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="failures" stroke="#ef4444" strokeWidth={2} dot={{ fill: '#ef4444', r: 4 }} activeDot={{ r: 6, stroke: '#ef4444', strokeWidth: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Reliability Ranking Table */}
      <div className="card glass-panel">
        <h3 style={{ marginBottom: '1rem' }}>Asset Reliability Ranking & Predictions</h3>
        <div className="table-container">
          <table>
            <thead>
              <tr><th>Rank</th><th>Asset</th><th>MTBF (hrs)</th><th>Predicted Next Failure</th><th>Health Score</th><th>Rating</th></tr>
            </thead>
            <tbody>
              {sortedByMTBF.map((d, i) => {
                const healthPct = Math.min(100, (d.mtbf / 10000) * 100);
                const color = ratingColors[d.rating];
                const pred = getPredictedFailureDate(d.id);
                const predColor = pred?.daysFromNow < 15 ? 'var(--danger)' : pred?.daysFromNow < 45 ? 'var(--warning)' : 'var(--text-primary)';
                
                return (
                  <tr key={d.id}>
                    <td>
                      <span style={{ width: '28px', height: '28px', borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 700, background: i < 3 ? 'var(--accent-subtle)' : 'var(--bg-tertiary)', color: i < 3 ? 'var(--accent-primary)' : 'var(--text-muted)' }}>
                        {i + 1}
                      </span>
                    </td>
                    <td style={{ fontWeight: 600 }}>{d.name} <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 400 }}>{d.type}</div></td>
                    <td style={{ fontWeight: 700, color, fontFamily: 'monospace', fontSize: '1rem' }}>{d.mtbf.toLocaleString()}</td>
                    <td>
                      {pred ? (
                        <div>
                          <div style={{ color: predColor, fontWeight: 600 }}>{pred.date}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>in {pred.daysFromNow} days</div>
                        </div>
                      ) : (
                        <span style={{ color: 'var(--text-muted)' }}>N/A</span>
                      )}
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="progress-bar" style={{ width: '80px' }}>
                          <div className="progress-bar-fill" style={{ width: `${healthPct}%`, background: color }} />
                        </div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{Math.round(healthPct)}%</span>
                      </div>
                    </td>
                    <td><span className="badge" style={{ background: `${color}20`, color }}>{d.rating.toUpperCase()}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Downtime Heatmap Calendar */}
      <div className="card glass-panel" style={{ marginTop: '1.5rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>Downtime Heatmap (Last 90 Days)</h3>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>Visualizing total downtime hours per day across all assets.</p>
        
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
          {calendarDays.map((day, i) => {
            let bg = 'var(--bg-tertiary)';
            if (day.intensity > 0) bg = `rgba(239, 68, 68, ${Math.min(0.2 + (day.intensity * 0.1), 1)})`; // Red intensity based on hours
            
            return (
              <div 
                key={i} 
                title={`${day.date}: ${day.intensity} hours downtime`}
                style={{
                  width: '14px', height: '14px', borderRadius: '2px',
                  background: bg, cursor: 'help'
                }}
              />
            );
          })}
        </div>
        <div className="flex items-center justify-end gap-2" style={{ marginTop: '0.75rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          <span>Less</span>
          <div style={{ width: '12px', height: '12px', background: 'var(--bg-tertiary)', borderRadius: '2px' }} />
          <div style={{ width: '12px', height: '12px', background: 'rgba(239, 68, 68, 0.4)', borderRadius: '2px' }} />
          <div style={{ width: '12px', height: '12px', background: 'rgba(239, 68, 68, 0.7)', borderRadius: '2px' }} />
          <div style={{ width: '12px', height: '12px', background: 'rgba(239, 68, 68, 1)', borderRadius: '2px' }} />
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
