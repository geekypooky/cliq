import React, { useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import {
  Droplets,
  Activity,
  Maximize,
  UploadCloud,
  AlertCircle,
  RotateCcw,
  Sparkles,
  Eye,
  Sun,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { analyzeSkinPhoto } from '../services/skinAnalysis';
import './SkinAnalysis.css';

const CONCERN_ICONS = {
  moisture: Droplets,
  texture: Activity,
  age_spot: Maximize,
  pore: Activity,
  wrinkle: Activity,
  acne: AlertCircle,
  redness: AlertCircle,
  oiliness: Droplets,
  radiance: Sun,
  eye_bag: Eye,
  dark_circle_v2: Eye,
  droopy_upper_eyelid: Eye,
  droopy_lower_eyelid: Eye,
  firmness: Sparkles,
  tear_trough: Eye,
};

const REGION_LABELS = {
  whole: 'Overall',
  t_zone: 'T-Zone',
  u_zone: 'U-Zone',
};

function getScoreLabel(score) {
  if (score >= 80) return 'Excellent';
  if (score >= 60) return 'Good';
  if (score >= 40) return 'Moderate';
  return 'Needs attention';
}

const SkinAnalysis = () => {
  const fileInputRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState(null);
  const [results, setResults] = useState(null);
  const [selectedConcern, setSelectedConcern] = useState(null);
  
  // New States for RAG Routine
  const [userConcerns, setUserConcerns] = useState('');
  const [generatingRoutine, setGeneratingRoutine] = useState(false);
  const [customRoutine, setCustomRoutine] = useState(null);
  const [routineError, setRoutineError] = useState(null);

  const generateRoutine = async (youcamData, concerns) => {
    setGeneratingRoutine(true);
    setRoutineError(null);
    try {
      const response = await fetch('/api/generate-routine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userConcerns: concerns, youcamData })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to generate routine');
      setCustomRoutine(data.routine);
    } catch (err) {
      setRoutineError(err.message);
    } finally {
      setGeneratingRoutine(false);
    }
  };

  const handleFileSelect = async (file) => {
    if (!file) return;

    setError(null);
    setResults(null);
    setSelectedConcern(null);
    setCustomRoutine(null);
    setRoutineError(null);

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    setAnalyzing(true);

    try {
      const data = await analyzeSkinPhoto(file);
      setResults(data);
      // Kick off background routine generation using their vault + youcam data
      generateRoutine(data, userConcerns);
    } catch (err) {
      setError(err.message);
      setPreviewUrl(null);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleInputChange = (e) => {
    const file = e.target.files?.[0];
    if (file) handleFileSelect(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file?.type.startsWith('image/')) handleFileSelect(file);
  };

  const handleReset = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setResults(null);
    setError(null);
    setSelectedConcern(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const focusConcerns = results?.concerns?.slice(0, 3) || [];
  const maskUrl = selectedConcern?.maskUrls?.[0];

  return (
    <div className="skin-analysis">
      <header className="analysis-header">
        <div className="header-row">
          <div>
            <h1>Skin Analysis</h1>
            <p className="subtitle">
              {results
                ? 'Your personalized skin concern breakdown.'
                : 'Upload a photo for AI-powered skin analysis.'}
            </p>
          </div>
          {(previewUrl || results) && (
            <button type="button" className="reset-btn" onClick={handleReset}>
              <RotateCcw size={16} />
              New scan
            </button>
          )}
        </div>
      </header>

      {error && (
        <div className="analysis-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <div className="analysis-split">
        <div className="face-container">
          {!previewUrl ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="upload-zone"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
            >
              <UploadCloud size={48} strokeWidth={1.2} />
              <h3>Upload your photo</h3>
              <p>Drag and drop or click to browse</p>
              <span className="upload-hint">Front-facing, good lighting, no makeup · JPG or PNG</span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png"
                onChange={handleInputChange}
                hidden
              />
              <div 
                className="user-concerns-input" 
                onClick={(e) => e.stopPropagation()} // Prevent triggering file upload when clicking textarea
                style={{ width: '100%', marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}
              >
                <label style={{ fontSize: '0.9rem', color: 'var(--charcoal-gray)', textAlign: 'left', fontWeight: 500 }}>
                  Any specific skin concerns? (Optional)
                </label>
                <textarea
                  value={userConcerns}
                  onChange={(e) => setUserConcerns(e.target.value)}
                  placeholder="e.g. I have very sensitive skin and am prone to redness..."
                  style={{
                    width: '100%',
                    minHeight: '80px',
                    padding: '0.75rem',
                    borderRadius: '8px',
                    border: '1px solid var(--warm-sand)',
                    resize: 'vertical',
                    fontFamily: 'inherit',
                    fontSize: '0.95rem'
                  }}
                />
              </div>
            </motion.div>
          ) : (
            <div className="face-preview">
              <img
                src={results?.resizedImageUrl || previewUrl}
                alt="Your uploaded selfie"
                className="face-image"
              />
              {maskUrl && (
                <img src={maskUrl} alt={`${selectedConcern.label} overlay`} className="mask-overlay" />
              )}
              {analyzing && (
                <div className="scan-overlay">
                  <div className="scan-line" />
                  <p>Analyzing your skin...</p>
                </div>
              )}
              {selectedConcern && !analyzing && (
                <div className="mask-label">
                  {selectedConcern.label} detection
                  <button type="button" onClick={() => setSelectedConcern(null)}>Clear</button>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="analytics-container">
          <AnimatePresence mode="wait">
            {analyzing && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="luxury-card overview-card analyzing-card"
              >
                <div className="analyzing-dots">
                  <span />
                  <span />
                  <span />
                </div>
                <p>Running proprietary Vision AI analysis on your photo...</p>
              </motion.div>
            )}

            {!analyzing && !results && (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="luxury-card overview-card empty-card"
              >
                <h2>How it works</h2>
                <ol className="steps-list">
                  <li>Upload a clear front-facing selfie</li>
                  <li>Your photo is securely processed by our Vision AI engine</li>
                  <li>Get scores for hydration, texture, pores, and more</li>
                </ol>
              </motion.div>
            )}

            {!analyzing && results && (
              <motion.div
                key="results"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                className="results-stack"
              >
                <div className="luxury-card overview-card">
                  <h2>Overview</h2>
                  <div className="overview-tags">
                    {results.skinType && (
                      <span className="skin-type-tag">{results.skinType} Skin</span>
                    )}
                    {results.skinAge != null && (
                      <span className="skin-type-tag">Skin Age · {results.skinAge}</span>
                    )}
                    {results.overallScore != null && (
                      <span className="skin-type-tag score-tag">
                        Overall · {results.overallScore}%
                      </span>
                    )}
                  </div>

                  {results.skinTypes?.length > 1 && (
                    <div className="zone-types">
                      {results.skinTypes.map((entry) => (
                        <span key={entry.region} className="zone-type-item">
                          {REGION_LABELS[entry.region] || entry.region}: {entry.skinType}
                        </span>
                      ))}
                    </div>
                  )}

                  <h3 className="section-label">Areas to focus on</h3>
                  <div className="metrics-list">
                    {focusConcerns.map((concern) => {
                      const Icon = CONCERN_ICONS[concern.type] || Activity;
                      const isSelected = selectedConcern?.type === concern.type;
                      return (
                        <button
                          type="button"
                          key={concern.type}
                          className={`metric-item metric-btn ${isSelected ? 'metric-selected' : ''} ${concern.score < 60 ? 'metric-low' : ''}`}
                          onClick={() => setSelectedConcern(isSelected ? null : concern)}
                        >
                          <div className="metric-header">
                            <div className="metric-title">
                              <Icon size={16} /> {concern.label}
                            </div>
                            <span className="metric-value number-font">{concern.score}%</span>
                          </div>
                          <div className="progress-bar">
                            <div
                              className="progress-fill"
                              style={{ width: `${concern.score}%` }}
                            />
                          </div>
                          <span className="metric-sub">{getScoreLabel(concern.score)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="luxury-card all-concerns-card">
                  <h2>All Concerns</h2>
                  <p className="card-hint">Click a concern to view its detection mask on your photo</p>
                  <div className="concern-grid">
                    {results.concerns.map((concern) => (
                      <button
                        type="button"
                        key={concern.type}
                        className={`concern-tag concern-btn ${concern.score < 60 ? 'concern-low' : ''} ${selectedConcern?.type === concern.type ? 'concern-selected' : ''}`}
                        onClick={() =>
                          setSelectedConcern(
                            selectedConcern?.type === concern.type ? null : concern
                          )
                        }
                      >
                        <span className="concern-name">{concern.label}</span>
                        <span className="concern-score number-font">{concern.score}%</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="luxury-card routine-card">
                  <h2>AI Customized Routine</h2>
                  <div className="routine-content" style={{ marginTop: '1rem', lineHeight: '1.6' }}>
                    {generatingRoutine ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--wine-red)' }}>
                        <Loader2 className="animate-spin" size={20} />
                        <p>Building your routine using your Beauty Vault inventory...</p>
                      </div>
                    ) : routineError ? (
                      <div className="analysis-error" style={{ margin: 0 }}>
                        <AlertCircle size={16} />
                        <span>{routineError}</span>
                      </div>
                    ) : customRoutine ? (
                      <div className="markdown-body">
                        <ReactMarkdown>{customRoutine}</ReactMarkdown>
                      </div>
                    ) : null}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default SkinAnalysis;
