import React, { useEffect, useState } from 'react';
import { supabase } from '../services/supabase';
import { Info, AlertTriangle, Sparkles, Droplet } from 'lucide-react';

export default function ProductList({ refreshTrigger }) {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, [refreshTrigger]);

  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('skincare_products')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching products:', error);
      } else {
        setProducts(data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <div className="loading-state">Loading products...</div>;
  }

  if (products.length === 0) {
    return (
      <div className="empty-state">
        <p>No products analyzed yet. Be the first to upload!</p>
      </div>
    );
  }

  return (
    <div className="product-list">
      <h2>Analyzed Products Database</h2>
      <div className="product-grid">
        {products.map((product) => (
          <div key={product.id} className="product-card">
            {product.image_url && (
              <div className="product-image-container">
                <img src={product.image_url} alt={product.product_name} className="product-image" />
              </div>
            )}
            <div className="product-details">
              <h3>{product.product_name !== 'Unknown' ? product.product_name : 'Unnamed Product'}</h3>
              
              <div className="detail-section">
                <h4><Sparkles size={16} /> Key Actives</h4>
                <p>{product.key_active_ingredients}</p>
              </div>
              
              <div className="detail-row">
                <div className="detail-section half">
                  <h4><Droplet size={16} /> Humectants</h4>
                  <p>{product.humectants}</p>
                </div>
                <div className="detail-section half">
                  <h4><Droplet size={16} /> Emollients</h4>
                  <p>{product.emollients}</p>
                </div>
              </div>
              
              <div className="detail-section">
                <h4>Barrier Support</h4>
                <p>{product.barrier_supporting_ingredients}</p>
              </div>

              {(product.potential_irritants !== 'Unknown' || product.fragrance_presence !== 'Unknown' || product.acne_triggers !== 'Unknown' || product.pregnancy_concerns !== 'Unknown') && (
                <div className="warnings-section">
                  <h4><AlertTriangle size={16} /> Concerns & Warnings</h4>
                  <ul className="warning-list">
                    {product.potential_irritants !== 'Unknown' && <li><strong>Irritants:</strong> {product.potential_irritants}</li>}
                    {product.fragrance_presence !== 'Unknown' && <li><strong>Fragrance:</strong> {product.fragrance_presence}</li>}
                    {product.acne_triggers !== 'Unknown' && <li><strong>Acne Triggers:</strong> {product.acne_triggers}</li>}
                    {product.pregnancy_concerns !== 'Unknown' && <li><strong>Pregnancy Concerns:</strong> {product.pregnancy_concerns}</li>}
                    {product.alcohols !== 'Unknown' && <li><strong>Alcohols:</strong> {product.alcohols}</li>}
                    {product.uv_filters !== 'Unknown' && <li><strong>UV Filters:</strong> {product.uv_filters}</li>}
                    {product.preservatives !== 'Unknown' && <li><strong>Preservatives:</strong> {product.preservatives}</li>}
                  </ul>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
