import React, { useState, useEffect } from 'react';
import Card from '../components/Card';
import Button from '../components/Button';
import SearchBar from '../components/SearchBar';
import { Star, Share2, Heart } from 'lucide-react';
import { getTutors } from '../utils/storage';
import { toast } from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const TutorFreelance = () => {
  const { toggleWishlist, wishlist } = useAuth();
  const [services, setServices] = useState([]);
  const [filteredServices, setFilteredServices] = useState([]);
  const [activeFilter, setActiveFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const loadData = async () => {
      const loadedServices = await getTutors();
      setServices(loadedServices);
      setFilteredServices(loadedServices);
    };
    loadData();
  }, []);

  useEffect(() => {
    let result = services;
    if (searchQuery) {
      result = result.filter(s => 
        s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.provider.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.category.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    if (activeFilter !== 'All') {
      result = result.filter(s => s.category === activeFilter);
    }
    setFilteredServices(result);
  }, [searchQuery, activeFilter, services]);

  const handleShare = async (service) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Student Marketplace - ${service.title}`,
          text: `Check out ${service.provider}'s ${service.category} services on Student Marketplace!`,
          url: window.location.href,
        });
      } catch (error) {
        console.log('Error sharing:', error);
      }
    } else {
      toast.error('Sharing is not supported on this browser.');
    }
  };

  return (
    <div className="page-container">
      <header style={{ marginBottom: '2rem' }}>
        <h1 className="text-gradient">Services & Skills</h1>
        <p style={{ color: 'var(--text-muted)' }}>Hire talent or get academic help</p>
      </header>

      <SearchBar placeholder="Search skills, subjects, or freelancers..." onSearch={q => setSearchQuery(q)} />

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
        {['All', 'Tutoring', 'Design', 'Assignments'].map(filter => (
          <Button 
            key={filter}
            variant={activeFilter === filter ? 'primary' : 'outline'} 
            size="sm"
            onClick={() => setActiveFilter(filter)}
          >
            {filter === 'All' ? 'All Services' : filter}
          </Button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {filteredServices.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No services found.</p>
        ) : (
          filteredServices.map(service => {
            const isSaved = wishlist?.some(w => w.id === service.id);
            return (
            <Card key={service.id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', position: 'relative' }}>
              <div style={{ 
                width: '50px', 
                height: '50px', 
                background: 'var(--surface-color)', 
                borderRadius: '50%', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                color: 'var(--primary-color)',
                border: '1px solid var(--surface-border)',
                fontSize: '1.5rem'
              }}>
                {service.icon}
              </div>
              
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', paddingRight: '2rem' }}>
                  <h3 style={{ fontSize: '1rem', margin: 0 }}>{service.title}</h3>
                  <button 
                    onClick={() => toggleWishlist(service)} 
                    style={{ position: 'absolute', top: '10px', right: '10px', background: 'transparent', border: 'none', padding: '0.2rem', cursor: 'pointer', display: 'flex' }}
                  >
                    <Heart size={18} fill={isSaved ? "var(--secondary-color)" : "transparent"} color={isSaved ? "var(--secondary-color)" : "var(--text-muted)"} />
                  </button>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.1rem', fontSize: '0.8rem', color: 'var(--warning)' }}>
                    <Star size={12} fill="currentColor" /> {service.rating}
                  </span>
                </div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: '0.2rem 0' }}>By {service.provider} • {service.category}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
                  <span style={{ fontWeight: '500', fontSize: '0.9rem', color: 'var(--accent-color)' }}>{service.price}</span>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <Button variant="primary" size="sm" onClick={() => alert(`Booking ${service.title}...`)}>Book</Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => handleShare(service)}
                      style={{ padding: '0.5rem', minWidth: '40px' }}
                      title="Share this service"
                    >
                      <Share2 size={16} />
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
            );
          })
        )}
      </div>
    </div>
  );
};

export default TutorFreelance;
