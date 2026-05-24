import React, { useState, useEffect } from 'react';
import Card from '../components/Card';
import Button from '../components/Button';
import SearchBar from '../components/SearchBar';
import Modal from '../components/Modal';
import { Tag, Smartphone, Laptop, Calculator, Plus, Trash2 } from 'lucide-react';
import { getElectronics, saveElectronics, deleteElectronics } from '../utils/storage';
import { toast } from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const Electronics = () => {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [activeFilter, setActiveFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Form State
  const [formData, setFormData] = useState({ 
    title: '', 
    category: 'Calculators', 
    price: '', 
    condition: 'Good',
    whatsapp: ''
  });

  useEffect(() => {
    const loadData = async () => {
      const loadedItems = await getElectronics();
      setItems(loadedItems);
      setFilteredItems(loadedItems);
    };
    loadData();
  }, []);

  useEffect(() => {
    let result = items;
    if (searchQuery) {
      result = result.filter(item => 
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    if (activeFilter !== 'All') {
      result = result.filter(item => item.category === activeFilter);
    }
    setFilteredItems(result);
  }, [searchQuery, activeFilter, items]);

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    // Auto-prefix 91 if a 10-digit number is provided
    let finalWhatsapp = formData.whatsapp.replace(/\D/g, '');
    if (finalWhatsapp.length === 10) {
      finalWhatsapp = '91' + finalWhatsapp;
    }

    try {
      const icons = {
        'Calculators': '🧮',
        'Laptops': '💻',
        'Phones': '📱',
        'Accessories': '🖱️'
      };

      const newItem = await saveElectronics({
        ...formData,
        whatsapp: finalWhatsapp,
        price: `₹${formData.price}`,
        icon: icons[formData.category] || '🔌',
        sellerName: user?.name || 'Anonymous',
        sellerId: user?.id || 'anon'
      });

      setItems([newItem, ...items]);
      toast.success('Product listed successfully!');
      setIsAddModalOpen(false);
      setFormData({ title: '', category: 'Calculators', price: '', condition: 'Good', whatsapp: '' });
    } catch (error) {
      toast.error('Failed to list product.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleContactSeller = (item) => {
    const message = `Hi, I'm interested in buying your ${item.category}: "${item.title}". Is it still available?`;
    const whatsappUrl = `https://wa.me/${item.whatsapp}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="page-container">
      <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="text-gradient">Tech Marketplace</h1>
          <p style={{ color: 'var(--text-muted)' }}>Gadgets and accessories from students</p>
        </div>
        <Button variant="primary" icon={<Plus size={18} />} onClick={() => {
          if (user) {
            if (user.emailVerified) {
              setIsAddModalOpen(true);
            } else {
              toast.error('Please verify your email to list electronics.');
            }
          } else {
            toast.error('Please login to list electronics.');
          }
        }}>List Tech</Button>
      </header>

      <SearchBar placeholder="Search laptops, calculators, phones..." onSearch={(q) => setSearchQuery(q)} />

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
        {['All', 'Calculators', 'Laptops', 'Phones', 'Accessories'].map(filter => (
          <Button 
            key={filter}
            variant={activeFilter === filter ? 'primary' : 'outline'} 
            size="sm"
            onClick={() => setActiveFilter(filter)}
          >
            {filter}
          </Button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
        {filteredItems.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No items found.</p>
        ) : (
          filteredItems.map(item => (
            <Card key={item.id} style={{ display: 'flex', gap: '1rem', alignItems: 'center', padding: '1rem' }}>
              <div style={{ 
                width: '80px', 
                height: '80px', 
                background: 'var(--surface-solid)', 
                borderRadius: 'var(--border-radius-md)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                color: 'var(--accent-color)',
                fontSize: '2rem'
              }}>
                {item.icon}
              </div>
              
              <div style={{ flex: 1 }}>
                <h4 style={{ fontSize: '1rem', marginBottom: '0.2rem' }}>{item.title}</h4>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.category} • {item.condition}</span>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
                  <span style={{ fontWeight: 'bold', color: 'var(--primary-color)' }}>{item.price}</span>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {(item.sellerId === user?.id || (item.sellerName === 'You' && !item.sellerId) || user?.isAdmin) ? (
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={async () => {
                          if (window.confirm('Delete this listing?')) {
                            await deleteElectronics(item.id);
                            setItems(items.filter(i => i.id !== item.id));
                            toast.success('Listing deleted');
                          }
                        }}
                        style={{ color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.2)', padding: '0.5rem', flex: 1 }}
                      >
                        <Trash2 size={16} /> Delete
                      </Button>
                    ) : (
                      <Button variant="primary" size="sm" fullWidth onClick={() => handleContactSeller(item)}>Contact</Button>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      <Modal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        title="List Electronics"
      >
        <form onSubmit={handleAddSubmit}>
          <div className="modal-form-group">
            <label>Item Title</label>
            <input 
              type="text" 
              placeholder="e.g., Casio fx-991EX" 
              required 
              value={formData.title} 
              onChange={e => setFormData({...formData, title: e.target.value})} 
            />
          </div>
          <div className="modal-form-group">
            <label>Category</label>
            <select 
              value={formData.category} 
              onChange={e => setFormData({...formData, category: e.target.value})}
            >
              <option value="Calculators">Calculators</option>
              <option value="Laptops">Laptops</option>
              <option value="Phones">Phones</option>
              <option value="Accessories">Accessories</option>
            </select>
          </div>
          <div className="modal-form-group">
            <label>Condition</label>
            <select 
              value={formData.condition} 
              onChange={e => setFormData({...formData, condition: e.target.value})}
            >
              <option value="Like New">Like New</option>
              <option value="Good">Good</option>
              <option value="Fair">Fair</option>
            </select>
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
            <label>Price (₹)</label>
            <input 
              type="number" 
              placeholder="e.g., 500" 
              required 
              value={formData.price} 
              onChange={e => setFormData({...formData, price: e.target.value})} 
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
            <Button variant="secondary" onClick={() => setIsAddModalOpen(false)}>Cancel</Button>
            <Button variant="primary" type="submit" disabled={isLoading}>
              {isLoading ? 'Listing...' : 'List Item'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Electronics;
