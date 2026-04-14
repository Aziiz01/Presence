import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Upload, TrendingUp, TrendingDown, Minus, RefreshCw, Plus } from 'lucide-react';
import { analyzeGrowth, readAnalyticsScreenshot } from '../../lib/claudeApi';

function TrendBadge({ current, previous }) {
  if (!previous && previous !== 0) return null;
  const diff = current - previous;
  const pct = previous > 0 ? Math.round((diff / previous) * 100) : 0;
  if (diff === 0) return <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: 'rgba(255,255,255,0.35)', display: 'flex', alignItems: 'center', gap: 3 }}><Minus size={10} /> 0%</span>;
  const up = diff > 0;
  return (
    <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: up ? '#00E5A0' : '#FF4466', display: 'flex', alignItems: 'center', gap: 3 }}>
      {up ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
      {up ? '+' : ''}{pct}%
    </span>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ background: '#12121E', border: '1px solid rgba(123,92,250,0.3)', borderRadius: 8, padding: '10px 14px' }}>
        <p style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: 'rgba(255,255,255,0.5)', marginBottom: 6 }}>{label}</p>
        {payload.map(p => (
          <p key={p.name} style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: p.color, margin: '2px 0' }}>
            {p.name}: {p.value?.toLocaleString()}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function AnalyticsDashboard({ profile, apiKey, weeklyData, addWeeklyEntry, addActivity }) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newEntry, setNewEntry] = useState({ profileViews: '', postImpressions: '', newConnections: '', searchAppearances: '' });
  const [aiReview, setAiReview] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [screenshotLoading, setScreenshotLoading] = useState(false);
  const fileRef = useRef(null);

  const chartData = weeklyData.map((w, i) => ({
    ...w,
    label: `W${i + 1}`
  }));

  const latest = weeklyData[weeklyData.length - 1];
  const prev = weeklyData[weeklyData.length - 2];

  const handleAddEntry = () => {
    const entry = {
      profileViews: parseInt(newEntry.profileViews) || 0,
      postImpressions: parseInt(newEntry.postImpressions) || 0,
      newConnections: parseInt(newEntry.newConnections) || 0,
      searchAppearances: parseInt(newEntry.searchAppearances) || 0,
    };
    addWeeklyEntry(entry);
    if (addActivity) addActivity('analytics_logged', `Logged week ${weeklyData.length + 1} stats`);
    setNewEntry({ profileViews: '', postImpressions: '', newConnections: '', searchAppearances: '' });
    setShowAddForm(false);
  };

  const handleAnalyze = async () => {
    if (!apiKey) { setReviewError('Add your Claude API key in Settings.'); return; }
    if (weeklyData.length < 2) { setReviewError('Log at least 2 weeks of data first.'); return; }
    setReviewError(''); setReviewLoading(true);
    try {
      const text = await analyzeGrowth(weeklyData.slice(-8), profile, apiKey);
      setAiReview(text);
    } catch (e) { setReviewError(e.message); }
    finally { setReviewLoading(false); }
  };

  const handleScreenshot = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!apiKey) { setReviewError('Add your Claude API key in Settings.'); return; }
    setScreenshotLoading(true);
    try {
      const reader = new FileReader();
      reader.onload = async (ev) => {
        const base64 = ev.target.result.split(',')[1];
        const result = await readAnalyticsScreenshot(base64, apiKey);
        setNewEntry({
          profileViews: result.profileViews?.toString() || '0',
          postImpressions: result.postImpressions?.toString() || '0',
          newConnections: result.newConnections?.toString() || '0',
          searchAppearances: result.searchAppearances?.toString() || '0',
        });
        setShowAddForm(true);
        setScreenshotLoading(false);
      };
      reader.readAsDataURL(file);
    } catch (e) {
      setReviewError(e.message);
      setScreenshotLoading(false);
    }
  };

  const METRICS = [
    { key: 'profileViews', label: 'Profile Views', color: '#7B5CFA' },
    { key: 'postImpressions', label: 'Post Impressions', color: '#00E5A0' },
    { key: 'newConnections', label: 'New Connections', color: '#F0C060' },
    { key: 'searchAppearances', label: 'Search Appearances', color: '#60A5FA' },
  ];

  return (
    <div style={{ padding: 32, maxWidth: 1100, margin: '0 auto' }}>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
          <div>
            <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 28, fontWeight: 700, marginBottom: 4 }}>Analytics</h1>
            <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.45)' }}>Manual weekly tracking — no LinkedIn API needed.</p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              className="btn-secondary"
              style={{ fontSize: 13 }}
              onClick={() => fileRef.current?.click()}
              disabled={screenshotLoading}
            >
              {screenshotLoading ? (
                <span style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.6s linear infinite' }} />
              ) : <Upload size={14} />}
              {screenshotLoading ? 'Reading...' : 'Screenshot Import'}
            </button>
            <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleScreenshot} />
            <button className="btn-primary" onClick={() => setShowAddForm(!showAddForm)}>
              <Plus size={14} /> Log This Week
            </button>
          </div>
        </div>

        {reviewError && (
          <div style={{ padding: '10px 16px', borderRadius: 8, background: 'rgba(255,68,102,0.1)', border: '1px solid rgba(255,68,102,0.3)', fontSize: 13, color: '#FF4466', marginBottom: 16 }}>{reviewError}</div>
        )}

        {/* Add Form */}
        <AnimatePresence>
          {showAddForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              style={{ overflow: 'hidden', marginBottom: 20 }}
            >
              <div className="glass-card" style={{ borderRadius: 14, padding: 24, border: '1px solid rgba(123,92,250,0.2)' }}>
                <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: 18, marginBottom: 16 }}>Log This Week's Stats</h3>
                <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)', marginBottom: 16 }}>Go to LinkedIn → Me → Analytics & Tools → Get your numbers.</p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 16 }}>
                  {METRICS.map(m => (
                    <div key={m.key}>
                      <label style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)', display: 'block', marginBottom: 6 }}>{m.label}</label>
                      <input
                        className="input-dark"
                        type="number"
                        min="0"
                        value={newEntry[m.key]}
                        onChange={e => setNewEntry(p => ({ ...p, [m.key]: e.target.value }))}
                        placeholder="0"
                        style={{ borderColor: m.color + '44' }}
                      />
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button className="btn-primary" onClick={handleAddEntry}>Save Entry</button>
                  <button className="btn-ghost" onClick={() => setShowAddForm(false)}>Cancel</button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stats row */}
        {latest && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 24 }}>
            {METRICS.map(m => (
              <div key={m.key} className="stat-card">
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', marginBottom: 6 }}>{m.label}</div>
                <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 26, fontWeight: 600, color: m.color }}>{latest[m.key]?.toLocaleString() || 0}</div>
                {prev && <TrendBadge current={latest[m.key] || 0} previous={prev[m.key] || 0} />}
              </div>
            ))}
          </div>
        )}

        {/* Chart */}
        {weeklyData.length > 0 ? (
          <div className="glass-card" style={{ borderRadius: 14, padding: 24, marginBottom: 24 }}>
            <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: 18, marginBottom: 20 }}>Growth Over Time</h3>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="label" tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 11, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 11, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: 'rgba(255,255,255,0.5)' }} />
                {METRICS.map(m => (
                  <Line key={m.key} type="monotone" dataKey={m.key} name={m.label} stroke={m.color} strokeWidth={2} dot={{ fill: m.color, r: 3 }} activeDot={{ r: 5 }} />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="glass-card" style={{ borderRadius: 14, marginBottom: 24 }}>
            <div className="empty-state">
              <div className="empty-state-icon"><TrendingUp size={22} /></div>
              <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.5)', fontWeight: 500 }}>No data yet</p>
              <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.3)' }}>Log your first week's stats to start tracking growth.</p>
              <button className="btn-primary" style={{ marginTop: 8 }} onClick={() => setShowAddForm(true)}>
                <Plus size={14} /> Log First Week
              </button>
            </div>
          </div>
        )}

        {/* AI Review */}
        <div className="glass-card" style={{ borderRadius: 14, padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: 18 }}>AI Growth Review</h3>
            <button className="btn-secondary" style={{ fontSize: 13 }} onClick={handleAnalyze} disabled={reviewLoading || weeklyData.length < 2}>
              <RefreshCw size={14} style={{ animation: reviewLoading ? 'spin 0.8s linear infinite' : 'none' }} />
              {reviewLoading ? 'Analyzing...' : 'Analyze'}
            </button>
          </div>

          {reviewLoading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[...Array(5)].map((_, i) => <div key={i} className="shimmer" style={{ height: 16, borderRadius: 4, width: i % 2 === 0 ? '100%' : '75%' }} />)}
            </div>
          ) : aiReview ? (
            <div style={{ padding: 16, borderRadius: 10, background: 'rgba(123,92,250,0.06)', border: '1px solid rgba(123,92,250,0.15)' }}>
              <pre style={{ fontSize: 13, color: 'rgba(255,255,255,0.75)', lineHeight: 1.8, whiteSpace: 'pre-wrap', fontFamily: 'DM Sans, sans-serif' }}>{aiReview}</pre>
            </div>
          ) : (
            <div className="empty-state" style={{ padding: 24 }}>
              <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.35)' }}>
                {weeklyData.length < 2 ? 'Log at least 2 weeks of data to get AI analysis.' : 'Click Analyze to get personalized growth recommendations.'}
              </p>
            </div>
          )}
        </div>
      </motion.div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
