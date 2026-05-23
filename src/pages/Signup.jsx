import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from '../components/Button';
import { GraduationCap } from 'lucide-react';
import { toast } from 'react-hot-toast';

const Signup = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const getFriendlyErrorMessage = (code) => {
    switch (code) {
      case 'auth/email-already-in-use':
        return 'This email is already registered. Please sign in.';
      case 'auth/invalid-email':
        return 'The email address is badly formatted.';
      case 'auth/weak-password':
        return 'The password is too weak. Please use at least 6 characters.';
      default:
        return 'An error occurred during sign up. Please try again.';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (name && email && password) {
        await register(name, email, password);
        toast.success('Account created! Please verify your email.');
        navigate('/verify-email');
      }
    } catch (err) {
      const message = getFriendlyErrorMessage(err.code);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="page-container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: '1rem' }}>
      
      <div className="glass-panel" style={{ width: '100%', maxWidth: '400px', padding: '2rem', textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem', color: 'var(--primary-color)' }}>
          <GraduationCap size={48} />
        </div>
        <h1 className="text-gradient" style={{ marginBottom: '0.5rem', fontSize: '2rem' }}>Create Account</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Join the student marketplace</p>

        <form onSubmit={handleSubmit} style={{ textAlign: 'left' }}>
          <div className="modal-form-group">
            <label>Full Name</label>
            <input 
              type="text" 
              placeholder="John Doe" 
              required 
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isLoading}
            />
          </div>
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
          <div className="modal-form-group">
            <label>Password</label>
            <input 
              type="password" 
              placeholder="Create a password" 
              required 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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
            {isLoading ? 'Creating account...' : 'Sign Up'}
          </Button>
        </form>

        <div style={{ marginTop: '1.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--primary-color)' }}>Sign in</Link>
        </div>
      </div>
    </div>
  );
};

export default Signup;
