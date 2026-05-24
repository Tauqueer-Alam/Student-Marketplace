import React from 'react';
import Card from '../components/Card';
import { Shield } from 'lucide-react';

const PrivacyPolicy = () => {
  return (
    <div className="page-container" style={{ paddingBottom: '5rem' }}>
      <header style={{ marginBottom: '2rem' }}>
        <h1 className="text-gradient" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Shield size={28} /> Privacy Policy
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>How we handle your data</p>
      </header>

      <Card style={{ padding: '2rem' }}>
        <h3 style={{ marginBottom: '1rem', color: 'var(--primary-color)' }}>1. Information We Collect</h3>
        <p style={{ marginBottom: '1.5rem', color: 'var(--text-muted)' }}>
          We collect information you provide directly to us when you create an account, update your profile, or list items on the marketplace. This includes your name, email address, phone number, and listing details.
        </p>

        <h3 style={{ marginBottom: '1rem', color: 'var(--primary-color)' }}>2. How We Use Information</h3>
        <p style={{ marginBottom: '1.5rem', color: 'var(--text-muted)' }}>
          We use the information we collect to operate and improve the Student Marketplace, to facilitate communication between buyers and sellers, and to ensure a safe environment for all users.
        </p>

        <h3 style={{ marginBottom: '1rem', color: 'var(--primary-color)' }}>3. Information Sharing</h3>
        <p style={{ marginBottom: '1.5rem', color: 'var(--text-muted)' }}>
          We do not sell or rent your personal information to third parties. Your contact information may be shared with other users only when you explicitly agree to list an item or contact a seller.
        </p>

        <h3 style={{ marginBottom: '1rem', color: 'var(--primary-color)' }}>4. Data Security</h3>
        <p style={{ color: 'var(--text-muted)' }}>
          We take reasonable measures to help protect information about you from loss, theft, misuse, and unauthorized access.
        </p>
      </Card>
    </div>
  );
};

export default PrivacyPolicy;
