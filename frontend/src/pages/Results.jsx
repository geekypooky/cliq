import React, { useState } from 'react';
import { UploadCloud, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import './Results.css';

const Results = () => {
  const [file, setFile] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [results, setResults] = useState(null);

  const handleUpload = (e) => {
    e.preventDefault();
    setFile("dummy.jpg");
    setAnalyzing(true);
    
    // Simulate AI analysis delay
    setTimeout(() => {
      setAnalyzing(false);
      setResults({
        hydration: 78,
        texture: 'Smooth',
        concerns: ['Mild Redness', 'Enlarged Pores'],
        recommendation: 'Incorporate a gentle BHA exfoliant.'
      });
    }, 3000);
  };

  return (
    <div className="results-page container">
      <h2 className="section-title">ANALYSIS SESSION</h2>
      
      {!file && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="upload-container"
        >
          <div className="upload-box" onClick={handleUpload}>
            <UploadCloud size={48} strokeWidth={1} />
            <h3>UPLOAD PHOTO</h3>
            <p>Drag and drop or click to browse</p>
            <span className="sub-text">Front-facing, good lighting, no makeup</span>
          </div>
        </motion.div>
      )}

      {analyzing && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="analyzing-container"
        >
          <div className="loading-dots">
            <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1 }} className="dot"></motion.div>
            <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="dot"></motion.div>
            <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="dot"></motion.div>
          </div>
          <p>Aura is analyzing your skin...</p>
        </motion.div>
      )}

      <AnimatePresence>
        {results && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="results-container"
          >
            <div className="results-grid">
              <div className="result-card primary-card">
                <h3>OVERALL SCORE</h3>
                <div className="score-circle">
                  <span>84</span>
                </div>
                <p>Excellent baseline. Focus on hydration.</p>
              </div>
              
              <div className="result-card details-card">
                <div className="detail-row">
                  <h4>HYDRATION</h4>
                  <span className="value">{results.hydration}%</span>
                </div>
                <div className="detail-row">
                  <h4>TEXTURE</h4>
                  <span className="value">{results.texture}</span>
                </div>
                <div className="detail-row">
                  <h4>PRIMARY CONCERN</h4>
                  <span className="value">{results.concerns[0]}</span>
                </div>
              </div>

              <div className="result-card recommendation-card dark-bg">
                <h3>AI RECOMMENDATION</h3>
                <p>{results.recommendation}</p>
                <button className="btn-secondary mt-4">BUILD ROUTINE</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Results;
