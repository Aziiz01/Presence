import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Plus } from 'lucide-react';
import { EU_TECH_RECRUITER_KEYWORDS } from '../../lib/keywords';
import { suggestKeywordIntegration } from '../../lib/claudeApi';

export default function KeywordAnalyzer({ profile, apiKey }) {
  const [suggestion, setSuggestion] = useState(null);
  const [loadingKw, setLoadingKw] = useState(null);

  const userSkillsLower = (profile.skills || []).map(s => s.toLowerCase());
  const allKeywords = Object.entries(EU_TECH_RECRUITER_KEYWORDS);

  const hasKeyword = (kw) => userSkillsLower.some(s => s.includes(kw.toLowerCase()));

  const handleMissingClick = async (kw) => {
    if (!apiKey) { setSuggestion({ kw, text: 'Add your API key in Settings to get integration suggestions.' }); return; }
    setLoadingKw(kw);
    try {
      const text = await suggestKeywordIntegration(kw, 'profile', profile, apiKey);
      setSuggestion({ kw, text });
    } catch (e) {
      setSuggestion({ kw, text: 'Could not generate suggestion. Check your API key.' });
    } finally { setLoadingKw(null); }
  };

  return (
    <div>
      <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: 18, marginBottom: 20, color: 'rgba(255,255,255,0.85)' }}>Recruiter Keyword Coverage</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {allKeywords.map(([category, keywords]) => (
          <div key={category}>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>{category}</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {keywords.map(kw => {
                const has = hasKeyword(kw);
                return (
                  <motion.button
                    key={kw}
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.97 }}
                    className={`keyword-pill ${has ? 'has' : 'missing'}`}
                    onClick={() => !has && handleMissingClick(kw)}
                    disabled={has || loadingKw === kw}
                    title={has ? 'You have this keyword' : 'Click for integration tip'}
                  >
                    {has ? <Check size={10} /> : loadingKw === kw ? (
                      <span style={{ width: 10, height: 10, border: '1.5px solid currentColor', borderTopColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.6s linear infinite' }} />
                    ) : <Plus size={10} />}
                    {kw}
                  </motion.button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <AnimatePresence>
        {suggestion && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            style={{
              marginTop: 20, padding: 16, borderRadius: 10,
              background: 'rgba(123,92,250,0.08)',
              border: '1px solid rgba(123,92,250,0.25)'
            }}
          >
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#7B5CFA', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.08em' }}>How to add "{suggestion.kw}"</div>
            <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.75)', lineHeight: 1.6 }}>{suggestion.text}</p>
            <button className="btn-ghost" style={{ marginTop: 8, fontSize: 12 }} onClick={() => setSuggestion(null)}>Dismiss</button>
          </motion.div>
        )}
      </AnimatePresence>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
