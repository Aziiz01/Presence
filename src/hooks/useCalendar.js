import { useState, useEffect } from 'react';

const STORAGE_KEY = 'presence_calendar';

export function useCalendar() {
  const [posts, setPosts] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch { return []; }
  });

  const [activity, setActivityState] = useState(() => {
    try {
      const stored = localStorage.getItem('presence_activity');
      return stored ? JSON.parse(stored) : [];
    } catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
  }, [posts]);

  useEffect(() => {
    localStorage.setItem('presence_activity', JSON.stringify(activity));
  }, [activity]);

  const addActivity = (type, description) => {
    setActivityState(prev => [{
      id: Date.now(),
      type,
      description,
      timestamp: new Date().toISOString()
    }, ...prev].slice(0, 20));
  };

  const setPosts_bulk = (newPosts) => {
    setPosts(newPosts);
    addActivity('calendar_generated', `Generated ${newPosts.length} posts for the month`);
  };

  const updatePost = (id, updates) => {
    setPosts(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const addPost = (post) => {
    const newPost = { ...post, id: Date.now() };
    setPosts(prev => [...prev, newPost]);
    addActivity('post_created', `Created post: ${post.hook?.slice(0, 40)}...`);
    return newPost;
  };

  const deletePost = (id) => {
    setPosts(prev => prev.filter(p => p.id !== id));
  };

  const markPublished = (id) => {
    updatePost(id, { published: true, publishedAt: new Date().toISOString() });
    const post = posts.find(p => p.id === id);
    if (post) addActivity('post_published', `Published: ${post.hook?.slice(0, 40)}...`);
  };

  const getPostsForMonth = (year, month) => {
    return posts.filter(p => {
      if (!p.scheduledDate) return false;
      const d = new Date(p.scheduledDate);
      return d.getFullYear() === year && d.getMonth() === month;
    });
  };

  const getPostForDay = (year, month, day) => {
    return posts.find(p => {
      if (!p.scheduledDate) return false;
      const d = new Date(p.scheduledDate);
      return d.getFullYear() === year && d.getMonth() === month && d.getDate() === day;
    });
  };

  return {
    posts,
    activity,
    setPosts: setPosts_bulk,
    updatePost,
    addPost,
    deletePost,
    markPublished,
    getPostsForMonth,
    getPostForDay,
    addActivity
  };
}
