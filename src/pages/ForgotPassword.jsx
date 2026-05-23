import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from '../components/Button';
import { KeyRound, ArrowLeft } from 'lucide-react';
import { toast } from 'react-hot-toast';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { resetPassword } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      await resetPassword(email);
      toast.success('Password reset email sent! Check your inbox (and spam folder).');
      navigate('/login');
    } catch (err) {
      console.error('Password reset error:', err);
      toast.error(err.message || 'Failed to send reset email. Please check the email address.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="page-container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: '1rem' }}>
      
      <div className="glass-panel" style={{ width: '100%', maxWidth: '400px', padding: '2rem', textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem', color: 'var(--primary-color)' }}>
          <KeyRound size={48} />
        </div>
        <h1 className="text-gradient" style={{ marginBottom: '0.5rem', fontSize: '2rem' }}>Reset Password</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Enter your email to receive a password reset link</p>

        <form onSubmit={handleSubmit} style={{ textAlign: 'left' }}>
          <div className="modal-form-group">
            <label>Email Address</label>
            <input 
              type="email" 
              placeholder="you@college.edu" 
              required 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
            />
          </div>
          
          <Button 
            variant="primary" 
            fullWidth 
            type="submit" 
            style={{ marginTop: '1rem', padding: '1rem' }}
            disabled={isLoading}
          >
            {isLoading ? 'Sending...' : 'Send Reset Link'}
          </Button>
        </form>

        <div style={{ marginTop: '1.5rem', fontSize: '0.9rem' }}>
          <Link to="/login" style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
            <ArrowLeft size={16} /> Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
