import React from 'react';
import Card from '../components/Card';
import { FileText } from 'lucide-react';

const TermsConditions = () => {
  return (
    <div className="page-container" style={{ paddingBottom: '5rem' }}>
      <header style={{ marginBottom: '2rem' }}>
        <h1 className="text-gradient" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <FileText size={28} /> Terms & Conditions
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>Rules for using our platform</p>
      </header>

      <Card style={{ padding: '2rem' }}>
        <h3 style={{ marginBottom: '1rem', color: 'var(--primary-color)' }}>1. Acceptance of Terms</h3>
        <p style={{ marginBottom: '1.5rem', color: 'var(--text-muted)' }}>
          By accessing or using the Student Marketplace, you agree to be bound by these Terms and Conditions. If you do not agree, please do not use our services.
        </p>

        <h3 style={{ marginBottom: '1rem', color: 'var(--primary-color)' }}>2. User Conduct</h3>
        <p style={{ marginBottom: '1.5rem', color: 'var(--text-muted)' }}>
          You agree to use the marketplace only for lawful purposes. You must not post fake listings, spam, or abusive content. We reserve the right to suspend or terminate accounts that violate these terms.
        </p>

        <h3 style={{ marginBottom: '1rem', color: 'var(--primary-color)' }}>3. Transactions</h3>
        <p style={{ marginBottom: '1.5rem', color: 'var(--text-muted)' }}>
          The Student Marketplace acts only as a platform to connect buyers and sellers. We are not responsible for the quality, safety, or legality of the items listed, nor the ability of sellers to sell items or the ability of buyers to pay for items.
        </p>

        <h3 style={{ marginBottom: '1rem', color: 'var(--primary-color)' }}>4. Modifications to the Service</h3>
        <p style={{ color: 'var(--text-muted)' }}>
          We reserve the right to modify or discontinue, temporarily or permanently, the service with or without notice at any time.
        </p>
      </Card>
    </div>
  );
};

export default TermsConditions;
