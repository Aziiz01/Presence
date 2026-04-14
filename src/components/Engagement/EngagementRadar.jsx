import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Check, MessageSquare, ExternalLink, Plus, Trash2, Bell } from 'lucide-react';
import { draftComments } from '../../lib/claudeApi';

function timeAgo(iso) {
  const d = Date.now() - new Date(iso).getTime();
  const days = Math.floor(d / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  return `${days}d ago`;
}

function daysUntilReminder(commentedAt) {
  if (!commentedAt) return null;
  const diff = 7 - Math.floor((Date.now() - new Date(commentedAt).getTime()) / 86400000);
  return Math.max(0, diff);
}

function CommentCard({ type, text, onSelect, isSelected, onEdit }) {
  const [copied, setCopied] = useState(false);
  const [localText, setLocalText] = useState(text);
  const [editing, setEditing] = useState(false);

  const labels = { insight: 'Insight', question: 'Question', agree_extend: 'Agree + Extend' };
  const colors = { insight: '#7B5CFA', question: '#00E5A0', agree_extend: '#F0C060' };

  const copy = async () => {
    await navigator.clipboard.writeText(localText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`comment-card ${isSelected ? 'selected' : ''}`}
      onClick={onSelect}
      style={{ cursor: 'default' }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <span className="badge" style={{ background: `${colors[type]}18`, color: colors[type], border: `1px solid ${colors[type]}35` }}>
          {labels[type]}
        </span>
        <div style={{ display: 'flex', gap: 4 }}>
          <button className="btn-ghost" style={{ fontSize: 12, padding: '3px 8px' }} onClick={e => { e.stopPropagation(); setEditing(!editing); }}>
            {editing ? 'Done' : 'Edit'}
          </button>
          <button className="btn-ghost" style={{ fontSize: 12, padding: '3px 8px' }} onClick={e => { e.stopPropagation(); copy(); }}>
            {copied ? <><Check size={12} style={{ color: '#00E5A0' }} /> Copied</> : <><Copy size={12} /> Copy</>}
          </button>
        </div>
      </div>
      {editing ? (
        <textarea
          className="input-dark"
          value={localText}
          onChange={e => { setLocalText(e.target.value); onEdit(e.target.value); }}
          rows={4}
          onClick={e => e.stopPropagation()}
          style={{ minHeight: 80, fontSize: 13 }}
        />
      ) : (
        <p style={{ fontSize: 13, lineHeight: 1.7, color: 'rgba(255,255,255,0.82)', whiteSpace: 'pre-wrap' }}>{localText}</p>
      )}
      <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: 'rgba(255,255,255,0.25)', marginTop: 8 }}>
        {localText.length} chars
      </div>
    </motion.div>
  );
}

export default function EngagementRadar({ profile, apiKey, addActivity }) {
  const [postText, setPostText] = useState('');
  const [postAuthor, setPostAuthor] = useState('');
  const [comments, setComments] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showWhyWorks, setShowWhyWorks] = useState(false);

  const [targets, setTargets] = useState(() => {
    try { return JSON.parse(localStorage.getItem('presence_targets') || '[]'); }
    catch { return []; }
  });
  const [newTarget, setNewTarget] = useState({ name: '', company: '', url: '' });
  const [showAddTarget, setShowAddTarget] = useState(false);

  const saveTargets = (t) => {
    setTargets(t);
    localStorage.setItem('presence_targets', JSON.stringify(t));
  };

  const draft = async () => {
    if (!apiKey) { setError('Add your Claude API key in Settings.'); return; }
    if (!postText.trim()) { setError('Paste the LinkedIn post first.'); return; }
    setError(''); setLoading(true); setComments(null);
    try {
      const result = await draftComments(postText, postAuthor, profile, apiKey);
      setComments(result);
      if (addActivity) addActivity('comment_drafted', `Drafted comments for post by ${postAuthor || 'unknown'}`);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  const addTarget = () => {
    if (!newTarget.name.trim()) return;
    const updated = [...targets, { id: Date.now(), ...newTarget, commented: false, commentedAt: null }];
    saveTargets(updated);
    setNewTarget({ name: '', company: '', url: '' });
    setShowAddTarget(false);
  };

  const markCommented = (id) => {
    saveTargets(targets.map(t => t.id === id ? { ...t, commented: true, commentedAt: new Date().toISOString() } : t));
  };

  const removeTarget = (id) => saveTargets(targets.filter(t => t.id !== id));

  return (
    <div style={{ padding: 32, maxWidth: 1100, margin: '0 auto' }}>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 28, fontWeight: 700, marginBottom: 6 }}>Engagement Radar</h1>
        <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.45)', marginBottom: 28 }}>Turn other people's posts into relationship-building opportunities.</p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
          {/* Left: Input */}
          <div>
            <div className="glass-card" style={{ borderRadius: 14, padding: 24 }}>
              <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: 18, marginBottom: 20 }}>Draft Comments</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <label style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', display: 'block', marginBottom: 6 }}>
                    Post Author (optional)
                  </label>
                  <input
                    className="input-dark"
                    value={postAuthor}
                    onChange={e => setPostAuthor(e.target.value)}
                    placeholder="e.g. Sarah Chen, Engineering Manager at Spotify"
                  />
                </div>
                <div>
                  <label style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', display: 'block', marginBottom: 6 }}>
                    Paste the LinkedIn post
                  </label>
                  <textarea
                    className="input-dark"
                    rows={9}
                    value={postText}
                    onChange={e => setPostText(e.target.value)}
                    placeholder={"Paste the full LinkedIn post content here...\n\nThe more context you give, the more relevant your comments will be."}
                    style={{ minHeight: 200 }}
                  />
                </div>
                {error && <p style={{ fontSize: 12, color: '#FF4466' }}>{error}</p>}
                <button className="btn-primary" onClick={draft} disabled={loading || !postText.trim()}>
                  {loading ? (
                    <>
                      <span style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.6s linear infinite' }} />
                      Drafting comments...
                    </>
                  ) : (
                    <><MessageSquare size={15} /> Draft 3 Comments</>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Right: Comments */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {!comments && !loading && (
              <div className="glass-card" style={{ borderRadius: 14, padding: 24 }}>
                <div className="empty-state">
                  <div className="empty-state-icon"><MessageSquare size={22} /></div>
                  <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.45)', fontWeight: 500 }}>3 comment variants will appear here</p>
                  <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.3)' }}>Paste a post and click Draft to generate Insight, Question, and Agree+Extend styles.</p>
                </div>
              </div>
            )}

            {loading && (
              <div className="glass-card" style={{ borderRadius: 14, padding: 24 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {[...Array(3)].map((_, i) => (
                    <div key={i}>
                      <div className="shimmer" style={{ height: 20, width: 80, borderRadius: 999, marginBottom: 8 }} />
                      <div className="shimmer" style={{ height: 14, borderRadius: 4, marginBottom: 4 }} />
                      <div className="shimmer" style={{ height: 14, borderRadius: 4, width: '80%' }} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {comments && (
              <>
                {Object.entries(comments).map(([type, text], i) => (
                  <motion.div key={type} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                    <CommentCard
                      type={type}
                      text={text}
                      onSelect={() => {}}
                      isSelected={false}
                      onEdit={(newText) => setComments(prev => ({ ...prev, [type]: newText }))}
                    />
                  </motion.div>
                ))}

                {/* Why this works */}
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
                  <button
                    className="btn-ghost"
                    style={{ fontSize: 12, width: '100%', justifyContent: 'center', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 8 }}
                    onClick={() => setShowWhyWorks(!showWhyWorks)}
                  >
                    {showWhyWorks ? '↑ Hide' : '↓ Why these work'}
                  </button>
                  <AnimatePresence>
                    {showWhyWorks && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        style={{ overflow: 'hidden' }}
                      >
                        <div style={{ padding: 16, marginTop: 8, borderRadius: 10, background: 'rgba(123,92,250,0.06)', border: '1px solid rgba(123,92,250,0.15)', fontSize: 13, color: 'rgba(255,255,255,0.6)', lineHeight: 1.7 }}>
                          <p><strong style={{ color: '#7B5CFA' }}>Insight:</strong> Demonstrates domain expertise without self-promotion. Recruiters who see this in their feed get context on your technical depth.</p>
                          <p style={{ marginTop: 8 }}><strong style={{ color: '#00E5A0' }}>Question:</strong> Invites a reply, which increases your visibility in the thread and signals intellectual curiosity.</p>
                          <p style={{ marginTop: 8 }}><strong style={{ color: '#F0C060' }}>Agree + Extend:</strong> The most relationship-building — you affirm the author and add value, making them want to engage back.</p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              </>
            )}
          </div>
        </div>

        {/* Target Recruiter List */}
        <div className="glass-card" style={{ borderRadius: 14, padding: 24, marginTop: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
            <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: 18 }}>Target Engagement List</h3>
            <button className="btn-secondary" style={{ fontSize: 13 }} onClick={() => setShowAddTarget(!showAddTarget)}>
              <Plus size={14} /> Add Target
            </button>
          </div>

          <AnimatePresence>
            {showAddTarget && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                style={{ overflow: 'hidden', marginBottom: 16 }}
              >
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: 10, padding: 16, borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
                  <input className="input-dark" placeholder="Name" value={newTarget.name} onChange={e => setNewTarget(p => ({ ...p, name: e.target.value }))} />
                  <input className="input-dark" placeholder="Company" value={newTarget.company} onChange={e => setNewTarget(p => ({ ...p, company: e.target.value }))} />
                  <input className="input-dark" placeholder="LinkedIn URL" value={newTarget.url} onChange={e => setNewTarget(p => ({ ...p, url: e.target.value }))} />
                  <button className="btn-primary" onClick={addTarget} style={{ height: 42 }}>Add</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {targets.length === 0 ? (
            <div className="empty-state" style={{ padding: 24 }}>
              <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.35)' }}>Add recruiters and hiring managers to engage with regularly. Get reminded every 7 days.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {targets.map((target, i) => {
                const reminder = target.commentedAt ? daysUntilReminder(target.commentedAt) : null;
                const needsEngagement = !target.commentedAt || reminder === 0;
                return (
                  <div
                    key={target.id}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0',
                      borderBottom: i < targets.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none'
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 500, color: 'rgba(255,255,255,0.85)' }}>{target.name}</div>
                      <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>{target.company}</div>
                    </div>
                    {needsEngagement && (
                      <span className="badge" style={{ background: 'rgba(255,68,102,0.1)', color: '#FF4466', border: '1px solid rgba(255,68,102,0.25)' }}>
                        {target.commentedAt ? 'Engage Now' : 'Not Engaged Yet'}
                      </span>
                    )}
                    {!needsEngagement && reminder !== null && (
                      <span className="badge" style={{ background: 'rgba(240,192,96,0.1)', color: '#F0C060', border: '1px solid rgba(240,192,96,0.25)' }}>
                        <Bell size={9} style={{ marginRight: 3 }} />in {reminder}d
                      </span>
                    )}
                    {target.commentedAt && (
                      <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: 'rgba(255,255,255,0.3)' }}>{timeAgo(target.commentedAt)}</span>
                    )}
                    <div style={{ display: 'flex', gap: 6 }}>
                      {target.url && (
                        <button className="btn-ghost" style={{ padding: '4px 8px' }} onClick={() => window.open(target.url, '_blank')} title="Open profile">
                          <ExternalLink size={13} />
                        </button>
                      )}
                      <button
                        className="btn-ghost"
                        style={{ fontSize: 12, padding: '4px 8px', color: '#00E5A0' }}
                        onClick={() => markCommented(target.id)}
                      >
                        <Check size={13} /> Done
                      </button>
                      <button className="btn-ghost" style={{ padding: '4px 8px', color: '#FF4466' }} onClick={() => removeTarget(target.id)}>
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </motion.div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
