import React from 'react';
import Card from '../components/Card';
import { AlertTriangle } from 'lucide-react';

const Disclaimer = () => {
  return (
    <div className="page-container" style={{ paddingBottom: '5rem' }}>
      <header style={{ marginBottom: '2rem' }}>
        <h1 className="text-gradient" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <AlertTriangle size={28} /> Disclaimer
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>Important information about our services</p>
      </header>

      <Card style={{ padding: '2rem' }}>
        <h3 style={{ marginBottom: '1rem', color: 'var(--primary-color)' }}>No Endorsement</h3>
        <p style={{ marginBottom: '1.5rem', color: 'var(--text-muted)' }}>
          The Student Marketplace does not endorse any specific items, sellers, or buyers on this platform. All transactions are made at your own risk.
        </p>

        <h3 style={{ marginBottom: '1rem', color: 'var(--primary-color)' }}>Information Accuracy</h3>
        <p style={{ marginBottom: '1.5rem', color: 'var(--text-muted)' }}>
          While we strive to keep information up to date, we make no representations or warranties of any kind about the completeness, accuracy, reliability, or suitability of the information, products, or services contained on the app.
        </p>

        <h3 style={{ marginBottom: '1rem', color: 'var(--primary-color)' }}>Financial Liability</h3>
        <p style={{ color: 'var(--text-muted)' }}>
          In no event will we be liable for any loss or damage including without limitation, indirect or consequential loss or damage, arising out of, or in connection with, the use of this marketplace. Always verify the quality of items before completing a purchase.
        </p>
      </Card>
    </div>
  );
};

export default Disclaimer;
