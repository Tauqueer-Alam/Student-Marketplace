import React, { useState, useEffect } from 'react';
import Card from '../components/Card';
import Button from '../components/Button';
import SearchBar from '../components/SearchBar';
import Modal from '../components/Modal';
import { MapPin, User, Home as HomeIcon, Plus, Trash2 } from 'lucide-react';
import { getHostels, saveHostel, deleteHostel } from '../utils/storage';
import { toast } from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const HostelRoommates = () => {
  const { user } = useAuth();
  const [listings, setListings] = useState([]);
  const [filteredListings, setFilteredListings] = useState([]);
  const [activeFilter, setActiveFilter] = useState('All'); // All, PG, Roommate
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Form State
  const [formData, setFormData] = useState({ 
    title: '', 
    type: 'PG', 
    location: '', 
    rent: '',
    preferences: '',
    whatsapp: ''
  });

  useEffect(() => {
    const loadData = async () => {
      const loadedListings = await getHostels();
      setListings(loadedListings);
      setFilteredListings(loadedListings);
    };
    loadData();
  }, []);

  useEffect(() => {
    let result = listings;
    if (searchQuery) {
      result = result.filter(item => 
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.preferences.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    if (activeFilter !== 'All') {
      result = result.filter(item => item.type === activeFilter);
    }
    setFilteredListings(result);
  }, [searchQuery, activeFilter, listings]);

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    // Auto-prefix 91 if a 10-digit number is provided
    let finalWhatsapp = formData.whatsapp.replace(/\D/g, '');
    if (finalWhatsapp.length === 10) {
      finalWhatsapp = '91' + finalWhatsapp;
    }

    try {
      const newItem = await saveHostel({
        ...formData,
        whatsapp: finalWhatsapp,
        rent: `₹${formData.rent}/mo`,
        posterName: user?.name || 'Anonymous',
        posterId: user?.id || 'anon'
      });

      setListings([newItem, ...listings]);
      toast.success('Listing posted successfully!');
      setIsAddModalOpen(false);
      setFormData({ title: '', type: 'PG', location: '', rent: '', preferences: '', whatsapp: '' });
    } catch (error) {
      toast.error('Failed to post listing.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleContactPoster = (listing) => {
    const message = `Hi, I saw your ad for "${listing.title}" in ${listing.location} on the Student Marketplace. Is it still available?`;
    const whatsappUrl = `https://wa.me/${listing.whatsapp}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="page-container">
      <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="text-gradient">Accommodation</h1>
          <p style={{ color: 'var(--text-muted)' }}>Find PGs and perfect roommates</p>
        </div>
        <Button variant="primary" icon={<Plus size={18} />} onClick={() => {
          if (user) {
            if (user.emailVerified) {
              setIsAddModalOpen(true);
            } else {
              toast.error('Please verify your email to post ads.');
            }
          } else {
            toast.error('Please login to post ads.');
          }
        }}>Post Ad</Button>
      </header>

      <SearchBar placeholder="Search location or preferences..." onSearch={q => setSearchQuery(q)} />

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <Button variant={activeFilter === 'Roommate' ? 'primary' : 'secondary'} style={{ flex: 1 }} onClick={() => setActiveFilter(activeFilter === 'Roommate' ? 'All' : 'Roommate')}>Find Roommate</Button>
        <Button variant={activeFilter === 'PG' ? 'primary' : 'secondary'} style={{ flex: 1 }} onClick={() => setActiveFilter(activeFilter === 'PG' ? 'All' : 'PG')}>Explore PGs</Button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem' }}>
        {filteredListings.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No listings found.</p>
        ) : (
          filteredListings.map(listing => (
              <Card 
                key={listing.id} 
                style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', cursor: listing.posterId === user?.id ? 'default' : 'pointer' }} 
                onClick={() => listing.posterId !== user?.id && handleContactPoster(listing)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ 
                    display: 'inline-flex', 
                    alignItems: 'center', 
                    gap: '0.2rem',
                    fontSize: '0.75rem', 
                    padding: '0.2rem 0.6rem', 
                    background: listing.type === 'PG' ? 'rgba(236, 72, 153, 0.1)' : 'rgba(20, 184, 166, 0.1)', 
                    color: listing.type === 'PG' ? 'var(--secondary-color)' : 'var(--accent-color)', 
                    borderRadius: 'var(--border-radius-pill)' 
                  }}>
                    {listing.type === 'PG' ? <HomeIcon size={12} /> : <User size={12} />}
                    {listing.type}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                    <span style={{ fontWeight: 'bold', color: 'var(--text-main)' }}>{listing.rent}</span>
                    {(listing.posterId === user?.id || (listing.posterName === 'You' && !listing.posterId) || user?.isAdmin) && (
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={async (e) => {
                          e.stopPropagation();
                          if (window.confirm('Delete this ad?')) {
                            await deleteHostel(listing.id);
                            setListings(listings.filter(l => l.id !== listing.id));
                            toast.success('Ad deleted');
                          }
                        }}
                        style={{ color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.2)', padding: '0.5rem' }}
                      >
                        <Trash2 size={16} /> Delete
                      </Button>
                    )}
                  </div>
                </div>
                
                <h3 style={{ fontSize: '1.1rem' }}>{listing.title}</h3>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  <MapPin size={14} /> {listing.location}
                </div>
                
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', borderTop: '1px solid var(--surface-border)', paddingTop: '0.8rem', marginTop: '0.2rem' }}>
                  <strong>Prefs:</strong> {listing.preferences}
                </div>
              </Card>
            ))
          )}
        </div>

        <Modal 
          isOpen={isAddModalOpen} 
          onClose={() => setIsAddModalOpen(false)} 
          title="Post Accommodation Ad"
        >
          <form onSubmit={handleAddSubmit}>
            <div className="modal-form-group">
              <label>Listing Title</label>
              <input 
                type="text" 
                placeholder="e.g., Looking for flatmate in North Campus" 
                required 
                value={formData.title} 
                onChange={e => setFormData({...formData, title: e.target.value})} 
              />
            </div>
            <div className="modal-form-group">
              <label>Listing Type</label>
              <select 
                value={formData.type} 
                onChange={e => setFormData({...formData, type: e.target.value})}
              >
                <option value="PG">PG</option>
                <option value="Roommate">Roommate</option>
              </select>
            </div>
            <div className="modal-form-group">
              <label>Location</label>
              <input 
                type="text" 
                placeholder="e.g., University Road" 
                required 
                value={formData.location} 
                onChange={e => setFormData({...formData, location: e.target.value})} 
              />
            </div>
            <div className="modal-form-group">
              <label>WhatsApp Number</label>
              <input 
                type="tel" 
                placeholder="e.g., 9876543210" 
                required 
                value={formData.whatsapp} 
                onChange={e => setFormData({...formData, whatsapp: e.target.value})} 
              />
            </div>
            <div className="modal-form-group">
              <label>Monthly Rent (₹)</label>
              <input 
                type="number" 
                placeholder="e.g., 6000" 
                required 
                value={formData.rent} 
                onChange={e => setFormData({...formData, rent: e.target.value})} 
              />
            </div>
            <div className="modal-form-group">
              <label>Preferences / Details</label>
              <textarea 
                placeholder="e.g., Veg only, Wi-Fi included..." 
                required 
                rows="3"
                style={{ width: '100%', padding: '0.8rem', borderRadius: 'var(--border-radius-sm)', background: 'var(--surface-color)', border: '1px solid var(--surface-border)', color: 'var(--text-main)', outline: 'none' }}
                value={formData.preferences} 
                onChange={e => setFormData({...formData, preferences: e.target.value})} 
              ></textarea>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
              <Button variant="secondary" onClick={() => setIsAddModalOpen(false)}>Cancel</Button>
              <Button variant="primary" type="submit" disabled={isLoading}>
                {isLoading ? 'Posting...' : 'Post Ad'}
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    );
  };

export default HostelRoommates;
