import { useState, useEffect, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import AppShell from './components/Layout/AppShell';
import Overview from './components/Overview';
import ProfileOptimizer from './components/Profile/ProfileOptimizer';
import ContentCalendar from './components/Content/ContentCalendar';
import PostStudio from './components/PostStudio/PostStudio';
import EngagementRadar from './components/Engagement/EngagementRadar';
import AnalyticsDashboard from './components/Analytics/AnalyticsDashboard';
import Settings from './components/Settings';
import SetupModal from './components/Onboarding/SetupModal';
import { useProfile } from './hooks/useProfile';
import { useCalendar } from './hooks/useCalendar';
import { useAnalytics } from './hooks/useAnalytics';

export default function App() {
  const { profile, updateProfile, apiKey, setApiKey, setupComplete, completeSetup } = useProfile();
  const { posts, activity, setPosts, updatePost, addPost, deletePost, markPublished, addActivity } = useCalendar();
  const { weeklyData, addWeeklyEntry } = useAnalytics();
  const [activeTab, setActiveTab] = useState('overview');

  // Handle keyboard shortcuts
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'g') {
        e.preventDefault();
        setActiveTab('calendar');
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // Compute stats
  const now = new Date();
  const postsThisMonth = posts.filter(p => {
    if (!p.scheduledDate) return false;
    const d = new Date(p.scheduledDate);
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  }).length;

  const nextPost = (() => {
    const upcoming = posts
      .filter(p => !p.published && p.scheduledDate && new Date(p.scheduledDate) >= now)
      .sort((a, b) => new Date(a.scheduledDate) - new Date(b.scheduledDate));
    if (!upcoming.length) return 'None scheduled';
    const d = new Date(upcoming[0].scheduledDate);
    const diff = Math.ceil((d - now) / 86400000);
    if (diff === 0) return 'Today ' + (upcoming[0].scheduledTime || '8am');
    if (diff === 1) return 'Tomorrow';
    return `In ${diff} days`;
  })();

  const profileScore = (() => {
    let s = 0;
    if (profile.currentHeadline) s += 20;
    if (profile.aboutSection) s += 25;
    if ((profile.experience || []).length >= 1) s += 25;
    const sk = (profile.skills || []).length;
    s += sk >= 10 ? 15 : Math.floor((sk / 10) * 15);
    if (profile.hasFeatured) s += 15;
    return s;
  })();

  const commentsDrafted = parseInt(localStorage.getItem('presence_comments_count') || '0');

  const stats = {
    profileScore,
    postsThisMonth,
    estimatedReach: postsThisMonth * 400,
    commentsDrafted,
    nextPost
  };

  const trackComment = useCallback(() => {
    const n = commentsDrafted + 1;
    localStorage.setItem('presence_comments_count', n.toString());
  }, [commentsDrafted]);

  if (!setupComplete) {
    return (
      <SetupModal
        onComplete={completeSetup}
        updateProfile={updateProfile}
        setApiKey={setApiKey}
      />
    );
  }

  const pageProps = {
    profile, apiKey, updateProfile,
    addActivity
  };

  return (
    <AppShell activeTab={activeTab} onTabChange={setActiveTab} stats={stats}>
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
          style={{ minHeight: '100%' }}
        >
          {activeTab === 'overview' && (
            <Overview
              {...pageProps}
              stats={stats}
              posts={posts}
              activity={activity}
              onTabChange={setActiveTab}
            />
          )}
          {activeTab === 'profile' && (
            <ProfileOptimizer {...pageProps} />
          )}
          {activeTab === 'calendar' && (
            <ContentCalendar
              {...pageProps}
              posts={posts}
              updatePost={updatePost}
              addPost={addPost}
              deletePost={deletePost}
              markPublished={markPublished}
              setPosts={setPosts}
            />
          )}
          {activeTab === 'studio' && (
            <PostStudio
              {...pageProps}
              addPost={addPost}
            />
          )}
          {activeTab === 'engagement' && (
            <EngagementRadar
              {...pageProps}
              addActivity={(type, desc) => { addActivity(type, desc); if (type === 'comment_drafted') trackComment(); }}
            />
          )}
          {activeTab === 'analytics' && (
            <AnalyticsDashboard
              {...pageProps}
              weeklyData={weeklyData}
              addWeeklyEntry={addWeeklyEntry}
            />
          )}
          {activeTab === 'settings' && (
            <Settings
              profile={profile}
              apiKey={apiKey}
              updateProfile={updateProfile}
              setApiKey={setApiKey}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </AppShell>
  );
}
