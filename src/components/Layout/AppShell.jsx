import Sidebar from './Sidebar';
import Header from './Header';

export default function AppShell({ activeTab, onTabChange, stats, children }) {
  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar activeTab={activeTab} onTabChange={onTabChange} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
        <Header stats={stats} />
        <main style={{ flex: 1, overflow: 'auto', position: 'relative' }} className="dot-grid">
          {children}
        </main>
      </div>
    </div>
  );
}
