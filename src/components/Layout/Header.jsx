import { motion } from 'framer-motion';

function StatPill({ label, value, accent }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', gap: 2,
      padding: '8px 16px',
      borderRight: '1px solid rgba(255,255,255,0.07)'
    }}>
      <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 18, fontWeight: 500, color: accent || 'rgba(255,255,255,0.92)' }}>{value}</span>
      <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</span>
    </div>
  );
}

export default function Header({ stats }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      style={{
        display: 'flex',
        alignItems: 'center',
        background: 'rgba(255,255,255,0.02)',
        borderBottom: '1px solid rgba(255,255,255,0.07)',
        backdropFilter: 'blur(16px)',
        padding: '0 4px',
        height: 56,
        flexShrink: 0
      }}
    >
      <StatPill label="Profile Score" value={`${stats.profileScore}/100`} accent="#7B5CFA" />
      <StatPill label="Posts This Month" value={stats.postsThisMonth} />
      <StatPill label="Est. Reach" value={stats.estimatedReach.toLocaleString()} accent="#00E5A0" />
      <StatPill label="Comments Drafted" value={stats.commentsDrafted} />
      <StatPill label="Next Post" value={stats.nextPost} accent="#F0C060" />
    </motion.div>
  );
}
