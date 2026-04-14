export default function PostPreview({ post, profile }) {
  const initials = (profile?.name || 'You').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  const formatted = post?.body?.replace(/\n/g, '<br/>') || '';

  return (
    <div className="linkedin-preview">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
        <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'linear-gradient(135deg, #7B5CFA, #00E5A0)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 15, flexShrink: 0 }}>
          {initials}
        </div>
        <div>
          <div style={{ fontWeight: 600, fontSize: 14 }}>{profile?.name || 'Your Name'}</div>
          <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', lineHeight: 1.3 }}>{profile?.currentRole || 'Software Engineer'}</div>
          <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>1st • Just now</div>
        </div>
      </div>
      <div style={{ fontSize: 14, lineHeight: 1.7, color: 'rgba(255,255,255,0.88)', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
        <span style={{ fontWeight: 600 }}>{post?.hook}</span>
        {post?.body && '\n\n' + post.body}
        {post?.cta && '\n\n' + post.cta}
      </div>
      {post?.hashtags?.length > 0 && (
        <div style={{ marginTop: 10, fontSize: 13, color: '#70B5F9' }}>
          {post.hashtags.join(' ')}
        </div>
      )}
    </div>
  );
}
