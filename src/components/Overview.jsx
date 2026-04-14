import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, CalendarDays, MessageSquare, TrendingUp, Clock, ChevronRight, Zap } from 'lucide-react';

function AnimatedNumber({ value, suffix = '' }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const numVal = typeof value === 'number' ? value : parseFloat(value) || 0;
    let start = 0;
    const end = numVal;
    if (end === 0) { setDisplay(0); return; }
    const duration = 800;
    const step = end / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= end) { setDisplay(end); clearInterval(timer); }
      else setDisplay(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [value]);
  return <span>{display.toLocaleString()}{suffix}</span>;
}

function ProfileRing({ score }) {
  const r = 28;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  return (
    <svg width="72" height="72" style={{ flexShrink: 0 }}>
      <circle cx="36" cy="36" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="5" />
      <circle
        cx="36" cy="36" r={r} fill="none"
        stroke="#7B5CFA" strokeWidth="5"
        strokeDasharray={circ}
        strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transform: 'rotate(-90deg)', transformOrigin: '36px 36px', transition: 'stroke-dashoffset 1s ease' }}
      />
      <text x="36" y="40" textAnchor="middle" fill="rgba(255,255,255,0.92)" fontSize="14" fontWeight="600" fontFamily="JetBrains Mono, monospace">{score}</text>
    </svg>
  );
}

function WeekStrip({ posts, onDayClick }) {
  const today = new Date();
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    return d;
  });
  const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div style={{ display: 'flex', gap: 8 }}>
      {days.map((d, i) => {
        const hasPost = posts.some(p => {
          if (!p.scheduledDate) return false;
          const pd = new Date(p.scheduledDate);
          return pd.toDateString() === d.toDateString();
        });
        const isToday = d.toDateString() === today.toDateString();
        return (
          <motion.div
            key={i}
            whileHover={{ scale: 1.05, y: -2 }}
            onClick={() => onDayClick(d)}
            style={{
              flex: 1, borderRadius: 10, padding: '10px 6px',
              background: isToday ? 'rgba(123,92,250,0.12)' : 'rgba(255,255,255,0.03)',
              border: `1px solid ${isToday ? 'rgba(123,92,250,0.4)' : hasPost ? 'rgba(123,92,250,0.25)' : 'rgba(255,255,255,0.07)'}`,
              cursor: 'pointer', textAlign: 'center'
            }}
          >
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', marginBottom: 4 }}>{DAY_NAMES[d.getDay()]}</div>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 16, fontWeight: 600, color: isToday ? '#7B5CFA' : 'rgba(255,255,255,0.85)' }}>{d.getDate()}</div>
            {hasPost && <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#7B5CFA', margin: '4px auto 0' }} />}
          </motion.div>
        );
      })}
    </div>
  );
}

const ACTIVITY_COLORS = {
  calendar_generated: '#7B5CFA',
  post_created: '#7B5CFA',
  post_published: '#00E5A0',
  profile_updated: '#F0C060',
  comment_drafted: '#60A5FA',
  default: 'rgba(255,255,255,0.35)'
};

function timeAgo(isoString) {
  const diff = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function Overview({ profile, stats, posts, activity, onTabChange }) {
  const container = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };
  const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.3 } } };

  return (
    <div style={{ padding: 32, maxWidth: 1200, margin: '0 auto' }}>
      <motion.div variants={container} initial="hidden" animate="show">
        {/* Greeting */}
        <motion.div variants={item} style={{ marginBottom: 32 }}>
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 32, fontWeight: 700, color: 'rgba(255,255,255,0.92)', marginBottom: 6 }}>
            Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}{profile.name ? `, ${profile.name.split(' ')[0]}` : ''}.
          </h1>
          <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.45)', fontFamily: 'JetBrains Mono, monospace' }}>
            {new Date().toLocaleDateString('en-GB', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </motion.div>

        {/* Stats Row */}
        <motion.div variants={item} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 32 }}>
          {/* Profile Score */}
          <div className="stat-card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <ProfileRing score={stats.profileScore} />
            <div>
              <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)', marginBottom: 4 }}>Profile Score</div>
              <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 22, fontWeight: 600, color: '#7B5CFA' }}>
                <AnimatedNumber value={stats.profileScore} />/100
              </div>
            </div>
          </div>

          <div className="stat-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <CalendarDays size={16} color="#7B5CFA" />
              <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)', fontFamily: 'JetBrains Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Posts This Month</span>
            </div>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 28, fontWeight: 600 }}>
              <AnimatedNumber value={stats.postsThisMonth} />
            </div>
          </div>

          <div className="stat-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <TrendingUp size={16} color="#00E5A0" />
              <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)', fontFamily: 'JetBrains Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Est. Reach</span>
            </div>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 28, fontWeight: 600, color: '#00E5A0' }}>
              <AnimatedNumber value={stats.estimatedReach} />
            </div>
          </div>

          <div className="stat-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <MessageSquare size={16} color="#60A5FA" />
              <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)', fontFamily: 'JetBrains Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Comments Drafted</span>
            </div>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 28, fontWeight: 600, color: '#60A5FA' }}>
              <AnimatedNumber value={stats.commentsDrafted} />
            </div>
          </div>

          <div className="stat-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <Clock size={16} color="#F0C060" />
              <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)', fontFamily: 'JetBrains Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Next Post</span>
            </div>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 16, fontWeight: 600, color: '#F0C060' }}>{stats.nextPost}</div>
          </div>
        </motion.div>

        {/* Week strip + Quick Actions */}
        <motion.div variants={item} style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20, marginBottom: 32 }}>
          {/* Week strip */}
          <div className="glass-card" style={{ borderRadius: 14, padding: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <h3 style={{ fontSize: 14, fontWeight: 600, color: 'rgba(255,255,255,0.7)' }}>This Week</h3>
              <button className="btn-ghost" style={{ fontSize: 12, padding: '4px 10px' }} onClick={() => onTabChange('calendar')}>
                Full Calendar <ChevronRight size={12} />
              </button>
            </div>
            <WeekStrip posts={posts} onDayClick={() => onTabChange('calendar')} />
          </div>

          {/* Quick Actions */}
          <div className="glass-card" style={{ borderRadius: 14, padding: 20 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, color: 'rgba(255,255,255,0.7)', marginBottom: 14 }}>Quick Actions</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <motion.button
                whileHover={{ scale: 1.02, x: 4 }}
                className="btn-primary"
                style={{ width: '100%', justifyContent: 'flex-start' }}
                onClick={() => onTabChange('calendar')}
              >
                <CalendarDays size={16} /> Generate This Week's Posts
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02, x: 4 }}
                className="btn-secondary"
                style={{ width: '100%', justifyContent: 'flex-start' }}
                onClick={() => onTabChange('profile')}
              >
                <Sparkles size={16} /> Optimize My Profile
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02, x: 4 }}
                className="btn-secondary"
                style={{ width: '100%', justifyContent: 'flex-start' }}
                onClick={() => onTabChange('engagement')}
              >
                <MessageSquare size={16} /> Draft a Comment
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Activity Feed */}
        <motion.div variants={item} className="glass-card" style={{ borderRadius: 14, padding: 20 }}>
          <h3 style={{ fontSize: 14, fontWeight: 600, color: 'rgba(255,255,255,0.7)', marginBottom: 16 }}>Recent Activity</h3>
          {activity.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon"><Zap size={22} /></div>
              <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)' }}>No activity yet. Start by optimizing your profile or generating posts.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {activity.slice(0, 10).map((act, i) => (
                <motion.div
                  key={act.id || i}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '12px 0',
                    borderBottom: i < Math.min(activity.length, 10) - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none'
                  }}
                >
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: ACTIVITY_COLORS[act.type] || ACTIVITY_COLORS.default, flexShrink: 0 }} />
                  <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', flex: 1 }}>{act.description}</span>
                  <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: 'rgba(255,255,255,0.3)', flexShrink: 0 }}>{timeAgo(act.timestamp)}</span>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}
