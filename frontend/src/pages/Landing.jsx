import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Upload, ChevronRight } from 'lucide-react';
import './Landing.css';

const Landing = () => {
  const navigate = useNavigate();

  const handleUpload = () => {
    navigate('/results');
  };

  return (
    <div className="landing-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content container">
          <div className="hero-text-small">
            <p>SCIENCE</p>
            <p>THAT UNDERSTANDS</p>
            <p>YOUR SKIN.</p>
          </div>
          
          <h1 className="hero-title">AURA</h1>
          
          <div className="hero-actions">
            <button className="btn-primary" onClick={handleUpload}>
              <Upload size={18} /> UPLOAD PHOTO
            </button>
            <button className="btn-link">EXPLORE TECH</button>
          </div>
          
          <div className="hero-right-text">
            <p>NEW</p>
            <p>ALGORITHM</p>
            <p>2026</p>
          </div>
        </div>
        
        {/* Placeholder for the large central image like in GAZU */}
        <div className="hero-image-placeholder">
          {/* We will just use a clean gradient or a silhouette to represent the face/skin */}
          <div className="face-silhouette"></div>
        </div>
      </section>

      {/* Dark Categories Section */}
      <section className="categories-section">
        <div className="container categories-grid">
          <div className="category-card">
            <div className="cat-img-placeholder dark-bg"></div>
            <div className="cat-info">
              <h3>HYDRATION</h3>
              <p>Measure your skin's moisture levels.</p>
              <button className="btn-text">LEARN MORE <ChevronRight size={14} /></button>
            </div>
          </div>
          <div className="category-card">
            <div className="cat-img-placeholder dark-bg"></div>
            <div className="cat-info">
              <h3>TEXTURE</h3>
              <p>Analyze pores and smoothness.</p>
              <button className="btn-text">LEARN MORE <ChevronRight size={14} /></button>
            </div>
          </div>
          <div className="category-card">
            <div className="cat-img-placeholder dark-bg"></div>
            <div className="cat-info">
              <h3>TONE</h3>
              <p>Detect pigmentation and redness.</p>
              <button className="btn-text">LEARN MORE <ChevronRight size={14} /></button>
            </div>
          </div>
        </div>
      </section>
      
      {/* Editorial Section */}
      <section className="editorial-section">
        <div className="container editorial-flex">
          <div className="editorial-text">
            <p className="subtitle">NEW TECHNOLOGY</p>
            <h2>DEEP<br/>ANALYSIS</h2>
            <p className="desc">Discover everything your skin needs.</p>
            <button className="btn-primary mt-4">START SESSION</button>
          </div>
          <div className="editorial-image-placeholder"></div>
        </div>
      </section>
      
      {/* Features Banner */}
      <section className="features-banner">
        <div className="container features-grid">
          <div className="feature">
            <h4>INSTANT RESULTS</h4>
            <p>AI powered analysis in seconds</p>
          </div>
          <div className="feature">
            <h4>PRIVATE & SECURE</h4>
            <p>Photos are never stored</p>
          </div>
          <div className="feature">
            <h4>CLINICAL GRADE</h4>
            <p>Dermatologist verified metrics</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Landing;
