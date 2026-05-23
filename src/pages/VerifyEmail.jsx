import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from '../components/Button';
import { Mail, RefreshCw } from 'lucide-react';
import { toast } from 'react-hot-toast';

const VerifyEmail = () => {
  const { user, resendVerification, logout } = useAuth();
  const navigate = useNavigate();
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    // If there is no user, they shouldn't be here
    if (!user) {
      navigate('/login');
    } else if (user.emailVerified) {
      // If they are already verified, send them to the home page
      navigate('/');
    }
  }, [user, navigate]);

  const handleResend = async () => {
    setIsResending(true);
    try {
      await resendVerification();
      toast.success('Verification email sent! Check your inbox.');
    } catch (error) {
      if (error.code === 'auth/too-many-requests') {
        toast.error('Too many requests. Please wait a minute before trying again.');
      } else {
        toast.error('Failed to send verification email. Try again later.');
      }
    } finally {
      setIsResending(false);
    }
  };

  const handleRefresh = () => {
    // Reload the page so Firebase Auth state updates
    window.location.reload();
  };

  return (
    <div className="page-container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: '1rem' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '500px', padding: '3rem 2rem', textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem', color: 'var(--primary-color)' }}>
          <Mail size={56} />
        </div>
        <h1 className="text-gradient" style={{ marginBottom: '1rem', fontSize: '2rem' }}>Verify Your Email</h1>
        
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '1.1rem', lineHeight: '1.6' }}>
          We've sent a verification link to:<br/>
          <strong style={{ color: 'var(--text-light)', display: 'inline-block', marginTop: '0.5rem' }}>
            {user?.email}
          </strong>
        </p>

        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '0.95rem', lineHeight: '1.6' }}>
          Please click the link in that email to verify your account and gain full access to the marketplace. 
          If you don't see it, <span style={{ color: 'var(--primary-color)', fontWeight: '600', padding: '0.2rem 0.5rem', backgroundColor: 'rgba(99, 102, 241, 0.1)', borderRadius: '4px' }}>check your spam folder</span>.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Button 
            variant="primary" 
            onClick={handleRefresh}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '1rem' }}
          >
            <RefreshCw size={18} />
            I've verified my email
          </Button>

          <Button 
            variant="secondary" 
            onClick={handleResend}
            disabled={isResending}
            style={{ padding: '1rem' }}
          >
            {isResending ? 'Sending...' : 'Resend Verification Email'}
          </Button>

          <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-color, #333)' }}>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1rem', fontSize: '0.9rem' }}>
              Wrong email or want to use a different account?
            </p>
            <Button 
              variant="outline" 
              onClick={async () => {
                await logout();
                navigate('/login');
              }}
              style={{ width: '100%', padding: '0.75rem' }}
            >
              Log Out
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmail;
