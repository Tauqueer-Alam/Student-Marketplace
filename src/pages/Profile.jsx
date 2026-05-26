import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Button from '../components/Button';
import Card from '../components/Card';
import { LogOut, User, Mail, Package, Book, Home, Laptop, GraduationCap, Edit2, Heart, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { getNotes, getBooks, getElectronics, getHostels, deleteNote, deleteBook, deleteElectronics, deleteHostel } from '../utils/storage';
import Modal from '../components/Modal';
import { toast } from 'react-hot-toast';

const Profile = () => {
  const { user, logout, updateCollege, wishlist, toggleWishlist } = useAuth();
  const navigate = useNavigate();
  const [myItems, setMyItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLogoutHovered, setIsLogoutHovered] = useState(false);
  const [isEditCollegeModalOpen, setIsEditCollegeModalOpen] = useState(false);
  const [newCollege, setNewCollege] = useState('');
  const [isSaving, setIsSaving] = useState(false);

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

  const handleUpdateCollege = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updateCollege(newCollege);
      toast.success('College updated successfully!');
      setIsEditCollegeModalOpen(false);
    } catch (error) {
      toast.error('Failed to update college.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteItem = async (item) => {
    if (!window.confirm('Delete this listing permanently?')) return;
    
    try {
      if (item.type === 'Note') await deleteNote(item.id);
      else if (item.type === 'Book') await deleteBook(item.id);
      else if (item.type === 'Tech') await deleteElectronics(item.id);
      else if (item.type === 'Hostel') await deleteHostel(item.id);
      
      setMyItems(myItems.filter(i => i.id !== item.id));
      toast.success(`${item.type} listing deleted`);
    } catch (error) {
      toast.error('Failed to delete listing');
    }
  };

  const openEditModal = () => {
    setNewCollege(user?.college === 'Not specified' ? '' : (user?.college || ''));
    setIsEditCollegeModalOpen(true);
  };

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
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            <Mail size={14} /> {user?.email || 'student@college.edu'}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', color: 'var(--accent-color)', fontSize: '0.9rem' }}>
            <GraduationCap size={14} /> {user?.college || 'Not specified'}
            <button 
              onClick={openEditModal}
              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '0.2rem', display: 'flex' }}
              title="Edit College"
            >
              <Edit2 size={12} />
            </button>
          </div>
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
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => handleDeleteItem(item)} 
                style={{ padding: '0.5rem', color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.2)' }}
              >
                <Trash2 size={16} />
              </Button>
            </Card>
          ))
        )}
      </div>

      <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '2rem' }}>
        <Heart size={20} color="var(--secondary-color)" fill="var(--secondary-color)" /> My Wishlist ({wishlist?.length || 0})
      </h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
        {wishlist?.length === 0 ? (
          <Card style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', borderStyle: 'dashed' }}>
            <p>Your wishlist is empty.</p>
          </Card>
        ) : (
          wishlist?.map((item, index) => {
            const handleWishlistClick = () => {
              if (item.subject) navigate('/notes');
              else if (item.originalPrice || item.author) navigate('/books');
              else if (item.serviceType) navigate('/services');
              else if (item.occupancy) navigate('/accommodation');
              else navigate('/tech');
            };

            return (
            <Card 
              key={index} 
              style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer', transition: 'transform 0.2s' }}
              onClick={handleWishlistClick}
            >
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  {item.course || item.category || item.type || 'Saved Item'}
                </div>
                <h4 style={{ margin: 0 }}>{item.title}</h4>
              </div>
              <div style={{ fontWeight: 'bold', color: 'var(--accent-color)' }}>{item.price || item.rent}</div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={(e) => {
                  e.stopPropagation();
                  toggleWishlist(item);
                }} 
                style={{ padding: '0.5rem', color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.2)' }}
              >
                <Trash2 size={16} />
              </Button>
            </Card>
            );
          })
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <Card 
          style={{ 
            padding: '1rem', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '1rem', 
            cursor: 'pointer', 
            border: '1px solid rgba(239, 68, 68, 0.2)', 
            marginTop: '1rem',
            background: isLogoutHovered ? 'rgba(239, 68, 68, 0.05)' : 'var(--surface-color)',
            transform: isLogoutHovered ? 'translateY(-2px)' : 'none',
            transition: 'all 0.2s ease'
          }} 
          onClick={logout}
          onMouseEnter={() => setIsLogoutHovered(true)}
          onMouseLeave={() => setIsLogoutHovered(false)}
        >
          <div style={{ padding: '0.5rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: 'var(--border-radius-sm)', color: 'var(--danger)' }}>
            <LogOut size={20} />
          </div>
          <div style={{ flex: 1 }}>
            <h4 style={{ margin: 0, color: 'var(--danger)' }}>Log Out</h4>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Sign out of your account</span>
          </div>
        </Card>
      </div>

      <Modal 
        isOpen={isEditCollegeModalOpen} 
        onClose={() => setIsEditCollegeModalOpen(false)} 
        title="Update College"
      >
        <form onSubmit={handleUpdateCollege}>
          <div className="modal-form-group">
            <label>College / University Name</label>
            <input 
              type="text" 
              list="college-list-profile"
              placeholder="e.g., Delhi University" 
              required 
              value={newCollege}
              onChange={(e) => setNewCollege(e.target.value)}
              disabled={isSaving}
            />
            <datalist id="college-list-profile">
              <option value="Delhi University (DU)" />
              <option value="IP University (GGSIPU)" />
              <option value="IIT Delhi" />
              <option value="Gurugram University" />
              <option value="Amity University" />
              <option value="Jamia Millia Islamia" />
              <option value="Jawaharlal Nehru University (JNU)" />
              <option value="DTU (Delhi Technological University)" />
              <option value="NSUT (Netaji Subhas University of Technology)" />
            </datalist>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
            <Button variant="secondary" onClick={() => setIsEditCollegeModalOpen(false)}>Cancel</Button>
            <Button variant="primary" type="submit" disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Profile;
