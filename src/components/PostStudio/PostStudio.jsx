import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Wand2, Copy, Check, RefreshCw, CalendarPlus, ChevronDown, ChevronUp, FileText, Sparkles } from 'lucide-react';
import { generateProjectPost, parseReadme } from '../../lib/claudeApi';

const TONES = [
  { id: 'story', label: 'Story-driven', desc: '"I spent 3 weeks on X and here\'s what happened..."' },
  { id: 'breakdown', label: 'Technical breakdown', desc: 'Walk through how it works, key decisions made' },
  { id: 'hot_take', label: 'Hot take', desc: 'Contrarian angle — what everyone gets wrong about X' },
  { id: 'lesson', label: 'Lesson learned', desc: 'Mistake or surprise you want others to avoid' },
  { id: 'behind_scenes', label: 'Behind the scenes', desc: 'The messy reality of building something' },
];

const TIME_OPTIONS = ['a weekend', 'a few days', '1 week', '2 weeks', '3 weeks', 'a month', 'a few months', 'side project time'];

function PostPreviewPanel({ post, onCopy, copied, onAddToCalendar, onRegenerate, loading }) {
  const fullText = `${post.hook}\n\n${post.body}\n\n${post.cta}\n\n${(post.hashtags || []).join(' ')}`;
  const charCount = fullText.length;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.25 }}
      style={{ display: 'flex', flexDirection: 'column', gap: 0 }}
    >
      <div className="glass-card" style={{ borderRadius: 14, overflow: 'hidden' }}>
        {/* Preview header */}
        <div style={{
          padding: '14px 20px',
          borderBottom: '1px solid rgba(255,255,255,0.07)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 8, height: 8, borderRadius: '50%',
              background: 'linear-gradient(135deg, #7B5CFA, #00E5A0)'
            }} />
            <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Generated Post
            </span>
          </div>
          <span style={{
            fontFamily: 'JetBrains Mono, monospace', fontSize: 11,
            color: charCount > 3000 ? '#FF4466' : 'rgba(255,255,255,0.35)'
          }}>
            {charCount} chars
          </span>
        </div>

        {/* LinkedIn-style preview */}
        <div style={{ padding: 20 }}>
          <div className="linkedin-preview" style={{ borderRadius: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <div style={{
                width: 40, height: 40, borderRadius: '50%',
                background: 'linear-gradient(135deg, #7B5CFA 0%, #00E5A0 100%)',
                flexShrink: 0
              }} />
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.9)' }}>You</div>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>Just now · 🌐</div>
              </div>
            </div>

            <div style={{ fontSize: 14, lineHeight: 1.6, color: 'rgba(255,255,255,0.85)', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
              <span style={{ fontWeight: 500 }}>{post.hook}</span>
              {'\n\n'}
              {post.body}
              {'\n\n'}
              <span style={{ color: '#00E5A0' }}>{post.cta}</span>
              {'\n\n'}
              <span style={{ color: 'rgba(123,92,250,0.8)', fontSize: 13 }}>{(post.hashtags || []).join(' ')}</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div style={{ padding: '0 20px 20px', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn-primary" style={{ flex: 1 }} onClick={onCopy}>
              {copied ? <><Check size={14} /> Copied!</> : <><Copy size={14} /> Copy Post</>}
            </button>
            <button
              className="btn-secondary"
              onClick={onAddToCalendar}
              title="Add to calendar"
              style={{ padding: '10px 14px' }}
            >
              <CalendarPlus size={14} />
            </button>
          </div>
          <button className="btn-secondary" onClick={onRegenerate} disabled={loading} style={{ width: '100%' }}>
            <RefreshCw size={14} style={{ animation: loading ? 'spin 0.8s linear infinite' : 'none' }} />
            {loading ? 'Regenerating...' : 'Regenerate'}
          </button>
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </motion.div>
  );
}

export default function PostStudio({ profile, apiKey, addPost, addActivity }) {
  const [subject, setSubject] = useState('');
  const [timeSpent, setTimeSpent] = useState('');
  const [context, setContext] = useState('');
  const [whatBuilt, setWhatBuilt] = useState('');
  const [keyInsight, setKeyInsight] = useState('');
  const [outcome, setOutcome] = useState('');
  const [tone, setTone] = useState('story');
  const [readme, setReadme] = useState('');
  const [showReadme, setShowReadme] = useState(false);
  const [parsingReadme, setParsingReadme] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [generated, setGenerated] = useState(null);
  const [copied, setCopied] = useState(false);
  const [addedToCalendar, setAddedToCalendar] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const canGenerate = subject.trim() && whatBuilt.trim() && keyInsight.trim();

  const handleParseReadme = async () => {
    if (!readme.trim()) return;
    if (!apiKey) { setError('Add your Claude API key in Settings first.'); return; }
    setParsingReadme(true);
    setError('');
    try {
      const extracted = await parseReadme(readme, apiKey);
      if (extracted.subject && !subject) setSubject(extracted.subject);
      if (extracted.whatBuilt && !whatBuilt) setWhatBuilt(extracted.whatBuilt);
      if (extracted.keyInsight && !keyInsight) setKeyInsight(extracted.keyInsight);
      if (extracted.timeSpent && !timeSpent) setTimeSpent(extracted.timeSpent);
      if (extracted.outcome && !outcome) setOutcome(extracted.outcome);
    } catch (e) {
      setError('Could not parse README: ' + e.message);
    } finally {
      setParsingReadme(false);
    }
  };

  const enrichedProfile = () => {
    try {
      const snap = JSON.parse(localStorage.getItem('presence_li_snapshot') || '{}');
      return Object.keys(snap).length ? { ...profile, linkedInSnapshot: snap } : profile;
    } catch { return profile; }
  };

  const handleGenerate = async () => {
    if (!apiKey) { setError('Add your Claude API key in Settings first.'); return; }
    if (!canGenerate) return;
    setError('');
    setLoading(true);
    try {
      const details = { subject, timeSpent, context, whatBuilt, keyInsight, outcome, tone, readme };
      const result = await generateProjectPost(details, enrichedProfile(), apiKey);
      setGenerated(result);
      addActivity?.('post_drafted', `Generated post about: ${subject}`);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!generated) return;
    const text = `${generated.hook}\n\n${generated.body}\n\n${generated.cta}\n\n${(generated.hashtags || []).join(' ')}`;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    addActivity?.('post_copied', `Copied post: ${generated.hook?.slice(0, 50)}...`);
  };

  const handleAddToCalendar = () => {
    if (!generated || !addPost) return;
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    addPost({
      id: Date.now() + Math.random(),
      type: tone === 'story' ? 'behind_the_scenes' : tone === 'hot_take' ? 'hot_take' : tone === 'lesson' ? 'lesson_learned' : 'project_showcase',
      hook: generated.hook,
      body: generated.body,
      cta: generated.cta,
      hashtags: generated.hashtags,
      scheduledDate: tomorrow.toISOString(),
      scheduledTime: '08:00',
      published: false,
    });
    setAddedToCalendar(true);
    setTimeout(() => setAddedToCalendar(false), 2000);
  };

  const handleRegenerate = async () => {
    if (!generated) return;
    setLoading(true);
    try {
      const details = { subject, timeSpent, context, whatBuilt, keyInsight, outcome, tone };
      const result = await generateProjectPost(details, enrichedProfile(), apiKey);
      setGenerated(result);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 32, maxWidth: 1200, margin: '0 auto' }}>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        {/* Header */}
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 28, fontWeight: 700, marginBottom: 4 }}>Post Studio</h1>
          <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.45)' }}>Turn a project or idea into a post that sounds like you, not a press release.</p>
        </div>

        {error && (
          <div style={{ padding: '10px 16px', borderRadius: 8, background: 'rgba(255,68,102,0.1)', border: '1px solid rgba(255,68,102,0.3)', fontSize: 13, color: '#FF4466', marginBottom: 16 }}>
            {error}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: generated ? '1fr 1fr' : '1fr', gap: 20, alignItems: 'start' }}>
          {/* Form */}
          <div className="glass-card" style={{ borderRadius: 14, padding: 24 }}>
            <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: 18, marginBottom: 20 }}>What do you want to post about?</h3>

            {/* Tone selector */}
            <div style={{ marginBottom: 20 }}>
              <label style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', display: 'block', marginBottom: 10 }}>Post style</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {TONES.map(t => (
                  <button
                    key={t.id}
                    onClick={() => setTone(t.id)}
                    style={{
                      padding: '10px 14px',
                      borderRadius: 8,
                      border: `1px solid ${tone === t.id ? 'rgba(123,92,250,0.5)' : 'rgba(255,255,255,0.08)'}`,
                      background: tone === t.id ? 'rgba(123,92,250,0.12)' : 'rgba(255,255,255,0.02)',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.15s',
                    }}
                  >
                    <div style={{ fontSize: 13, fontWeight: 500, color: tone === t.id ? '#7B5CFA' : 'rgba(255,255,255,0.8)', marginBottom: 2 }}>{t.label}</div>
                    <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', fontFamily: 'JetBrains Mono, monospace' }}>{t.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Subject */}
            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', display: 'block', marginBottom: 6 }}>
                Subject / project <span style={{ color: '#FF4466' }}>*</span>
              </label>
              <input
                className="input-dark"
                value={subject}
                onChange={e => setSubject(e.target.value)}
                placeholder="e.g. Three.js, building a Redis cache layer, refactoring a monolith..."
              />
            </div>

            {/* What was built/learned */}
            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', display: 'block', marginBottom: 6 }}>
                What did you build or learn? <span style={{ color: '#FF4466' }}>*</span>
              </label>
              <textarea
                className="input-dark"
                rows={3}
                value={whatBuilt}
                onChange={e => setWhatBuilt(e.target.value)}
                placeholder="e.g. Built an interactive 3D product viewer with custom shaders and physics. Reduced load time by 60% after switching to instanced meshes."
              />
            </div>

            {/* Key insight */}
            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', display: 'block', marginBottom: 6 }}>
                Key insight or "aha" moment <span style={{ color: '#FF4466' }}>*</span>
              </label>
              <textarea
                className="input-dark"
                rows={2}
                value={keyInsight}
                onChange={e => setKeyInsight(e.target.value)}
                placeholder="e.g. The biggest performance bottleneck wasn't rendering — it was garbage collection from creating objects in the animation loop."
              />
            </div>

            {/* Advanced fields toggle */}
            <button
              onClick={() => setShowAdvanced(v => !v)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.4)', fontSize: 12, fontFamily: 'JetBrains Mono, monospace', display: 'flex', alignItems: 'center', gap: 6, padding: '4px 0', marginBottom: showAdvanced ? 12 : 0 }}
            >
              {showAdvanced ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
              {showAdvanced ? 'Hide details' : 'Add more details (optional)'}
            </button>

            <AnimatePresence>
              {showAdvanced && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  style={{ overflow: 'hidden' }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14, paddingTop: 4, paddingBottom: 4 }}>
                    {/* Time spent */}
                    <div>
                      <label style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', display: 'block', marginBottom: 6 }}>How long did this take?</label>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                        {TIME_OPTIONS.map(t => (
                          <button
                            key={t}
                            onClick={() => setTimeSpent(timeSpent === t ? '' : t)}
                            style={{
                              padding: '4px 10px', borderRadius: 999, fontSize: 12, cursor: 'pointer',
                              background: timeSpent === t ? 'rgba(123,92,250,0.2)' : 'rgba(255,255,255,0.04)',
                              border: `1px solid ${timeSpent === t ? 'rgba(123,92,250,0.4)' : 'rgba(255,255,255,0.1)'}`,
                              color: timeSpent === t ? '#7B5CFA' : 'rgba(255,255,255,0.5)',
                              transition: 'all 0.15s',
                            }}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                      <input
                        className="input-dark"
                        value={timeSpent}
                        onChange={e => setTimeSpent(e.target.value)}
                        placeholder="or type your own..."
                      />
                    </div>

                    {/* Context/trigger */}
                    <div>
                      <label style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', display: 'block', marginBottom: 6 }}>What triggered it?</label>
                      <input
                        className="input-dark"
                        value={context}
                        onChange={e => setContext(e.target.value)}
                        placeholder="e.g. a client asked for a 3D product demo, I was bored on a weekend, a bug in production..."
                      />
                    </div>

                    {/* Outcome */}
                    <div>
                      <label style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', display: 'block', marginBottom: 6 }}>Result or outcome</label>
                      <input
                        className="input-dark"
                        value={outcome}
                        onChange={e => setOutcome(e.target.value)}
                        placeholder="e.g. shipped to production, open sourced it, used it in an interview..."
                      />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              className="btn-primary"
              style={{ width: '100%', marginTop: 20, justifyContent: 'center' }}
              onClick={handleGenerate}
              disabled={loading || !canGenerate}
            >
              {loading ? (
                <>
                  <div style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.2)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                  Writing your post...
                </>
              ) : (
                <><Wand2 size={15} /> {generated ? 'Regenerate' : 'Generate Post'}</>
              )}
            </button>

            {addedToCalendar && (
              <p style={{ textAlign: 'center', fontSize: 13, color: '#00E5A0', marginTop: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                <Check size={13} /> Added to tomorrow's calendar
              </p>
            )}
          </div>

          {/* Output */}
          <AnimatePresence>
            {generated && (
              <PostPreviewPanel
                post={generated}
                onCopy={handleCopy}
                copied={copied}
                onAddToCalendar={handleAddToCalendar}
                onRegenerate={handleRegenerate}
                loading={loading}
              />
            )}
          </AnimatePresence>
        </div>

        {/* Empty state hint */}
        {!generated && !loading && (
          <div style={{ textAlign: 'center', marginTop: 40, color: 'rgba(255,255,255,0.2)', fontSize: 13, fontFamily: 'JetBrains Mono, monospace' }}>
            Fill in the project details above → Claude writes a post that sounds like you
          </div>
        )}
      </motion.div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
