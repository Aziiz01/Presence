import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Check, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react';
import KeywordAnalyzer from './KeywordAnalyzer';
import { optimizeHeadline, optimizeAbout, optimizeExperience } from '../../lib/claudeApi';

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button className="btn-ghost" style={{ fontSize: 12 }} onClick={copy}>
      {copied ? <><Check size={13} style={{ color: '#00E5A0' }} /> Copied</> : <><Copy size={13} /> Copy</>}
    </button>
  );
}

function HeadlineOptimizer({ profile, apiKey }) {
  const [current, setCurrent] = useState(profile.currentHeadline || '');
  const [variants, setVariants] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);

  const run = async () => {
    if (!apiKey) { setError('Add your Claude API key in Settings.'); return; }
    if (!current.trim()) { setError('Enter your current headline first.'); return; }
    setError(''); setLoading(true); setVariants(null);
    try {
      const result = await optimizeHeadline(current, profile, apiKey);
      setVariants(result);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div>
          <label style={{ display: 'block', fontSize: 13, color: 'rgba(255,255,255,0.55)', marginBottom: 8 }}>Your Current Headline</label>
          <textarea
            className="input-dark"
            rows={3}
            value={current}
            onChange={e => setCurrent(e.target.value)}
            placeholder="e.g. Software Engineer | React | Node.js | Open to opportunities"
            style={{ minHeight: 80 }}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10 }}>
            <button className="btn-primary" onClick={run} disabled={loading}>
              {loading ? <><span className="shimmer" style={{ width: 14, height: 14, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', animation: 'spin 0.6s linear infinite', display: 'inline-block' }} /> Optimizing...</> : <><RefreshCw size={14} /> Optimize Headline</>}
            </button>
            {error && <span style={{ fontSize: 12, color: '#FF4466' }}>{error}</span>}
          </div>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 13, color: 'rgba(255,255,255,0.55)', marginBottom: 8 }}>
            AI Variants {variants && <span style={{ color: '#00E5A0' }}>— click to select</span>}
          </label>
          {!variants && !loading && (
            <div style={{ padding: '24px 16px', borderRadius: 10, border: '1px dashed rgba(255,255,255,0.1)', textAlign: 'center' }}>
              <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.3)' }}>3 optimized variants will appear here</p>
            </div>
          )}
          {loading && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[...Array(3)].map((_, i) => (
                <div key={i} className="shimmer" style={{ height: 52, borderRadius: 10 }} />
              ))}
            </div>
          )}
          {variants && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {variants.map((v, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  onClick={() => setSelected(i === selected ? null : i)}
                  style={{
                    padding: '10px 14px', borderRadius: 10, cursor: 'pointer',
                    border: `1px solid ${selected === i ? 'rgba(123,92,250,0.5)' : 'rgba(255,255,255,0.08)'}`,
                    background: selected === i ? 'rgba(123,92,250,0.1)' : 'rgba(255,255,255,0.03)',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.85)', lineHeight: 1.5, flex: 1 }}>{v}</p>
                    <CopyButton text={v} />
                  </div>
                  <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: 'rgba(255,255,255,0.3)', marginTop: 4 }}>{v.length}/220 chars</div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

function AboutOptimizer({ profile, apiKey }) {
  const [current, setCurrent] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const run = async () => {
    if (!apiKey) { setError('Add your Claude API key in Settings.'); return; }
    setError(''); setLoading(true); setResult(''); setIsTyping(true);
    try {
      const text = await optimizeAbout(current, profile, apiKey);
      setResult(text);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); setIsTyping(false); }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
      <div>
        <label style={{ display: 'block', fontSize: 13, color: 'rgba(255,255,255,0.55)', marginBottom: 8 }}>Your Current About Section</label>
        <textarea className="input-dark" rows={12} value={current} onChange={e => setCurrent(e.target.value)} placeholder="Paste your current LinkedIn About section here..." />
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10 }}>
          <button className="btn-primary" onClick={run} disabled={loading}>
            {loading ? 'Rewriting...' : 'Rewrite About Section'}
          </button>
          {error && <span style={{ fontSize: 12, color: '#FF4466' }}>{error}</span>}
        </div>
      </div>
      <div>
        <label style={{ display: 'block', fontSize: 13, color: 'rgba(255,255,255,0.55)', marginBottom: 8 }}>
          Optimized Version {result && <span style={{ color: '#00E5A0' }}>— {result.length}/2000 chars</span>}
        </label>
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[...Array(8)].map((_, i) => (
              <div key={i} className="shimmer" style={{ height: 18, borderRadius: 4, width: i % 3 === 2 ? '60%' : '100%' }} />
            ))}
          </div>
        ) : result ? (
          <div>
            <div style={{ position: 'relative' }}>
              <textarea
                className="input-dark"
                rows={12}
                value={result}
                onChange={e => setResult(e.target.value)}
                style={{ fontFamily: 'DM Sans, sans-serif' }}
              />
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <CopyButton text={result} />
            </div>
          </div>
        ) : (
          <div style={{ padding: '24px 16px', borderRadius: 10, border: '1px dashed rgba(255,255,255,0.1)', textAlign: 'center', minHeight: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.3)' }}>Your optimized About section will appear here</p>
          </div>
        )}
      </div>
    </div>
  );
}

function ExperienceOptimizer({ profile, apiKey }) {
  const [entries, setEntries] = useState([{ id: 1, input: '', output: '', loading: false }]);
  const [error, setError] = useState('');

  const addEntry = () => setEntries(prev => [...prev, { id: Date.now(), input: '', output: '', loading: false }]);

  const runEntry = async (id) => {
    const entry = entries.find(e => e.id === id);
    if (!entry || !entry.input.trim()) return;
    if (!apiKey) { setError('Add your Claude API key in Settings.'); return; }
    setError('');
    setEntries(prev => prev.map(e => e.id === id ? { ...e, loading: true } : e));
    try {
      const result = await optimizeExperience(entry.input, profile, apiKey);
      setEntries(prev => prev.map(e => e.id === id ? { ...e, output: result, loading: false } : e));
    } catch (err) {
      setError(err.message);
      setEntries(prev => prev.map(e => e.id === id ? { ...e, loading: false } : e));
    }
  };

  return (
    <div>
      {error && <div style={{ padding: 10, borderRadius: 8, background: 'rgba(255,68,102,0.1)', border: '1px solid rgba(255,68,102,0.3)', fontSize: 13, color: '#FF4466', marginBottom: 16 }}>{error}</div>}
      {entries.map((entry, idx) => (
        <div key={entry.id} style={{ marginBottom: 24, padding: 20, borderRadius: 12, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)' }}>
          <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: 'rgba(255,255,255,0.35)', marginBottom: 12, textTransform: 'uppercase' }}>Experience Entry #{idx + 1}</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, color: 'rgba(255,255,255,0.45)', marginBottom: 6 }}>Paste your current job description / bullets</label>
              <textarea
                className="input-dark"
                rows={7}
                value={entry.input}
                onChange={e => setEntries(prev => prev.map(en => en.id === entry.id ? { ...en, input: e.target.value } : en))}
                placeholder={"Software Engineer @ Acme Corp (2022-present)\n- Built REST APIs\n- Worked on React frontend\n- Participated in code reviews"}
              />
              <button className="btn-primary" style={{ marginTop: 8 }} onClick={() => runEntry(entry.id)} disabled={entry.loading || !entry.input.trim()}>
                {entry.loading ? 'Rewriting...' : 'Rewrite Bullets'}
              </button>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, color: 'rgba(255,255,255,0.45)', marginBottom: 6 }}>Optimized bullets</label>
              {entry.loading ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {[...Array(5)].map((_, i) => <div key={i} className="shimmer" style={{ height: 16, borderRadius: 4 }} />)}
                </div>
              ) : entry.output ? (
                <div>
                  <textarea className="input-dark" rows={7} value={entry.output} onChange={e => setEntries(prev => prev.map(en => en.id === entry.id ? { ...en, output: e.target.value } : en))} />
                  <div style={{ marginTop: 8 }}><CopyButton text={entry.output} /></div>
                </div>
              ) : (
                <div style={{ padding: 16, borderRadius: 8, border: '1px dashed rgba(255,255,255,0.08)', minHeight: 120, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.25)' }}>Optimized bullets will appear here</p>
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
      <button className="btn-secondary" onClick={addEntry} style={{ marginTop: 4 }}>+ Add Another Experience Entry</button>
    </div>
  );
}

function ProfileScoreCard({ profile }) {
  const scores = {
    headline: profile.currentHeadline ? 20 : 0,
    about: profile.aboutSection ? 25 : 0,
    experience: (profile.experience || []).length >= 1 ? 25 : 0,
    skills: (profile.skills || []).length >= 10 ? 15 : Math.floor(((profile.skills || []).length / 10) * 15),
    featured: profile.hasFeatured ? 15 : 0,
  };
  const total = Object.values(scores).reduce((a, b) => a + b, 0);
  const r = 44;
  const circ = 2 * Math.PI * r;
  const offset = circ - (total / 100) * circ;

  const items = [
    { label: 'Headline optimized', key: 'headline', max: 20 },
    { label: 'About section written', key: 'about', max: 25 },
    { label: '3+ experience entries', key: 'experience', max: 25 },
    { label: '10+ skills listed', key: 'skills', max: 15 },
    { label: 'Featured section present', key: 'featured', max: 15 },
  ];

  return (
    <div className="glass-card" style={{ borderRadius: 14, padding: 24 }}>
      <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: 18, marginBottom: 20 }}>Profile Score</h3>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <svg width="110" height="110">
          <circle cx="55" cy="55" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
          <circle cx="55" cy="55" r={r} fill="none" stroke="#7B5CFA" strokeWidth="8"
            strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
            style={{ transform: 'rotate(-90deg)', transformOrigin: '55px 55px', transition: 'stroke-dashoffset 1s ease' }}
          />
          <text x="55" y="58" textAnchor="middle" fill="rgba(255,255,255,0.92)" fontSize="22" fontWeight="700" fontFamily="JetBrains Mono, monospace">{total}</text>
        </svg>
        <div style={{ flex: 1 }}>
          {items.map(item => (
            <div key={item.key} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <div style={{ width: 16, height: 16, borderRadius: 4, background: scores[item.key] === item.max ? 'rgba(0,229,160,0.2)' : 'rgba(255,255,255,0.05)', border: `1px solid ${scores[item.key] === item.max ? 'rgba(0,229,160,0.4)' : 'rgba(255,255,255,0.1)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {scores[item.key] === item.max && <Check size={10} color="#00E5A0" />}
              </div>
              <span style={{ fontSize: 12, color: scores[item.key] === item.max ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.4)', flex: 1 }}>{item.label}</span>
              <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#7B5CFA' }}>{scores[item.key]}/{item.max}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const TABS = ['Headline', 'About', 'Experience', 'Skills', 'Score'];

export default function ProfileOptimizer({ profile, apiKey, updateProfile }) {
  const [tab, setTab] = useState('Headline');

  return (
    <div style={{ padding: 32, maxWidth: 1200, margin: '0 auto' }}>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 28, fontWeight: 700, marginBottom: 6 }}>Profile Optimizer</h1>
        <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.45)', marginBottom: 24 }}>Rewrite every section of your LinkedIn profile to maximize EU recruiter visibility.</p>

        <div className="tab-row" style={{ marginBottom: 28 }}>
          {TABS.map(t => (
            <div key={t} className={`tab-item ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>{t}</div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
            {tab === 'Headline' && <HeadlineOptimizer profile={profile} apiKey={apiKey} />}
            {tab === 'About' && <AboutOptimizer profile={profile} apiKey={apiKey} />}
            {tab === 'Experience' && <ExperienceOptimizer profile={profile} apiKey={apiKey} />}
            {tab === 'Skills' && <KeywordAnalyzer profile={profile} apiKey={apiKey} />}
            {tab === 'Score' && <ProfileScoreCard profile={profile} />}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
