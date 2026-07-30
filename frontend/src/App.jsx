import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import SkinAnalysis from './pages/SkinAnalysis';
import BeautyVault from './pages/BeautyVault';
import WardrobeVault from './pages/WardrobeVault';

function App() {
  return (
    <Router>
      <div className="app-container">
        <Sidebar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/analysis" element={<SkinAnalysis />} />
            <Route path="/vault" element={<BeautyVault />} />
            <Route path="/wardrobe" element={<WardrobeVault />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
