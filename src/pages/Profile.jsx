import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Button from '../components/Button';
import Card from '../components/Card';
import { LogOut, User, Mail, ShieldCheck, Package, Book, Home, Laptop } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getNotes, getBooks, getElectronics, getHostels } from '../utils/storage';

const Profile = () => {
  const { user, logout } = useAuth();
  const [myItems, setMyItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchMyListings = async () => {
      try {
        const [notes, books, tech, hostel] = await Promise.all([
          getNotes(),
          getBooks(),
          getElectronics(),
          getHostels()
        ]);

        const filteredNotes = notes.filter(n => n.authorId === user.id).map(n => ({ ...n, type: 'Note', icon: <Book size={16} /> }));
        const filteredBooks = books.filter(b => b.sellerId === user.id).map(b => ({ ...b, type: 'Book', icon: <Package size={16} /> }));
        const filteredTech = tech.filter(t => t.sellerId === user.id).map(t => ({ ...t, type: 'Tech', icon: <Laptop size={16} /> }));
        const filteredHostel = hostel.filter(h => h.posterId === user.id).map(h => ({ ...h, type: 'Hostel', icon: <Home size={16} /> }));

        setMyItems([...filteredNotes, ...filteredBooks, ...filteredTech, ...filteredHostel]);
      } catch (error) {
        console.error("Failed to fetch my items", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (user) fetchMyListings();
  }, [user]);

  return (
    <div className="page-container" style={{ paddingBottom: '5rem' }}>
      <header style={{ marginBottom: '2rem' }}>
        <h1 className="text-gradient">My Account</h1>
        <p style={{ color: 'var(--text-muted)' }}>Manage your profile and listings</p>
      </header>

      <Card style={{ padding: '2rem', textAlign: 'center', marginBottom: '2rem' }}>
        <div style={{ 
          width: '80px', 
          height: '80px', 
          background: 'var(--surface-color)', 
          borderRadius: '50%', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          fontSize: '2.5rem',
          margin: '0 auto 1rem',
          border: '2px solid var(--primary-color)'
        }}>
          {user?.avatar || '🎓'}
        </div>
        
        <h2 style={{ marginBottom: '0.5rem' }}>{user?.name || 'Student'}</h2>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          <Mail size={14} /> {user?.email || 'student@college.edu'}
        </div>
      </Card>

      <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Package size={20} color="var(--primary-color)" /> My Active Listings ({myItems.length})
      </h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
        {isLoading ? (
          <p style={{ color: 'var(--text-muted)' }}>Loading your listings...</p>
        ) : myItems.length === 0 ? (
          <Card style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', borderStyle: 'dashed' }}>
            <p>You haven't posted any items yet.</p>
            <Button variant="text" size="sm" style={{ marginTop: '0.5rem' }}>Start Selling</Button>
          </Card>
        ) : (
          myItems.map((item, index) => (
            <Card key={index} style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ 
                padding: '0.8rem', 
                background: 'var(--surface-solid)', 
                borderRadius: 'var(--border-radius-sm)', 
                color: 'var(--primary-color)' 
              }}>
                {item.icon}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{item.type}</div>
                <h4 style={{ margin: 0 }}>{item.title}</h4>
              </div>
              <div style={{ fontWeight: 'bold', color: 'var(--accent-color)' }}>{item.price || item.rent}</div>
            </Card>
          ))
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <h3 style={{ marginTop: '1rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ShieldCheck size={20} color="var(--primary-color)" /> App Information
        </h3>
        
        <Card style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <a href="https://www.tauqueeralam.com/about" target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.5rem 0', color: 'var(--text-main)', textDecoration: 'none' }}>
            <span style={{ color: 'var(--primary-color)' }}>•</span> About Us
          </a>
          <div style={{ height: '1px', background: 'var(--surface-border)' }}></div>
          <a href="https://www.tauqueeralam.com/contact" target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.5rem 0', color: 'var(--text-main)', textDecoration: 'none' }}>
            <span style={{ color: 'var(--primary-color)' }}>•</span> Contact Us
          </a>
          <div style={{ height: '1px', background: 'var(--surface-border)' }}></div>
          <Link to="/privacy-policy" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.5rem 0', color: 'var(--text-main)', textDecoration: 'none' }}>
            <span style={{ color: 'var(--primary-color)' }}>•</span> Privacy Policy
          </Link>
          <div style={{ height: '1px', background: 'var(--surface-border)' }}></div>
          <Link to="/terms-conditions" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.5rem 0', color: 'var(--text-main)', textDecoration: 'none' }}>
            <span style={{ color: 'var(--primary-color)' }}>•</span> Terms & Conditions
          </Link>
          <div style={{ height: '1px', background: 'var(--surface-border)' }}></div>
          <Link to="/disclaimer" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.5rem 0', color: 'var(--text-main)', textDecoration: 'none' }}>
            <span style={{ color: 'var(--primary-color)' }}>•</span> Disclaimer
          </Link>
        </Card>

        <Card style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer', border: '1px solid rgba(239, 68, 68, 0.2)', marginTop: '1rem' }} onClick={logout}>
          <div style={{ padding: '0.5rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: 'var(--border-radius-sm)', color: 'var(--danger)' }}>
            <LogOut size={20} />
          </div>
          <div style={{ flex: 1 }}>
            <h4 style={{ margin: 0, color: 'var(--danger)' }}>Log Out</h4>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Sign out of your account</span>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Profile;
