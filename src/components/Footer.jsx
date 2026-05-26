import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer style={{ 
      padding: '3rem 1rem 1rem', 
      marginTop: 'auto',
      borderTop: '1px solid var(--surface-border)',
      background: 'linear-gradient(to bottom, transparent, rgba(15, 23, 42, 0.8))'
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
        
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '1.5rem', fontSize: '0.9rem' }}>
          <a href="https://www.tauqueeralam.com/about" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-muted)' }}>
            About Us
          </a>
          <a href="https://www.tauqueeralam.com/contact" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-muted)' }}>
            Contact Us
          </a>
          <Link to="/privacy-policy" style={{ color: 'var(--text-muted)' }}>
            Privacy Policy
          </Link>
          <Link to="/terms-conditions" style={{ color: 'var(--text-muted)' }}>
            Terms & Conditions
          </Link>
          <Link to="/disclaimer" style={{ color: 'var(--text-muted)' }}>
            Disclaimer
          </Link>
        </div>
        
        <p style={{ textAlign: 'center', color: 'var(--surface-border)', fontSize: '0.8rem', marginTop: '1rem' }}>
          &copy; {new Date().getFullYear()} Student Marketplace. By Tauqueer Alam.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
