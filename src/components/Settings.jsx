import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, Check, Save, FileText, ChevronDown, ChevronUp, Upload } from 'lucide-react';
import { testApiKey, parseLinkedInSnapshot } from '../lib/claudeApi';
import CVImport from './CVImport';

const COUNTRIES = ['Italy', 'Portugal', 'Ireland', 'Netherlands', 'Germany', 'France', 'Spain', 'Remote'];
const THEMES = ['AI/ML', 'Web Dev', 'Career Growth', 'DevOps', 'Open Source', 'Tutorials', 'System Design', 'Career Tips'];

function TagInput({ value, onChange, placeholder }) {
  const [input, setInput] = useState('');
  const add = () => {
    const v = input.trim();
    if (v && !value.includes(v)) { onChange([...value, v]); setInput(''); }
  };
  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
        {value.map(v => (
          <span key={v} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 10px', borderRadius: 999, background: 'rgba(123,92,250,0.12)', border: '1px solid rgba(123,92,250,0.25)', fontSize: 12, color: '#7B5CFA' }}>
            {v}
            <button onClick={() => onChange(value.filter(x => x !== v))} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', padding: 0, lineHeight: 1, fontSize: 14 }}>×</button>
          </span>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <input className="input-dark" value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), add())} placeholder={placeholder} />
        <button className="btn-secondary" style={{ padding: '10px 14px', flexShrink: 0 }} onClick={add}>+</button>
      </div>
    </div>
  );
}

export default function Settings({ profile, apiKey, updateProfile, setApiKey }) {
  const [local, setLocal] = useState({ ...profile });
  const [localKey, setLocalKey] = useState(apiKey || '');
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [keyStatus, setKeyStatus] = useState(null);
  const [saved, setSaved] = useState(false);

  // LinkedIn Snapshot state
  const [snapshot, setSnapshot] = useState(() => {
    try { return JSON.parse(localStorage.getItem('presence_li_snapshot') || '{}'); } catch { return {}; }
  });
  const [snapshotParsing, setSnapshotParsing] = useState(false);
  const [snapshotError, setSnapshotError] = useState('');
  const [snapshotSaved, setSnapshotSaved] = useState(false);
  const liFileRef = useRef();

  const saveSnapshot = (data) => {
    localStorage.setItem('presence_li_snapshot', JSON.stringify(data));
    setSnapshotSaved(true);
    setTimeout(() => setSnapshotSaved(false), 2000);
  };

  const updSnapshot = (k, v) => setSnapshot(p => ({ ...p, [k]: v }));

  const handleSnapshotScreenshot = async (file) => {
    if (!file) return;
    const activeKey = localKey.trim() || apiKey;
    if (!activeKey) { setSnapshotError('Add your API key first.'); return; }
    setSnapshotError('');
    setSnapshotParsing(true);
    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64 = e.target.result.split(',')[1];
        try {
          const extracted = await parseLinkedInSnapshot(base64, activeKey);
          const merged = { ...snapshot, ...Object.fromEntries(Object.entries(extracted).filter(([, v]) => v !== 0 && v !== '' && !(Array.isArray(v) && v.length === 0))) };
          setSnapshot(merged);
          saveSnapshot(merged);
        } catch (err) { setSnapshotError(err.message); }
        setSnapshotParsing(false);
      };
      reader.readAsDataURL(file);
    } catch (err) { setSnapshotError(err.message); setSnapshotParsing(false); }
  };

  const upd = (k, v) => setLocal(p => ({ ...p, [k]: v }));

  const testKey = async () => {
    if (!localKey.trim()) return;
    setTesting(true); setKeyStatus(null);
    const ok = await testApiKey(localKey.trim());
    setKeyStatus(ok ? 'ok' : 'err');
    setTesting(false);
  };

  const save = () => {
    updateProfile(local);
    setApiKey(localKey.trim());
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const applyCV = (extracted) => {
    const merged = {
      ...local,
      ...(extracted.name && { name: extracted.name }),
      ...(extracted.currentRole && { currentRole: extracted.currentRole }),
      ...(extracted.yearsExperience && { yearsExperience: extracted.yearsExperience }),
      ...(extracted.skills?.length && { skills: extracted.skills }),
      ...(extracted.languages?.length && { languages: extracted.languages }),
      ...(extracted.educationLevel && { educationLevel: extracted.educationLevel }),
      ...(extracted.portfolioUrl && { portfolioUrl: extracted.portfolioUrl }),
      ...(extracted.githubUrl && { githubUrl: extracted.githubUrl }),
      ...(extracted.targetRoles?.length && { targetRoles: extracted.targetRoles }),
      ...(extracted.currentHeadline && { currentHeadline: extracted.currentHeadline }),
      ...(extracted.aboutSection && { aboutSection: extracted.aboutSection }),
      ...(extracted.experience?.length && { experience: extracted.experience }),
      ...(extracted.email && { email: extracted.email }),
    };
    setLocal(merged);
    updateProfile(merged);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const [showCVImport, setShowCVImport] = useState(false);

  const Section = ({ title, children, action }) => (
    <div className="glass-card" style={{ borderRadius: 14, padding: 24, marginBottom: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: 18 }}>{title}</h3>
        {action}
      </div>
      {children}
    </div>
  );

  return (
    <div style={{ padding: 32, maxWidth: 800, margin: '0 auto' }}>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
          <div>
            <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 28, fontWeight: 700, marginBottom: 4 }}>Settings</h1>
            <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.45)' }}>Manage your profile and API configuration.</p>
          </div>
          <button className="btn-primary" onClick={save}>
            {saved ? <><Check size={15} /> Saved!</> : <><Save size={15} /> Save Changes</>}
          </button>
        </div>

        {/* API Key */}
        <Section title="Claude API Key">
          <div style={{ padding: '10px 14px', borderRadius: 8, background: 'rgba(0,229,160,0.06)', border: '1px solid rgba(0,229,160,0.15)', fontSize: 12, color: 'rgba(0,229,160,0.8)', marginBottom: 16 }}>
            Stored in your browser only. Never sent anywhere except Anthropic's API.
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <input
                className="input-dark"
                type={showKey ? 'text' : 'password'}
                value={localKey}
                onChange={e => { setLocalKey(e.target.value); setKeyStatus(null); }}
                placeholder="sk-ant-api03-..."
                style={{ paddingRight: 44 }}
              />
              <button onClick={() => setShowKey(!showKey)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.4)', padding: 4 }}>
                {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <button className="btn-secondary" onClick={testKey} disabled={testing || !localKey.trim()}>
              {testing ? 'Testing...' : 'Test Key'}
            </button>
          </div>
          {keyStatus === 'ok' && <p style={{ fontSize: 13, color: '#00E5A0', marginTop: 8, display: 'flex', alignItems: 'center', gap: 6 }}><Check size={14} /> Valid key</p>}
          {keyStatus === 'err' && <p style={{ fontSize: 13, color: '#FF4466', marginTop: 8 }}>Invalid key. Check it at console.anthropic.com</p>}
        </Section>

        {/* Profile */}
        <Section
          title="Your Profile"
          action={
            <button
              className="btn-secondary"
              style={{ fontSize: 13 }}
              onClick={() => setShowCVImport(v => !v)}
            >
              <FileText size={14} />
              {showCVImport ? 'Hide CV Import' : 'Import from CV'}
              {showCVImport ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            </button>
          }
        >
          {/* CV Import panel */}
          <AnimatePresence>
            {showCVImport && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                style={{ overflow: 'hidden', marginBottom: 20 }}
              >
                <CVImport apiKey={localKey.trim() || apiKey} onImport={(extracted) => { applyCV(extracted); setShowCVImport(false); }} />
              </motion.div>
            )}
          </AnimatePresence>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div>
                <label style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', display: 'block', marginBottom: 6 }}>Full Name</label>
                <input className="input-dark" value={local.name || ''} onChange={e => upd('name', e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', display: 'block', marginBottom: 6 }}>Current Role</label>
                <input className="input-dark" value={local.currentRole || ''} onChange={e => upd('currentRole', e.target.value)} />
              </div>
            </div>
            <div>
              <label style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', display: 'block', marginBottom: 6 }}>Technical Skills</label>
              <TagInput value={local.skills || []} onChange={v => upd('skills', v)} placeholder="React, TypeScript... (press Enter)" />
            </div>
            <div>
              <label style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', display: 'block', marginBottom: 6 }}>Target Roles</label>
              <TagInput value={local.targetRoles || []} onChange={v => upd('targetRoles', v)} placeholder="Senior Frontend Engineer... (press Enter)" />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div>
                <label style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', display: 'block', marginBottom: 6 }}>Portfolio URL</label>
                <input className="input-dark" value={local.portfolioUrl || ''} onChange={e => upd('portfolioUrl', e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', display: 'block', marginBottom: 6 }}>GitHub URL</label>
                <input className="input-dark" value={local.githubUrl || ''} onChange={e => upd('githubUrl', e.target.value)} />
              </div>
            </div>
          </div>
        </Section>

        {/* LinkedIn Snapshot */}
        <Section
          title="LinkedIn Snapshot"
          action={
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <button
                className="btn-secondary"
                style={{ fontSize: 13 }}
                onClick={() => liFileRef.current?.click()}
                disabled={snapshotParsing}
              >
                <Upload size={14} />
                {snapshotParsing ? 'Reading...' : 'Import Screenshot'}
              </button>
              <input
                ref={liFileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                style={{ display: 'none' }}
                onChange={e => handleSnapshotScreenshot(e.target.files?.[0])}
              />
            </div>
          }
        >
          <div style={{ padding: '8px 12px', borderRadius: 8, background: 'rgba(123,92,250,0.06)', border: '1px solid rgba(123,92,250,0.15)', fontSize: 12, color: 'rgba(123,92,250,0.8)', marginBottom: 16 }}>
            This data gives Claude context for better optimization. Upload a screenshot of your LinkedIn profile page or fill in manually.
          </div>

          {snapshotError && (
            <div style={{ padding: '8px 12px', borderRadius: 8, background: 'rgba(255,68,102,0.1)', border: '1px solid rgba(255,68,102,0.2)', fontSize: 12, color: '#FF4466', marginBottom: 12 }}>
              {snapshotError}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
            {[
              { key: 'connections', label: 'Connections', placeholder: '500+' },
              { key: 'followers', label: 'Followers', placeholder: '320' },
              { key: 'profileViews', label: 'Profile Views (weekly)', placeholder: '45' },
              { key: 'searchAppearances', label: 'Search Appearances (weekly)', placeholder: '12' },
              { key: 'postImpressions', label: 'Post Impressions (weekly)', placeholder: '800' },
              { key: 'recommendationsCount', label: 'Recommendations', placeholder: '3' },
            ].map(({ key, label, placeholder }) => (
              <div key={key}>
                <label style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)', display: 'block', marginBottom: 5 }}>{label}</label>
                <input
                  className="input-dark"
                  style={{ fontSize: 13 }}
                  value={snapshot[key] || ''}
                  onChange={e => updSnapshot(key, e.target.value)}
                  placeholder={placeholder}
                />
              </div>
            ))}
          </div>

          <div style={{ marginBottom: 12 }}>
            <label style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)', display: 'block', marginBottom: 5 }}>Current headline (as shown on LinkedIn)</label>
            <input
              className="input-dark"
              style={{ fontSize: 13 }}
              value={snapshot.headline || ''}
              onChange={e => updSnapshot('headline', e.target.value)}
              placeholder="e.g. Full-Stack Engineer | React · Node.js | Open to EU roles"
            />
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)', display: 'block', marginBottom: 5 }}>Top skills (as shown on LinkedIn)</label>
            <input
              className="input-dark"
              style={{ fontSize: 13 }}
              value={(snapshot.topSkills || []).join(', ')}
              onChange={e => updSnapshot('topSkills', e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
              placeholder="React, TypeScript, Node.js (comma separated)"
            />
          </div>

          <button
            className="btn-secondary"
            style={{ fontSize: 13 }}
            onClick={() => saveSnapshot(snapshot)}
          >
            {snapshotSaved ? <><Check size={13} /> Saved!</> : <><Save size={13} /> Save Snapshot</>}
          </button>
        </Section>

        {/* Content Prefs */}
        <Section title="Content Preferences">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', display: 'block', marginBottom: 10 }}>Focus Themes</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {THEMES.map(theme => {
                  const selected = (local.contentPrefs?.focusThemes || []).includes(theme);
                  return (
                    <button key={theme} onClick={() => {
                      const curr = local.contentPrefs?.focusThemes || [];
                      upd('contentPrefs', { ...local.contentPrefs, focusThemes: selected ? curr.filter(t => t !== theme) : [...curr, theme] });
                    }}
                      style={{ padding: '6px 14px', borderRadius: 999, fontSize: 13, cursor: 'pointer', background: selected ? 'rgba(123,92,250,0.2)' : 'rgba(255,255,255,0.04)', border: `1px solid ${selected ? 'rgba(123,92,250,0.5)' : 'rgba(255,255,255,0.1)'}`, color: selected ? '#7B5CFA' : 'rgba(255,255,255,0.6)', transition: 'all 0.15s' }}>
                      {theme}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </Section>
      </motion.div>
    </div>
  );
}
