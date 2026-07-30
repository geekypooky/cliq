import React, { useState } from 'react';
import { Upload, Loader2, Image as ImageIcon } from 'lucide-react';

export default function ProductUploader({ onUploadSuccess }) {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select an image first.');
      return;
    }

    setIsLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('photo', file);

    try {
      const response = await fetch('http://localhost:3001/api/analyze-skincare', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Failed to upload and analyze');
      }

      const data = await response.json();
      onUploadSuccess(data);
      setFile(null);
      setPreviewUrl(null);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="uploader-container">
      <h2>Upload Skincare Product</h2>
      <p>Upload a photo of the product bottle or ingredient label to analyze it.</p>
      
      <div className="upload-box">
        {previewUrl ? (
          <div className="preview-container">
            <img src={previewUrl} alt="Preview" className="image-preview" />
            <button onClick={() => { setFile(null); setPreviewUrl(null); }} className="clear-btn" disabled={isLoading}>
              Clear
            </button>
          </div>
        ) : (
          <label className="file-input-label">
            <ImageIcon size={48} className="upload-icon" />
            <span>Click to browse</span>
            <input 
              type="file" 
              accept="image/png, image/jpeg, image/jpg" 
              onChange={handleFileChange}
              disabled={isLoading}
            />
          </label>
        )}
      </div>

      {error && <div className="error-message">{error}</div>}

      <button 
        className="analyze-btn" 
        onClick={handleUpload} 
        disabled={!file || isLoading}
      >
        {isLoading ? (
          <>
            <Loader2 className="spinner" size={20} />
            Analyzing with AI...
          </>
        ) : (
          <>
            <Upload size={20} />
            Analyze & Save
          </>
        )}
      </button>
    </div>
  );
}
