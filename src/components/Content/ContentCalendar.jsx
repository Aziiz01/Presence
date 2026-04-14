import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Copy, ExternalLink, RefreshCw, Check, Trash2, Zap } from 'lucide-react';
import PostCard from './PostCard';
import PostPreview from './PostPreview';
import { generateContentCalendar, regeneratePost } from '../../lib/claudeApi';
import { POST_TYPE_LABELS } from '../../lib/keywords';

const FOCUS_THEMES = ['AI/ML', 'Web Dev', 'Career Growth', 'DevOps', 'Open Source', 'Tutorials', 'System Design', 'Career Tips'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

function LoadingStages() {
  const stages = ['Strategizing your month...', 'Generating post hooks...', 'Writing post bodies...', 'Crafting CTAs...', 'Almost done...'];
  const [stage, setStage] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStage(s => Math.min(s + 1, stages.length - 1)), 2200);
    return () => clearInterval(t);
  }, [stages.length]);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, padding: 32 }}>
      <div style={{ width: 40, height: 40, border: '3px solid rgba(123,92,250,0.2)', borderTopColor: '#7B5CFA', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <p style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>{stages[stage]}</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

export default function ContentCalendar({ profile, apiKey, posts, updatePost, addPost, deletePost, markPublished, setPosts, addActivity }) {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selectedPost, setSelectedPost] = useState(null);
  const [showGenPanel, setShowGenPanel] = useState(false);
  const [selectedThemes, setSelectedThemes] = useState(['Web Dev', 'Career Growth', 'AI/ML']);
  const [loading, setLoading] = useState(false);
  const [regenLoading, setRegenLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [editingPost, setEditingPost] = useState(null);

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const calendarCells = useMemo(() => {
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  }, [year, month, firstDay, daysInMonth]);

  const getPostForDay = (day) => {
    if (!day) return null;
    return posts.find(p => {
      if (!p.scheduledDate) return false;
      const pd = new Date(p.scheduledDate);
      return pd.getFullYear() === year && pd.getMonth() === month && pd.getDate() === day;
    });
  };

  const isToday = (day) => {
    return day && today.getFullYear() === year && today.getMonth() === month && today.getDate() === day;
  };

  const handleGenerate = async () => {
    if (!apiKey) { setError('Add your Claude API key in Settings.'); return; }
    setError(''); setLoading(true);
    try {
      const generated = await generateContentCalendar(profile, selectedThemes, apiKey);
      const now = new Date(year, month, 1);
      const newPosts = generated.map(p => {
        const date = new Date(year, month, p.day);
        return {
          ...p,
          id: Date.now() + Math.random(),
          scheduledDate: date.toISOString(),
          scheduledTime: '08:00',
          published: false
        };
      });
      setPosts(newPosts);
      setShowGenPanel(false);
    } catch (e) {
      setError('Generation failed: ' + e.message);
    } finally { setLoading(false); }
  };

  const handleRegenerate = async () => {
    if (!selectedPost || !apiKey) return;
    setRegenLoading(true);
    try {
      const fresh = await regeneratePost(selectedPost, profile, apiKey);
      const updated = { ...selectedPost, ...fresh };
      updatePost(selectedPost.id, fresh);
      setSelectedPost(updated);
      setEditingPost(updated);
    } catch (e) {
      setError(e.message);
    } finally { setRegenLoading(false); }
  };

  const handleCopy = async () => {
    const post = editingPost || selectedPost;
    if (!post) return;
    const text = `${post.hook}\n\n${post.body}\n\n${post.cta}\n\n${(post.hashtags || []).join(' ')}`;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    addActivity('post_copied', `Copied post: ${post.hook?.slice(0, 40)}...`);
  };

  const handleMarkPublished = (id) => {
    markPublished(id);
    const post = posts.find(p => p.id === id);
    if (post) setSelectedPost({ ...post, published: true });
  };

  const handlePostFieldChange = (field, value) => {
    const updated = { ...(editingPost || selectedPost), [field]: value };
    setEditingPost(updated);
    updatePost(updated.id, { [field]: value });
  };

  const displayPost = editingPost || selectedPost;

  return (
    <div style={{ padding: 32, maxWidth: 1400, margin: '0 auto' }}>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
          <div>
            <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 28, fontWeight: 700, marginBottom: 4 }}>Content Calendar</h1>
            <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.45)' }}>{posts.length} posts scheduled · {posts.filter(p => p.published).length} published</p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn-primary" onClick={() => setShowGenPanel(!showGenPanel)}>
              <Zap size={15} /> Fill My Month
            </button>
          </div>
        </div>

        {error && (
          <div style={{ padding: '10px 16px', borderRadius: 8, background: 'rgba(255,68,102,0.1)', border: '1px solid rgba(255,68,102,0.3)', fontSize: 13, color: '#FF4466', marginBottom: 16 }}>{error}</div>
        )}

        {/* Generate panel */}
        <AnimatePresence>
          {showGenPanel && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              style={{ overflow: 'hidden', marginBottom: 20 }}
            >
              <div className="glass-card" style={{ borderRadius: 14, padding: 24, border: '1px solid rgba(123,92,250,0.25)' }}>
                {loading ? <LoadingStages /> : (
                  <>
                    <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: 18, marginBottom: 16 }}>Generate Your Month</h3>
                    <div style={{ marginBottom: 16 }}>
                      <label style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', display: 'block', marginBottom: 10 }}>Focus themes (select 2-4)</label>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {FOCUS_THEMES.map(theme => (
                          <button
                            key={theme}
                            onClick={() => setSelectedThemes(prev => prev.includes(theme) ? prev.filter(t => t !== theme) : [...prev, theme])}
                            style={{
                              padding: '6px 14px', borderRadius: 999, fontSize: 13, cursor: 'pointer',
                              background: selectedThemes.includes(theme) ? 'rgba(123,92,250,0.2)' : 'rgba(255,255,255,0.04)',
                              border: `1px solid ${selectedThemes.includes(theme) ? 'rgba(123,92,250,0.5)' : 'rgba(255,255,255,0.1)'}`,
                              color: selectedThemes.includes(theme) ? '#7B5CFA' : 'rgba(255,255,255,0.6)',
                              transition: 'all 0.15s'
                            }}
                          >
                            {theme}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 10 }}>
                      <button className="btn-primary" onClick={handleGenerate} disabled={selectedThemes.length === 0}>
                        <Zap size={15} /> Generate {MONTHS[month]} Calendar
                      </button>
                      <button className="btn-ghost" onClick={() => setShowGenPanel(false)}>Cancel</button>
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Calendar + Editor layout */}
        <div style={{ display: 'grid', gridTemplateColumns: selectedPost ? '1fr 380px' : '1fr', gap: 20 }}>
          {/* Calendar */}
          <div>
            <div className="glass-card" style={{ borderRadius: 14, padding: 20 }}>
              {/* Month nav */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                <button className="btn-ghost" onClick={() => { if (month === 0) { setMonth(11); setYear(y => y - 1); } else setMonth(m => m - 1); }}>
                  <ChevronLeft size={16} />
                </button>
                <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 20, fontWeight: 600 }}>
                  {MONTHS[month]} {year}
                </h2>
                <button className="btn-ghost" onClick={() => { if (month === 11) { setMonth(0); setYear(y => y + 1); } else setMonth(m => m + 1); }}>
                  <ChevronRight size={16} />
                </button>
              </div>

              {/* Day headers */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, marginBottom: 8 }}>
                {DAYS.map(d => (
                  <div key={d} style={{ textAlign: 'center', fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', padding: '4px 0' }}>{d}</div>
                ))}
              </div>

              {/* Calendar grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }}>
                {calendarCells.map((day, i) => {
                  const post = day ? getPostForDay(day) : null;
                  const today_ = isToday(day);
                  const isSelected = post && selectedPost && post.id === selectedPost.id;
                  let cls = 'calendar-day';
                  if (!day) return <div key={i} />;
                  if (post?.published) cls += ' published';
                  else if (post) cls += ' has-post';
                  else cls += ' empty-day';
                  if (today_) cls += ' today';
                  if (isSelected) cls += ' selected';

                  return (
                    <div
                      key={i}
                      className={cls}
                      onClick={() => {
                        if (post) {
                          setSelectedPost(post);
                          setEditingPost(post);
                          setShowPreview(false);
                        }
                      }}
                    >
                      <div style={{
                        fontFamily: 'JetBrains Mono, monospace',
                        fontSize: 11,
                        color: today_ ? '#F0C060' : post ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.3)',
                        marginBottom: 2
                      }}>
                        {day}
                      </div>
                      {post && <PostCard post={post} isSelected={isSelected} onClick={() => {}} />}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Legend */}
            <div style={{ display: 'flex', gap: 16, marginTop: 12, padding: '0 4px' }}>
              {[
                { color: 'rgba(123,92,250,0.3)', label: 'Scheduled' },
                { color: 'rgba(0,229,160,0.3)', label: 'Published' },
                { color: '#F0C060', label: 'Today' },
              ].map(l => (
                <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ width: 10, height: 10, borderRadius: 3, background: l.color }} />
                  <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>{l.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Post Editor Panel */}
          <AnimatePresence>
            {selectedPost && displayPost && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.25 }}
              >
                <div className="glass-card" style={{ borderRadius: 14, padding: 20, position: 'sticky', top: 16 }}>
                  {/* Panel header */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                    <span className={`type-badge type-${displayPost.type}`}>{POST_TYPE_LABELS[displayPost.type] || displayPost.type}</span>
                    <div style={{ display: 'flex', gap: 4 }}>
                      {displayPost.published && (
                        <span className="badge" style={{ background: 'rgba(0,229,160,0.12)', color: '#00E5A0', border: '1px solid rgba(0,229,160,0.25)' }}>Published</span>
                      )}
                      <button className="btn-ghost" style={{ padding: '4px 8px' }} onClick={() => { setSelectedPost(null); setEditingPost(null); }}>✕</button>
                    </div>
                  </div>

                  {/* Tab: Edit / Preview */}
                  <div className="tab-row" style={{ marginBottom: 16 }}>
                    <div className={`tab-item ${!showPreview ? 'active' : ''}`} onClick={() => setShowPreview(false)}>Edit</div>
                    <div className={`tab-item ${showPreview ? 'active' : ''}`} onClick={() => setShowPreview(true)}>Preview</div>
                  </div>

                  {showPreview ? (
                    <PostPreview post={displayPost} profile={profile} />
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, maxHeight: 'calc(100vh - 280px)', overflowY: 'auto', paddingRight: 4 }}>
                      <div>
                        <label style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', fontFamily: 'JetBrains Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 6 }}>Hook</label>
                        <textarea className="input-dark" rows={2} value={displayPost.hook || ''} onChange={e => handlePostFieldChange('hook', e.target.value)} style={{ minHeight: 60, fontSize: 14, fontWeight: 500 }} />
                      </div>
                      <div>
                        <label style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', fontFamily: 'JetBrains Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 6 }}>Body</label>
                        <textarea className="input-dark" rows={8} value={displayPost.body || ''} onChange={e => handlePostFieldChange('body', e.target.value)} />
                        <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: 'rgba(255,255,255,0.3)', marginTop: 4 }}>
                          {((displayPost.hook || '').length + (displayPost.body || '').length + (displayPost.cta || '').length)} chars
                        </div>
                      </div>
                      <div>
                        <label style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', fontFamily: 'JetBrains Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 6 }}>CTA</label>
                        <input className="input-dark" value={displayPost.cta || ''} onChange={e => handlePostFieldChange('cta', e.target.value)} placeholder="Call to action..." />
                      </div>
                      <div>
                        <label style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', fontFamily: 'JetBrains Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 6 }}>Hashtags</label>
                        <input
                          className="input-dark"
                          value={(displayPost.hashtags || []).join(' ')}
                          onChange={e => handlePostFieldChange('hashtags', e.target.value.split(' ').filter(Boolean))}
                          placeholder="#webdev #react #career"
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', fontFamily: 'JetBrains Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 6 }}>Scheduled Time</label>
                        <input
                          className="input-dark"
                          type="time"
                          value={displayPost.scheduledTime || '08:00'}
                          onChange={e => handlePostFieldChange('scheduledTime', e.target.value)}
                          style={{ width: 'auto' }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 16, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.07)' }}>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn-primary" style={{ flex: 1 }} onClick={handleCopy}>
                        {copied ? <><Check size={14} /> Copied!</> : <><Copy size={14} /> Copy Post</>}
                      </button>
                      <button className="btn-secondary" onClick={() => window.open('https://www.linkedin.com/feed/', '_blank')} title="Open LinkedIn">
                        <ExternalLink size={14} />
                      </button>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn-secondary" style={{ flex: 1 }} onClick={handleRegenerate} disabled={regenLoading}>
                        <RefreshCw size={14} style={{ animation: regenLoading ? 'spin 0.8s linear infinite' : 'none' }} />
                        {regenLoading ? 'Regenerating...' : 'Regenerate'}
                      </button>
                      {!displayPost.published && (
                        <button
                          onClick={() => handleMarkPublished(displayPost.id)}
                          style={{ flex: 1, padding: '10px 12px', borderRadius: 8, border: '1px solid rgba(0,229,160,0.3)', background: 'rgba(0,229,160,0.08)', color: '#00E5A0', cursor: 'pointer', fontSize: 13, fontWeight: 500, transition: 'all 0.15s', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                        >
                          <Check size={14} /> Mark Published
                        </button>
                      )}
                    </div>
                    <button
                      className="btn-ghost"
                      style={{ color: '#FF4466', fontSize: 12 }}
                      onClick={() => { deletePost(displayPost.id); setSelectedPost(null); setEditingPost(null); }}
                    >
                      <Trash2 size={13} /> Delete post
                    </button>
                  </div>
                </div>
                <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
