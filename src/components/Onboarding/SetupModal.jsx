import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Eye, EyeOff, Zap } from 'lucide-react';
import { testApiKey } from '../../lib/claudeApi';
import CVImport from '../CVImport';

const COUNTRIES = ['Italy', 'Portugal', 'Ireland', 'Netherlands', 'Germany', 'France', 'Spain', 'Remote'];
const THEMES = ['AI/ML', 'Web Dev', 'Career Growth', 'DevOps', 'Open Source', 'Tutorials', 'System Design', 'Career Tips'];
const EDUCATION_LEVELS = ["Bachelor's", "Master's", 'PhD', 'Bootcamp', 'Self-taught'];

function TagInput({ value, onChange, placeholder }) {
  const [input, setInput] = useState('');
  const add = () => {
    const v = input.trim();
    if (v && !value.includes(v)) { onChange([...value, v]); setInput(''); }
  };
  const remove = (v) => onChange(value.filter(x => x !== v));
  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
        {value.map(v => (
          <span key={v} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 10px', borderRadius: 999, background: 'rgba(123,92,250,0.12)', border: '1px solid rgba(123,92,250,0.25)', fontSize: 12, color: '#7B5CFA' }}>
            {v}
            <button onClick={() => remove(v)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', padding: 0, lineHeight: 1, fontSize: 14 }}>×</button>
          </span>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <input
          className="input-dark"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), add())}
          placeholder={placeholder}
        />
        <button className="btn-secondary" style={{ padding: '10px 14px', flexShrink: 0 }} onClick={add}>+</button>
      </div>
    </div>
  );
}

function MultiSelect({ options, value, onChange }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      {options.map(opt => (
        <button
          key={opt}
          onClick={() => onChange(value.includes(opt) ? value.filter(v => v !== opt) : [...value, opt])}
          style={{
            padding: '6px 14px', borderRadius: 999, fontSize: 13, cursor: 'pointer',
            background: value.includes(opt) ? 'rgba(123,92,250,0.2)' : 'rgba(255,255,255,0.04)',
            border: `1px solid ${value.includes(opt) ? 'rgba(123,92,250,0.5)' : 'rgba(255,255,255,0.1)'}`,
            color: value.includes(opt) ? '#7B5CFA' : 'rgba(255,255,255,0.6)',
            transition: 'all 0.15s'
          }}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}

export default function SetupModal({ onComplete, updateProfile, setApiKey: saveApiKey }) {
  const [step, setStep] = useState(1);
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [keyStatus, setKeyStatus] = useState(null);
  const [keyError, setKeyError] = useState('');

  const [profile, setProfile] = useState({
    name: '', currentRole: '', yearsExperience: '', skills: [], targetRoles: [],
    targetCountries: [], visaRequired: true, languages: [], educationLevel: '',
    portfolioUrl: '', githubUrl: '', currentlyEmployed: false
  });

  const [prefs, setPrefs] = useState({
    postingGoal: 'recruiter_visibility', tone: 'confident',
    postFrequency: '2x_week', focusThemes: ['Web Dev', 'Career Growth'], avoidTopics: []
  });

  const update = (k, v) => setProfile(p => ({ ...p, [k]: v }));
  const updatePrefs = (k, v) => setPrefs(p => ({ ...p, [k]: v }));

  // CV import — merge extracted fields into local profile state
  const applyCV = (extracted) => {
    setProfile(prev => ({
      ...prev,
      ...(extracted.name && { name: extracted.name }),
      ...(extracted.currentRole && { currentRole: extracted.currentRole }),
      ...(extracted.yearsExperience && { yearsExperience: String(extracted.yearsExperience) }),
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
    }));
  };

  // Use entered key, or fall back to whatever is already in localStorage
  const activeApiKey = apiKey.trim() || localStorage.getItem('presence_claude_key') || '';

  const testKey = async () => {
    if (!apiKey.trim()) return;
    setTesting(true); setKeyStatus(null); setKeyError('');
    const ok = await testApiKey(apiKey.trim());
    setKeyStatus(ok ? 'ok' : 'err');
    if (!ok) setKeyError('Key appears invalid. Check it and try again.');
    setTesting(false);
  };

  const finish = () => {
    saveApiKey(apiKey.trim());
    updateProfile({ ...profile, yearsExperience: parseInt(profile.yearsExperience) || 0, contentPrefs: prefs });
    onComplete();
  };

  const STEPS = [
    { n: 1, label: 'Your Profile' },
    { n: 2, label: 'Content Prefs' },
    { n: 3, label: 'API Key' }
  ];

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(8,8,16,0.92)',
      backdropFilter: 'blur(20px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24
    }}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        style={{
          width: '100%', maxWidth: 600,
          background: '#0D0D1A',
          border: '1px solid rgba(123,92,250,0.2)',
          borderRadius: 20,
          padding: 40,
          boxShadow: '0 32px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(123,92,250,0.1)',
          maxHeight: '90vh',
          overflowY: 'auto'
        }}
      >
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
          <div style={{ width: 40, height: 40, borderRadius: 10, background: 'linear-gradient(135deg, #7B5CFA, #00E5A0)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Zap size={20} color="white" fill="white" />
          </div>
          <div>
            <div style={{ fontFamily: 'Playfair Display, serif', fontSize: 22, fontWeight: 700 }}>Presence</div>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>LinkedIn Content OS</div>
          </div>
        </div>

        {/* Progress */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 32 }}>
          {STEPS.map(s => (
            <div key={s.n} style={{ flex: 1 }}>
              <div style={{ height: 3, borderRadius: 999, background: step >= s.n ? '#7B5CFA' : 'rgba(255,255,255,0.08)', transition: 'background 0.3s', marginBottom: 6 }} />
              <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: step >= s.n ? '#7B5CFA' : 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                {s.label}
              </div>
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {/* Step 1 */}
          {step === 1 && (
            <motion.div key="s1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
              <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 24, marginBottom: 8 }}>Tell me about you</h2>
              <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.45)', marginBottom: 20 }}>This powers all AI features. You can change this anytime in Settings.</p>

              {/* CV Import — fastest path */}
              <div style={{ marginBottom: 24 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                  <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.07)' }} />
                  <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.1em', whiteSpace: 'nowrap' }}>Import from CV</span>
                  <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.07)' }} />
                </div>
                {!activeApiKey && (
                  <p style={{ fontSize: 12, color: 'rgba(240,192,96,0.8)', marginBottom: 10, padding: '8px 12px', background: 'rgba(240,192,96,0.07)', borderRadius: 8, border: '1px solid rgba(240,192,96,0.2)' }}>
                    Tip: enter your API key on Step 3 first, then come back to use CV import — or fill the form manually now.
                  </p>
                )}
                <CVImport apiKey={activeApiKey} onImport={applyCV} />
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 20, marginBottom: 4 }}>
                  <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.07)' }} />
                  <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.1em', whiteSpace: 'nowrap' }}>Or fill manually</span>
                  <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.07)' }} />
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <div>
                    <label style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', display: 'block', marginBottom: 6 }}>Full Name</label>
                    <input className="input-dark" value={profile.name} onChange={e => update('name', e.target.value)} placeholder="Alex Chen" />
                  </div>
                  <div>
                    <label style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', display: 'block', marginBottom: 6 }}>Current Role / Title</label>
                    <input className="input-dark" value={profile.currentRole} onChange={e => update('currentRole', e.target.value)} placeholder="Full-Stack Developer" />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <div>
                    <label style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', display: 'block', marginBottom: 6 }}>Years of Experience</label>
                    <input className="input-dark" type="number" value={profile.yearsExperience} onChange={e => update('yearsExperience', e.target.value)} placeholder="3" />
                  </div>
                  <div>
                    <label style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', display: 'block', marginBottom: 6 }}>Education Level</label>
                    <select className="input-dark" value={profile.educationLevel} onChange={e => update('educationLevel', e.target.value)} style={{ cursor: 'pointer' }}>
                      <option value="">Select...</option>
                      {EDUCATION_LEVELS.map(e => <option key={e} value={e}>{e}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', display: 'block', marginBottom: 6 }}>Technical Skills</label>
                  <TagInput value={profile.skills} onChange={v => update('skills', v)} placeholder="React, TypeScript, Node.js... (press Enter)" />
                </div>
                <div>
                  <label style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', display: 'block', marginBottom: 6 }}>Target Job Titles</label>
                  <TagInput value={profile.targetRoles} onChange={v => update('targetRoles', v)} placeholder="Senior Frontend Engineer... (press Enter)" />
                </div>
                <div>
                  <label style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', display: 'block', marginBottom: 10 }}>Target Countries</label>
                  <MultiSelect options={COUNTRIES} value={profile.targetCountries} onChange={v => update('targetCountries', v)} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <div>
                    <label style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', display: 'block', marginBottom: 6 }}>Portfolio URL</label>
                    <input className="input-dark" value={profile.portfolioUrl} onChange={e => update('portfolioUrl', e.target.value)} placeholder="https://yoursite.com" />
                  </div>
                  <div>
                    <label style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', display: 'block', marginBottom: 6 }}>GitHub URL</label>
                    <input className="input-dark" value={profile.githubUrl} onChange={e => update('githubUrl', e.target.value)} placeholder="https://github.com/you" />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 20 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 14 }}>
                    <input type="checkbox" checked={profile.visaRequired} onChange={e => update('visaRequired', e.target.checked)} style={{ accentColor: '#7B5CFA', width: 16, height: 16 }} />
                    <span style={{ color: 'rgba(255,255,255,0.7)' }}>Visa / Work Permit Required</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 14 }}>
                    <input type="checkbox" checked={profile.currentlyEmployed} onChange={e => update('currentlyEmployed', e.target.checked)} style={{ accentColor: '#7B5CFA', width: 16, height: 16 }} />
                    <span style={{ color: 'rgba(255,255,255,0.7)' }}>Currently Employed</span>
                  </label>
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 2 */}
          {step === 2 && (
            <motion.div key="s2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
              <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 24, marginBottom: 8 }}>Content Strategy</h2>
              <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.45)', marginBottom: 24 }}>This shapes how Claude writes posts for you.</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
                <div>
                  <label style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', display: 'block', marginBottom: 10 }}>Posting Goal</label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {[
                      { id: 'recruiter_visibility', label: 'Recruiter Visibility', desc: 'Attract EU tech recruiters and get hired faster' },
                      { id: 'thought_leadership', label: 'Thought Leadership', desc: 'Build authority in your technical niche' },
                      { id: 'networking', label: 'Networking', desc: 'Connect with peers and grow your professional network' }
                    ].map(opt => (
                      <div
                        key={opt.id}
                        onClick={() => updatePrefs('postingGoal', opt.id)}
                        style={{
                          padding: '12px 16px', borderRadius: 10, cursor: 'pointer',
                          background: prefs.postingGoal === opt.id ? 'rgba(123,92,250,0.1)' : 'rgba(255,255,255,0.03)',
                          border: `1px solid ${prefs.postingGoal === opt.id ? 'rgba(123,92,250,0.4)' : 'rgba(255,255,255,0.08)'}`,
                          transition: 'all 0.15s', display: 'flex', alignItems: 'center', gap: 12
                        }}
                      >
                        <div style={{ width: 18, height: 18, borderRadius: '50%', border: `2px solid ${prefs.postingGoal === opt.id ? '#7B5CFA' : 'rgba(255,255,255,0.2)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          {prefs.postingGoal === opt.id && <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#7B5CFA' }} />}
                        </div>
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 500 }}>{opt.label}</div>
                          <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>{opt.desc}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', display: 'block', marginBottom: 10 }}>Writing Tone</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {['confident', 'professional', 'casual'].map(t => (
                      <button key={t} onClick={() => updatePrefs('tone', t)}
                        style={{ flex: 1, padding: '8px 14px', borderRadius: 8, fontSize: 13, cursor: 'pointer', background: prefs.tone === t ? 'rgba(123,92,250,0.15)' : 'rgba(255,255,255,0.04)', border: `1px solid ${prefs.tone === t ? 'rgba(123,92,250,0.4)' : 'rgba(255,255,255,0.08)'}`, color: prefs.tone === t ? '#7B5CFA' : 'rgba(255,255,255,0.6)', transition: 'all 0.15s', textTransform: 'capitalize' }}>
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', display: 'block', marginBottom: 10 }}>Post Frequency</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {[['1x_week', '1x / week'], ['2x_week', '2x / week'], ['3x_week', '3x / week']].map(([id, label]) => (
                      <button key={id} onClick={() => updatePrefs('postFrequency', id)}
                        style={{ flex: 1, padding: '8px 14px', borderRadius: 8, fontSize: 13, cursor: 'pointer', background: prefs.postFrequency === id ? 'rgba(123,92,250,0.15)' : 'rgba(255,255,255,0.04)', border: `1px solid ${prefs.postFrequency === id ? 'rgba(123,92,250,0.4)' : 'rgba(255,255,255,0.08)'}`, color: prefs.postFrequency === id ? '#7B5CFA' : 'rgba(255,255,255,0.6)', transition: 'all 0.15s' }}>
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', display: 'block', marginBottom: 10 }}>Focus Themes</label>
                  <MultiSelect options={THEMES} value={prefs.focusThemes} onChange={v => updatePrefs('focusThemes', v)} />
                </div>
                <div>
                  <label style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', display: 'block', marginBottom: 6 }}>Topics to Avoid</label>
                  <TagInput value={prefs.avoidTopics} onChange={v => updatePrefs('avoidTopics', v)} placeholder="Politics, religion... (press Enter)" />
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 3 */}
          {step === 3 && (
            <motion.div key="s3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
              <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 24, marginBottom: 8 }}>Claude API Key</h2>
              <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.45)', marginBottom: 8 }}>Stored in your browser only. Never sent anywhere except Anthropic's API.</p>
              <div style={{ padding: '10px 14px', borderRadius: 8, background: 'rgba(0,229,160,0.06)', border: '1px solid rgba(0,229,160,0.15)', fontSize: 12, color: 'rgba(0,229,160,0.8)', marginBottom: 24 }}>
                Get your key at console.anthropic.com/api-keys
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ position: 'relative' }}>
                  <input
                    className="input-dark"
                    type={showKey ? 'text' : 'password'}
                    value={apiKey}
                    onChange={e => { setApiKey(e.target.value); setKeyStatus(null); }}
                    placeholder="sk-ant-api03-..."
                    style={{ paddingRight: 44 }}
                  />
                  <button
                    onClick={() => setShowKey(!showKey)}
                    style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.4)', padding: 4 }}
                  >
                    {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <button className="btn-secondary" style={{ fontSize: 13 }} onClick={testKey} disabled={testing || !apiKey.trim()}>
                    {testing ? 'Testing...' : 'Test Key'}
                  </button>
                  {keyStatus === 'ok' && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#00E5A0' }}>
                      <Check size={15} /> Valid key — ready to go!
                    </span>
                  )}
                  {keyStatus === 'err' && <span style={{ fontSize: 13, color: '#FF4466' }}>{keyError}</span>}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 32 }}>
          {step > 1 ? (
            <button className="btn-ghost" onClick={() => setStep(s => s - 1)}>← Back</button>
          ) : <div />}
          {step < 3 ? (
            <button className="btn-primary" onClick={() => setStep(s => s + 1)}>
              Continue →
            </button>
          ) : (
            <button
              className="btn-primary"
              onClick={finish}
              style={{ background: 'linear-gradient(135deg, #7B5CFA, #00E5A0)' }}
            >
              <Zap size={15} /> Launch Presence
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
