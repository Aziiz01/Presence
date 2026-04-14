import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, Check, AlertCircle, ChevronDown, ChevronUp, X } from 'lucide-react';
import { extractProfileFromCV } from '../lib/claudeApi';

const ACCEPTED = '.pdf,.png,.jpg,.jpeg,.webp';

const MEDIA_TYPES = {
  'pdf': 'application/pdf',
  'png': 'image/png',
  'jpg': 'image/jpeg',
  'jpeg': 'image/jpeg',
  'webp': 'image/webp',
};

function getMediaType(filename) {
  const ext = filename.split('.').pop().toLowerCase();
  return MEDIA_TYPES[ext] || null;
}

function FieldDiff({ label, value, isArray = false }) {
  if (!value || (isArray && value.length === 0) || value === '') return null;
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
      <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.06em', minWidth: 120, paddingTop: 2 }}>{label}</span>
      <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)', flex: 1, lineHeight: 1.5 }}>
        {isArray ? (Array.isArray(value) ? value.join(', ') : value) : value}
      </span>
    </div>
  );
}

export default function CVImport({ apiKey, onImport, compact = false }) {
  const [state, setState] = useState('idle'); // idle | loading | preview | error | done
  const [fileName, setFileName] = useState('');
  const [extracted, setExtracted] = useState(null);
  const [error, setError] = useState('');
  const [showDetails, setShowDetails] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef(null);

  const processFile = async (file) => {
    if (!apiKey) {
      setError('Add your Claude API key first — it\'s needed to read the CV.');
      setState('error');
      return;
    }

    const mediaType = getMediaType(file.name);
    if (!mediaType) {
      setError('Unsupported file type. Please upload a PDF or image (PNG/JPG/WebP).');
      setState('error');
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      setError('File too large. Max 20 MB.');
      setState('error');
      return;
    }

    setFileName(file.name);
    setState('loading');
    setError('');
    setExtracted(null);

    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const base64 = e.target.result.split(',')[1];
          const result = await extractProfileFromCV(base64, mediaType, apiKey);
          setExtracted(result);
          setState('preview');
        } catch (err) {
          setError(err.message || 'Failed to parse CV. Try a clearer scan or different format.');
          setState('error');
        }
      };
      reader.onerror = () => {
        setError('Could not read the file.');
        setState('error');
      };
      reader.readAsDataURL(file);
    } catch (err) {
      setError(err.message);
      setState('error');
    }
  };

  const handleFileInput = (e) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    e.target.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const applyImport = () => {
    if (!extracted) return;
    // Map extracted data to profile shape, skip empty values
    const profileUpdate = {};
    if (extracted.name) profileUpdate.name = extracted.name;
    if (extracted.currentRole) profileUpdate.currentRole = extracted.currentRole;
    if (extracted.yearsExperience) profileUpdate.yearsExperience = extracted.yearsExperience;
    if (extracted.skills?.length) profileUpdate.skills = extracted.skills;
    if (extracted.languages?.length) profileUpdate.languages = extracted.languages;
    if (extracted.educationLevel) profileUpdate.educationLevel = extracted.educationLevel;
    if (extracted.portfolioUrl) profileUpdate.portfolioUrl = extracted.portfolioUrl;
    if (extracted.githubUrl) profileUpdate.githubUrl = extracted.githubUrl;
    if (extracted.targetRoles?.length) profileUpdate.targetRoles = extracted.targetRoles;
    if (extracted.currentHeadline) profileUpdate.currentHeadline = extracted.currentHeadline;
    if (extracted.aboutSection) profileUpdate.aboutSection = extracted.aboutSection;
    if (extracted.experience?.length) profileUpdate.experience = extracted.experience;
    if (extracted.email) profileUpdate.email = extracted.email;

    onImport(profileUpdate);
    setState('done');
  };

  const reset = () => {
    setState('idle');
    setFileName('');
    setExtracted(null);
    setError('');
    setShowDetails(false);
  };

  // ── Compact mode (for Settings page inline strip) ──────────────────────────
  if (compact && state === 'idle') {
    return (
      <button
        className="btn-secondary"
        style={{ fontSize: 13 }}
        onClick={() => fileRef.current?.click()}
      >
        <FileText size={14} /> Import CV
        <input ref={fileRef} type="file" accept={ACCEPTED} style={{ display: 'none' }} onChange={handleFileInput} />
      </button>
    );
  }

  // ── Full drop-zone (for Setup Modal) ───────────────────────────────────────
  return (
    <div>
      <AnimatePresence mode="wait">

        {/* IDLE — drop zone */}
        {state === 'idle' && (
          <motion.div
            key="idle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileRef.current?.click()}
            style={{
              border: `2px dashed ${dragOver ? '#7B5CFA' : 'rgba(123,92,250,0.25)'}`,
              borderRadius: 12,
              padding: '28px 24px',
              textAlign: 'center',
              cursor: 'pointer',
              background: dragOver ? 'rgba(123,92,250,0.07)' : 'rgba(123,92,250,0.03)',
              transition: 'all 0.15s ease',
            }}
          >
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(123,92,250,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
              <Upload size={20} color="#7B5CFA" />
            </div>
            <p style={{ fontSize: 14, fontWeight: 500, color: 'rgba(255,255,255,0.8)', marginBottom: 4 }}>
              Drop your CV here, or click to browse
            </p>
            <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)' }}>
              PDF, PNG, JPG, WebP · Max 20 MB · Claude reads it and fills your profile instantly
            </p>
            <input ref={fileRef} type="file" accept={ACCEPTED} style={{ display: 'none' }} onChange={handleFileInput} />
          </motion.div>
        )}

        {/* LOADING */}
        {state === 'loading' && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              border: '1px solid rgba(123,92,250,0.25)',
              borderRadius: 12,
              padding: '28px 24px',
              textAlign: 'center',
              background: 'rgba(123,92,250,0.04)',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
              <div style={{ position: 'relative', width: 44, height: 44 }}>
                <FileText size={44} color="rgba(123,92,250,0.3)" />
                <div style={{
                  position: 'absolute', inset: -4,
                  border: '2.5px solid transparent',
                  borderTopColor: '#7B5CFA',
                  borderRadius: '50%',
                  animation: 'spin 0.9s linear infinite'
                }} />
              </div>
              <p style={{ fontSize: 14, fontWeight: 500, color: 'rgba(255,255,255,0.8)' }}>
                Reading <span style={{ color: '#7B5CFA' }}>{fileName}</span>…
              </p>
              <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)' }}>
                Claude is extracting your work history, skills, and more.
              </p>
            </div>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </motion.div>
        )}

        {/* ERROR */}
        {state === 'error' && (
          <motion.div
            key="error"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              border: '1px solid rgba(255,68,102,0.3)',
              borderRadius: 12,
              padding: '20px 24px',
              background: 'rgba(255,68,102,0.05)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
              <AlertCircle size={18} color="#FF4466" style={{ flexShrink: 0, marginTop: 1 }} />
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 13, fontWeight: 500, color: '#FF4466', marginBottom: 4 }}>Import failed</p>
                <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)' }}>{error}</p>
              </div>
              <button className="btn-ghost" style={{ padding: '2px 6px' }} onClick={reset}><X size={14} /></button>
            </div>
            <button className="btn-secondary" style={{ marginTop: 14, fontSize: 13 }} onClick={reset}>
              Try Again
            </button>
          </motion.div>
        )}

        {/* PREVIEW — show what was extracted before applying */}
        {state === 'preview' && extracted && (
          <motion.div
            key="preview"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            style={{
              border: '1px solid rgba(0,229,160,0.25)',
              borderRadius: 12,
              background: 'rgba(0,229,160,0.04)',
              overflow: 'hidden',
            }}
          >
            {/* Header */}
            <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(0,229,160,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Check size={16} color="#00E5A0" />
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 14, fontWeight: 600, color: 'rgba(255,255,255,0.9)' }}>CV parsed successfully</p>
                <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>{fileName}</p>
              </div>
              <button className="btn-ghost" style={{ padding: '4px 8px', fontSize: 12 }} onClick={reset}>
                <X size={13} />
              </button>
            </div>

            {/* Summary strip */}
            <div style={{ padding: '14px 20px', display: 'flex', gap: 20, flexWrap: 'wrap', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              {extracted.name && <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)', fontWeight: 500 }}>{extracted.name}</span>}
              {extracted.currentRole && <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)' }}>{extracted.currentRole}</span>}
              {extracted.yearsExperience > 0 && <span className="badge" style={{ background: 'rgba(123,92,250,0.1)', color: '#7B5CFA', border: '1px solid rgba(123,92,250,0.2)' }}>{extracted.yearsExperience} yrs exp</span>}
              {extracted.skills?.length > 0 && <span className="badge" style={{ background: 'rgba(0,229,160,0.1)', color: '#00E5A0', border: '1px solid rgba(0,229,160,0.2)' }}>{extracted.skills.length} skills found</span>}
              {extracted.experience?.length > 0 && <span className="badge" style={{ background: 'rgba(240,192,96,0.1)', color: '#F0C060', border: '1px solid rgba(240,192,96,0.2)' }}>{extracted.experience.length} jobs</span>}
            </div>

            {/* Toggle full detail */}
            <button
              className="btn-ghost"
              style={{ width: '100%', justifyContent: 'center', borderRadius: 0, padding: '10px', fontSize: 12, borderBottom: showDetails ? '1px solid rgba(255,255,255,0.05)' : 'none' }}
              onClick={() => setShowDetails(v => !v)}
            >
              {showDetails ? <><ChevronUp size={13} /> Hide details</> : <><ChevronDown size={13} /> Review extracted data</>}
            </button>

            <AnimatePresence>
              {showDetails && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  style={{ overflow: 'hidden' }}
                >
                  <div style={{ padding: '4px 20px 16px', display: 'flex', flexDirection: 'column' }}>
                    <FieldDiff label="Name" value={extracted.name} />
                    <FieldDiff label="Current Role" value={extracted.currentRole} />
                    <FieldDiff label="Experience" value={extracted.yearsExperience ? `${extracted.yearsExperience} years` : null} />
                    <FieldDiff label="Education" value={extracted.educationLevel} />
                    <FieldDiff label="Email" value={extracted.email} />
                    <FieldDiff label="Portfolio" value={extracted.portfolioUrl} />
                    <FieldDiff label="GitHub" value={extracted.githubUrl} />
                    <FieldDiff label="Skills" value={extracted.skills} isArray />
                    <FieldDiff label="Languages" value={extracted.languages} isArray />
                    <FieldDiff label="Target Roles" value={extracted.targetRoles} isArray />
                    {extracted.currentHeadline && (
                      <div style={{ marginTop: 10, padding: '10px 12px', borderRadius: 8, background: 'rgba(123,92,250,0.08)', border: '1px solid rgba(123,92,250,0.2)' }}>
                        <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: '#7B5CFA', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Suggested Headline</div>
                        <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)' }}>{extracted.currentHeadline}</p>
                      </div>
                    )}
                    {extracted.aboutSection && (
                      <div style={{ marginTop: 10, padding: '10px 12px', borderRadius: 8, background: 'rgba(0,229,160,0.05)', border: '1px solid rgba(0,229,160,0.15)' }}>
                        <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: '#00E5A0', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Generated Summary</div>
                        <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.75)', lineHeight: 1.6 }}>{extracted.aboutSection}</p>
                      </div>
                    )}
                    {extracted.experience?.length > 0 && (
                      <div style={{ marginTop: 10 }}>
                        <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: 'rgba(255,255,255,0.35)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Work History ({extracted.experience.length} entries)</div>
                        {extracted.experience.map((exp, i) => (
                          <div key={i} style={{ padding: '8px 0', borderBottom: i < extracted.experience.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none' }}>
                            <div style={{ fontSize: 13, fontWeight: 500, color: 'rgba(255,255,255,0.8)' }}>{exp.title}</div>
                            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)' }}>{exp.company} · {exp.duration}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Apply button */}
            <div style={{ padding: '14px 20px', borderTop: '1px solid rgba(255,255,255,0.07)', display: 'flex', gap: 10 }}>
              <button className="btn-primary" style={{ flex: 1 }} onClick={applyImport}>
                <Check size={15} /> Apply to Profile
              </button>
              <button className="btn-ghost" style={{ fontSize: 13 }} onClick={reset}>
                Discard
              </button>
            </div>
          </motion.div>
        )}

        {/* DONE */}
        {state === 'done' && (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            style={{
              border: '1px solid rgba(0,229,160,0.3)',
              borderRadius: 12,
              padding: '18px 20px',
              background: 'rgba(0,229,160,0.05)',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'rgba(0,229,160,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Check size={16} color="#00E5A0" />
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: 14, fontWeight: 500, color: '#00E5A0' }}>Profile imported</p>
              <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>All fields filled from your CV. Review and edit below.</p>
            </div>
            <button className="btn-ghost" style={{ fontSize: 12 }} onClick={reset}>Import Another</button>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
