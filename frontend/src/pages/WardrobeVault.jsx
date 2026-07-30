import React, { useState, useEffect, useRef } from 'react';
import { UploadCloud, CheckCircle, AlertCircle, Shirt, Search, Wand2, X, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../services/supabase';
import ReactMarkdown from 'react-markdown';
import './BeautyVault.css'; // Reusing the same grid CSS

const WardrobeVault = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Upload states
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null);
  const fileInputRef = useRef(null);

  // Virtual Model states
  const [modelUploading, setModelUploading] = useState(false);
  const [userModelUrl, setUserModelUrl] = useState(localStorage.getItem('userModelUrl') || null);
  const modelInputRef = useRef(null);

  // Try-on states
  const [tryingOn, setTryingOn] = useState(false);
  const [tryOnResult, setTryOnResult] = useState(null);
  const [tryOnError, setTryOnError] = useState(null);
  const [showTryOnModal, setShowTryOnModal] = useState(false);

  // Outfit Generator states
  const [userPrompt, setUserPrompt] = useState('');
  const [generatingOutfit, setGeneratingOutfit] = useState(false);
  const [customOutfit, setCustomOutfit] = useState(null);
  const [outfitError, setOutfitError] = useState(null);

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      const response = await fetch('/api/wardrobe');
      if (!response.ok) {
        throw new Error('Failed to fetch wardrobe items');
      }
      const data = await response.json();
      setItems(data || []);
    } catch (err) {
      console.error('Error fetching wardrobe:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadStatus(null);
    const formData = new FormData();
    formData.append('photo', file);

    try {
      const response = await fetch('/api/analyze-clothing', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to analyze clothing');

      setUploadStatus({ type: 'success', message: 'Clothing item saved successfully!' });
      fetchItems(); // Refresh grid
    } catch (err) {
      setUploadStatus({ type: 'error', message: err.message });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleModelUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setModelUploading(true);
    const formData = new FormData();
    formData.append('photo', file);

    try {
      const response = await fetch('/api/upload-model', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to upload model');
        
      const url = data.url;
      setUserModelUrl(url);
      localStorage.setItem('userModelUrl', url);
    } catch (err) {
      console.error('Model upload error:', err.message);
      alert('Failed to upload model photo.');
    } finally {
      setModelUploading(false);
      if (modelInputRef.current) modelInputRef.current.value = '';
    }
  };

  const handleTryOn = async (item) => {
    if (!userModelUrl) {
      alert("Please upload a photo of yourself (My Virtual Model) first!");
      return;
    }

    setShowTryOnModal(true);
    setTryingOn(true);
    setTryOnResult(null);
    setTryOnError(null);

    try {
      const response = await fetch('/api/virtual-try-on', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          srcImageUrl: userModelUrl,
          refImageUrl: item.image_url,
          garmentCategory: item.category
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Virtual try-on failed');

      setTryOnResult(data.imageUrl);
    } catch (err) {
      setTryOnError(err.message);
    } finally {
      setTryingOn(false);
    }
  };

  const generateOutfit = async () => {
    if (!userModelUrl) {
      alert("Please upload a photo of yourself (My Virtual Model) first!");
      return;
    }

    const finalPrompt = userPrompt.trim() ? userPrompt : 'Please build me a stylish outfit for today.';
    
    setGeneratingOutfit(true);
    setOutfitError(null);
    try {
      const response = await fetch('/api/generate-outfit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userPrompt: finalPrompt, userModelUrl })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to generate outfit');
      setCustomOutfit(data); // data contains { outfit, imageUrl }
    } catch (err) {
      setOutfitError(err.message);
    } finally {
      setGeneratingOutfit(false);
    }
  };

  return (
    <div className="beauty-vault">
      <header className="vault-header">
        <div>
          <h1>Wardrobe Vault</h1>
          <p className="subtitle">Your digital closet & personal AI stylist</p>
        </div>
      </header>

      <div className="vault-content" style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start' }}>
        
        {/* Left Side: Upload & Grid */}
        <div style={{ flex: '2', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Uploader section */}
          <div style={{ display: 'flex', gap: '1rem' }}>
            {/* Clothing Uploader */}
            <div className="luxury-card uploader-card" style={{ flex: '1', borderTop: '4px solid var(--wine-red)' }}>
              <h2>1. Add to Wardrobe</h2>
              <p style={{ fontSize: '0.8rem', color: 'var(--charcoal-gray)', marginBottom: '1rem' }}>
                Upload photos of your dresses, tops, bottoms, and shoes here.
              </p>
              <div 
                className="upload-dropzone"
                onClick={() => fileInputRef.current?.click()}
                style={{ padding: '1.5rem 1rem', minHeight: '140px' }}
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleUpload} 
                  accept="image/*" 
                  hidden 
                />
                {uploading ? (
                  <div className="upload-state">
                    <div className="analyzing-dots"><span></span><span></span><span></span></div>
                    <p style={{ fontSize: '0.9rem' }}>Analyzing clothing...</p>
                  </div>
                ) : (
                  <div className="upload-prompt">
                    <UploadCloud size={28} style={{ marginBottom: '0.5rem', color: 'var(--wine-red)' }} />
                    <h3 style={{ fontSize: '0.95rem' }}>Upload Dress/Clothing</h3>
                  </div>
                )}
              </div>
            </div>

            {/* Virtual Model Uploader */}
            <div className="luxury-card uploader-card" style={{ flex: '1', borderTop: '4px solid var(--gold)' }}>
              <h2>2. My Virtual Model</h2>
              <p style={{ fontSize: '0.8rem', color: 'var(--charcoal-gray)', marginBottom: '1rem' }}>
                Upload a full-body photo of YOURSELF for the AI fitting room.
              </p>
              <div 
                className="upload-dropzone"
                onClick={() => modelInputRef.current?.click()}
                style={{ padding: '1.5rem 1rem', minHeight: '140px' }}
              >
                <input 
                  type="file" 
                  ref={modelInputRef} 
                  onChange={handleModelUpload} 
                  accept="image/*" 
                  hidden 
                />
                {modelUploading ? (
                  <div className="upload-state">
                    <div className="analyzing-dots"><span></span><span></span><span></span></div>
                    <p style={{ fontSize: '0.9rem' }}>Saving model...</p>
                  </div>
                ) : userModelUrl ? (
                  <div className="upload-prompt" style={{ position: 'relative' }}>
                    <img src={userModelUrl} alt="User Model" style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--gold)', marginBottom: '0.5rem' }} />
                    <h3 style={{ fontSize: '0.95rem' }}>Model Saved!</h3>
                    <p style={{ fontSize: '0.75rem' }}>Click to replace</p>
                  </div>
                ) : (
                  <div className="upload-prompt">
                    <User size={28} style={{ marginBottom: '0.5rem', color: 'var(--gold)' }} />
                    <h3 style={{ fontSize: '0.95rem' }}>Upload Your Photo</h3>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Grid */}
          <div className="luxury-card list-card">
            <h2>My Closet ({items.length})</h2>
            {loading ? (
              <p>Loading wardrobe...</p>
            ) : items.length === 0 ? (
              <div className="empty-state">
                <Shirt size={48} strokeWidth={1} />
                <p>Your wardrobe is empty.</p>
              </div>
            ) : (
              <div className="products-grid">
                {items.map(item => (
                  <motion.div 
                    key={item.id} 
                    className="product-card"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <div className="product-image-container" style={{ position: 'relative' }}>
                      <img src={item.image_url} alt={item.category} className="product-image" />
                      
                      {/* Try On Button Overlay */}
                      <button 
                        onClick={() => handleTryOn(item)}
                        className="tryon-btn"
                        style={{
                          position: 'absolute',
                          bottom: '10px',
                          right: '10px',
                          background: 'rgba(255,255,255,0.9)',
                          border: 'none',
                          padding: '0.5rem',
                          borderRadius: '50%',
                          cursor: 'pointer',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'var(--wine-red)'
                        }}
                        title="Virtual Try-On"
                      >
                        <Wand2 size={18} />
                      </button>
                    </div>
                    <div className="product-details">
                      <h3>{item.category}</h3>
                      <div className="ingredient-list">
                        <span className="ingredient-tag">🎨 {item.color}</span>
                        <span className="ingredient-tag">👗 {item.style}</span>
                        {item.occasion !== 'Unknown' && <span className="ingredient-tag">🍾 {item.occasion}</span>}
                        {item.season !== 'Unknown' && <span className="ingredient-tag">🌤 {item.season}</span>}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: AI Stylist */}
        <div style={{ flex: '1', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="luxury-card routine-card">
            <h2>Personal Stylist</h2>
            <p style={{ color: 'var(--charcoal-gray)', fontSize: '0.9rem', marginBottom: '1rem' }}>
              Tell the AI what kind of outfit you need. It will scan your closet and build a complete look!
            </p>
            
            <textarea
              value={userPrompt}
              onChange={(e) => setUserPrompt(e.target.value)}
              placeholder="e.g. Put together a casual but stylish outfit for a coffee date..."
              style={{
                width: '100%',
                minHeight: '100px',
                padding: '0.75rem',
                borderRadius: '8px',
                border: '1px solid var(--warm-sand)',
                resize: 'vertical',
                fontFamily: 'inherit',
                fontSize: '0.95rem',
                marginBottom: '1rem'
              }}
            />
            
            <button 
              onClick={generateOutfit} 
              disabled={generatingOutfit || items.length === 0}
              className="action-button primary"
              style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: 'none', background: 'var(--wine-red)', color: 'white', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}
            >
              {generatingOutfit ? (
                <>AI Stylist is stitching your outfit (this takes 10-15s)...</>
              ) : (
                <><Search size={18} /> Generate Outfit</>
              )}
            </button>

            <div className="routine-content" style={{ marginTop: '2rem', lineHeight: '1.6' }}>
              {generatingOutfit && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '2rem 0' }}>
                  <div className="analyzing-dots"><span></span><span></span><span></span></div>
                </div>
              )}
              {outfitError ? (
                <div className="analysis-error" style={{ margin: 0 }}>
                  <AlertCircle size={16} />
                  <span>{outfitError}</span>
                </div>
              ) : customOutfit ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  {customOutfit.imageUrl && (
                    <div style={{ borderRadius: '12px', overflow: 'hidden', boxShadow: '0 8px 24px rgba(0,0,0,0.1)' }}>
                      <img src={customOutfit.imageUrl} alt="AI Stylist Result" style={{ width: '100%', display: 'block', objectFit: 'cover' }} />
                    </div>
                  )}
                  <div className="markdown-body">
                    <ReactMarkdown>{customOutfit.outfit}</ReactMarkdown>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      {/* Virtual Try-On Modal */}
      <AnimatePresence>
        {showTryOnModal && (
          <motion.div 
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
              background: 'rgba(0,0,0,0.8)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              zIndex: 1000
            }}
            onClick={() => setShowTryOnModal(false)}
          >
            <motion.div 
              className="modal-content"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              style={{
                background: 'var(--creamy-white)',
                padding: '2rem',
                borderRadius: '16px',
                width: '90%',
                maxWidth: '500px',
                position: 'relative',
                textAlign: 'center'
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <button 
                onClick={() => setShowTryOnModal(false)}
                style={{ position: 'absolute', top: '15px', right: '15px', background: 'none', border: 'none', cursor: 'pointer' }}
              >
                <X size={24} />
              </button>

              <h2>Virtual Fitting Room</h2>
              
              <div style={{ marginTop: '2rem', minHeight: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {tryingOn ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                    <div className="analyzing-dots"><span></span><span></span><span></span></div>
                    <p>AI is stitching your outfit (this takes a few seconds)...</p>
                  </div>
                ) : tryOnError ? (
                  <div className="analysis-error">
                    <AlertCircle size={20} />
                    <span>{tryOnError}</span>
                  </div>
                ) : tryOnResult ? (
                  <img src={tryOnResult} alt="Try On Result" style={{ width: '100%', borderRadius: '12px', objectFit: 'contain', maxHeight: '60vh' }} />
                ) : null}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default WardrobeVault;
