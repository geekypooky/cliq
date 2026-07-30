import React from 'react';
import { Sparkles, ArrowRight, Wand2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';

const Dashboard = () => {
  const navigate = useNavigate();

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.2, delayChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }
    }
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <motion.div 
          className="header-text"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <p className="greeting">Good Morning</p>
          <h1 className="name">Sarah</h1>
          <p className="subtitle">Welcome to your personal style sanctum.</p>
        </motion.div>
        <motion.button 
          className="btn-primary"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          onClick={() => navigate('/wardrobe')}
        >
          <Wand2 size={18} />
          Consult Stylist
        </motion.button>
      </header>

      {/* Luxury Showcase Section */}
      <motion.section 
        className="premium-hero-section"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <div className="ambient-glow"></div>
        
        <div className="premium-hero-content">
          <motion.div className="premium-text-block" variants={itemVariants}>
            <span className="overline">THE CLIQ EXPERIENCE</span>
            <h2 className="gradient-heading">Bespoke AI Styling.</h2>
            <p className="luxury-body">
              Step into the future of high fashion. CLIQ doesn't just manage your wardrobe—it learns your aesthetic. 
              Our elite Vision AI instantly analyzes your pieces and maps your features to curate runway-ready outfits and personalized beauty routines. 
            </p>
            <p className="luxury-body highlight-text">
              No guesswork. Just flawless style, generated in seconds.
            </p>
            
            <button className="btn-outline-luxury" onClick={() => navigate('/wardrobe')}>
              Explore Your Vault <ArrowRight size={16} />
            </button>
          </motion.div>

          <motion.div className="premium-visual-block" variants={itemVariants}>
            <div className="visual-backdrop"></div>
            <motion.div 
              className="image-wrapper img-tall"
              whileHover={{ y: -10, transition: { duration: 0.4 } }}
            >
              <img src="/dashboard_img1.jpg" alt="Editorial Look 1" />
              <div className="img-overlay"></div>
            </motion.div>
            <motion.div 
              className="image-wrapper img-wide"
              whileHover={{ y: -10, transition: { duration: 0.4 } }}
            >
              <img src="/dashboard_img2.jpg" alt="Editorial Look 2" />
              <div className="img-overlay"></div>
            </motion.div>
          </motion.div>
        </div>
      </motion.section>

    </div>
  );
};

export default Dashboard;
