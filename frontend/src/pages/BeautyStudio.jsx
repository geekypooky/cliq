import React from 'react';
import { Search, Plus } from 'lucide-react';
import './BeautyStudio.css';

const BeautyStudio = () => {
  const styles = ['Date Night', 'Wedding', 'Natural', 'Glass Skin', 'Soft Glam'];

  return (
    <div className="beauty-studio">
      <section className="studio-hero">
        <h1>What are we creating today?</h1>
        <div className="search-bar">
          <Search size={24} className="search-icon" />
          <input type="text" placeholder="e.g. A natural glowing look for a summer wedding..." />
        </div>
        <div className="style-chips">
          {styles.map(style => (
            <button key={style} className="style-chip">{style}</button>
          ))}
        </div>
      </section>

      <section className="studio-content">
        <div className="luxury-card configuration-card">
          <div className="config-header">
            <h2>Current Look Configuration</h2>
          </div>
          
          <div className="config-sections">
            <div className="config-item">
              <span className="config-label">Occasion</span>
              <button className="add-btn"><Plus size={16} /> Add Occasion</button>
            </div>
            <div className="config-divider"></div>
            
            <div className="config-item">
              <span className="config-label">Style</span>
              <button className="add-btn"><Plus size={16} /> Select Style</button>
            </div>
            <div className="config-divider"></div>
            
            <div className="config-item">
              <span className="config-label">Reference Image</span>
              <div className="upload-mini">
                <span>Drop image here or</span> <button className="text-btn">Browse</button>
              </div>
            </div>
            <div className="config-divider"></div>
            
            <div className="config-item">
              <span className="config-label">Preferences</span>
              <button className="add-btn"><Plus size={16} /> Add Preferences</button>
            </div>
          </div>
          
          <div className="config-footer">
            <button className="btn-primary generate-btn">Generate AI Look</button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default BeautyStudio;
