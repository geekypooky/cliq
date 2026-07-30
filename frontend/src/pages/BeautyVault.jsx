import React, { useState } from 'react';
import './BeautyVault.css';
import ProductUploader from '../components/ProductUploader';
import ProductList from '../components/ProductList';

const BeautyVault = () => {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleUploadSuccess = () => {
    // Increment to trigger a refresh in ProductList
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <div className="beauty-vault">
      <header className="vault-header">
        <div className="vault-title">
          <h1>Skincare Vault</h1>
          <p>Analyze your skincare products and uncover their secrets with AI.</p>
        </div>
      </header>

      <div className="vault-content" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <ProductUploader onUploadSuccess={handleUploadSuccess} />
        <ProductList refreshTrigger={refreshTrigger} />
      </div>
    </div>
  );
};

export default BeautyVault;
