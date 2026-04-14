import { motion } from 'framer-motion';
import { POST_TYPE_LABELS } from '../../lib/keywords';

export default function PostCard({ post, isSelected, onClick }) {
  const typeCls = `type-${post.type}`;

  return (
    <motion.div
      whileHover={{ y: -2 }}
      onClick={onClick}
      style={{
        padding: '8px 6px',
        borderRadius: 6,
        cursor: 'pointer',
        background: isSelected ? 'rgba(123,92,250,0.15)' : 'transparent'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 3 }}>
        <span className={`type-badge ${typeCls}`} style={{ fontSize: 9 }}>
          {(POST_TYPE_LABELS[post.type] || post.type).split(' ')[0]}
        </span>
        {post.published && (
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#00E5A0', display: 'inline-block' }} />
        )}
      </div>
      <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.75)', lineHeight: 1.4, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
        {post.hook}
      </p>
      {post.scheduledTime && (
        <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 9, color: 'rgba(255,255,255,0.35)', marginTop: 3 }}>{post.scheduledTime}</div>
      )}
    </motion.div>
  );
}
