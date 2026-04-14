import { motion } from 'framer-motion';
import { LayoutDashboard, Sparkles, CalendarDays, Radar, BarChart3, Settings, Zap, PenLine } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'Profile Optimizer', icon: Sparkles },
  { id: 'calendar', label: 'Content Calendar', icon: CalendarDays },
  { id: 'studio', label: 'Post Studio', icon: PenLine },
  { id: 'engagement', label: 'Engagement Radar', icon: Radar },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
];

export default function Sidebar({ activeTab, onTabChange }) {
  return (
    <aside style={{
      width: 220,
      minWidth: 220,
      height: '100vh',
      background: 'rgba(255,255,255,0.02)',
      borderRight: '1px solid rgba(255,255,255,0.07)',
      display: 'flex',
      flexDirection: 'column',
      padding: '0 12px',
      position: 'sticky',
      top: 0,
      backdropFilter: 'blur(16px)'
    }}>
      {/* Logo */}
      <div style={{ padding: '24px 12px 20px', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: 'linear-gradient(135deg, #7B5CFA, #00E5A0)',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <Zap size={16} color="white" fill="white" />
          </div>
          <div>
            <div style={{ fontFamily: 'Playfair Display, serif', fontWeight: 700, fontSize: 16, color: 'rgba(255,255,255,0.92)', lineHeight: 1.2 }}>Presence</div>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 9, color: 'rgba(255,255,255,0.35)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>LinkedIn OS</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '16px 0', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {NAV_ITEMS.map((item, i) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05, duration: 0.2 }}
              className={`nav-item ${isActive ? 'active' : ''}`}
              onClick={() => onTabChange(item.id)}
              role="button"
              tabIndex={0}
              onKeyDown={e => e.key === 'Enter' && onTabChange(item.id)}
            >
              <Icon size={16} />
              <span>{item.label}</span>
            </motion.div>
          );
        })}
      </nav>

      {/* Settings */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.07)', padding: '12px 0' }}>
        <div
          className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
          onClick={() => onTabChange('settings')}
          role="button"
          tabIndex={0}
          onKeyDown={e => e.key === 'Enter' && onTabChange('settings')}
        >
          <Settings size={16} />
          <span>Settings</span>
        </div>
      </div>
    </aside>
  );
}
