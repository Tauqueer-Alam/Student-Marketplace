import React, { useState, useEffect } from 'react';
import Card from '../components/Card';
import Button from '../components/Button';
import SearchBar from '../components/SearchBar';
import Modal from '../components/Modal';
import { Plus, BookMarked, Trash2, Filter } from 'lucide-react';
import { getBooks, saveBook, deleteBook } from '../utils/storage';
import { toast } from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const SecondHandBooks = () => {
  const { user } = useAuth();
  const [books, setBooks] = useState([]);
  const [filteredBooks, setFilteredBooks] = useState([]);
  const [isSellModalOpen, setIsSellModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [isLoading, setIsLoading] = useState(false);

  const courses = ['All', 'B.Tech', 'B.Sc', 'MBA', 'B.Pharma', 'Law', 'Media', 'Others'];

  // Form State
  const [formData, setFormData] = useState({ 
    title: '', 
    author: '', 
    course: 'B.Tech',
    condition: 'Good', 
    originalPrice: '', 
    price: '', 
    whatsapp: '' 
  });

  useEffect(() => {
    const loadData = async () => {
      const loadedBooks = await getBooks();
      setBooks(loadedBooks);
      setFilteredBooks(loadedBooks);
    };
    loadData();
  }, []);

  useEffect(() => {
    let result = books;

    // Apply Search
    if (searchQuery) {
      result = result.filter(b => 
        b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (b.course && b.course.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (b.author && b.author.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    // Apply Filter (by course)
    if (activeFilter !== 'All') {
      result = result.filter(b => b.course === activeFilter);
    }

    setFilteredBooks(result);
  }, [searchQuery, activeFilter, books]);

  const handleSellSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    // Auto-prefix 91 if a 10-digit number is provided
    let finalWhatsapp = formData.whatsapp.replace(/\D/g, '');
    if (finalWhatsapp.length === 10) {
      finalWhatsapp = '91' + finalWhatsapp;
    }

    try {
      const newBook = await saveBook({
        ...formData,
        whatsapp: finalWhatsapp,
        price: `₹${formData.price}`,
        originalPrice: `₹${formData.originalPrice}`,
        sellerName: user?.name || 'Anonymous',
        sellerId: user?.id || 'anon',
        img: '📚' // Mock image since we aren't uploading files yet
      });
      setBooks([newBook, ...books]);
      setFormData({ title: '', author: '', course: 'B.Tech', condition: 'Good', originalPrice: '', price: '', whatsapp: '' });
      setIsSellModalOpen(false);
      toast.success('Book listed successfully!');
    } catch (error) {
      console.error('Failed to list book', error);
      toast.error('Failed to list book. Check your connection.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleContactSeller = (book) => {
    const message = `Hi, I'm interested in buying your book: "${book.title}" for ${book.course}. Is it still available?`;
    const whatsappUrl = `https://wa.me/${book.whatsapp}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="page-container">
      <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="text-gradient">Books Marketplace</h1>
          <p style={{ color: 'var(--text-muted)' }}>Buy and sell second-hand books</p>
        </div>
        <Button variant="primary" icon={<Plus size={18} />} onClick={() => {
          if (user) {
            if (user.emailVerified) {
              setIsSellModalOpen(true);
            } else {
              toast.error('Please verify your email to sell books.');
            }
          } else {
            toast.error('Please login to sell books.');
          }
        }}>Sell Book</Button>
      </header>

      <SearchBar 
        placeholder="Search by title, course, or author..." 
        onSearch={(q) => setSearchQuery(q)}
      />

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
        {courses.map(filter => (
          <Button 
            key={filter}
            variant={activeFilter === filter ? "primary" : "outline"} 
            size="sm" 
            onClick={() => setActiveFilter(filter)}
            icon={filter === 'All' ? <Filter size={14} /> : null}
            style={{ whiteSpace: 'nowrap' }}
          >
            {filter === 'All' ? 'All Courses' : filter}
          </Button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '1rem' }}>
        {filteredBooks.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No books found.</p>
        ) : (
          filteredBooks.map(book => (
            <Card key={book.id} style={{ padding: '1rem' }}>
              <div style={{ 
                height: '120px', 
                background: 'var(--surface-solid)', 
                borderRadius: 'var(--border-radius-sm)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                fontSize: '4rem',
                marginBottom: '1rem'
              }}>
                {book.img}
              </div>
              
              <h3 style={{ fontSize: '1.2rem', marginBottom: '0.3rem' }}>{book.title}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.8rem' }}>{book.course} • by {book.author} • {book.condition}</p>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.8rem' }}>
                <span style={{ fontWeight: 'bold', fontSize: '1.1rem', color: 'var(--primary-color)' }}>{book.price}</span>
                <span style={{ textDecoration: 'line-through', color: 'var(--text-muted)', fontSize: '0.8rem' }}>{book.originalPrice}</span>
              </div>
              
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.8rem' }}>
                {(book.sellerId === user?.id || (book.sellerName === 'You' && !book.sellerId) || user?.isAdmin) ? (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    fullWidth
                    onClick={async () => {
                      if (window.confirm('Delete this listing?')) {
                        await deleteBook(book.id);
                        setBooks(books.filter(b => b.id !== book.id));
                        toast.success('Listing deleted');
                      }
                    }}
                    style={{ color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.2)', padding: '0.5rem' }}
                  >
                    <Trash2 size={16} /> Delete
                  </Button>
                ) : (
                  <Button variant="secondary" size="sm" fullWidth onClick={() => handleContactSeller(book)}>Contact Seller</Button>
                )}
              </div>
            </Card>
          ))
        )}
      </div>

      <Modal 
        isOpen={isSellModalOpen} 
        onClose={() => setIsSellModalOpen(false)} 
        title="Sell a Book"
      >
        <form onSubmit={handleSellSubmit}>
          <div className="modal-form-group">
            <label>Book Title</label>
            <input 
              type="text" 
              placeholder="e.g., Introduction to Algorithms" 
              required 
              value={formData.title} 
              onChange={e => setFormData({...formData, title: e.target.value})} 
            />
          </div>
          <div className="modal-form-group">
            <label>Course / Department</label>
            <select 
              required 
              value={formData.course} 
              onChange={e => setFormData({...formData, course: e.target.value})}
            >
              {courses.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="modal-form-group">
            <label>Author</label>
            <input 
              type="text" 
              placeholder="e.g., Cormen" 
              required 
              value={formData.author} 
              onChange={e => setFormData({...formData, author: e.target.value})} 
            />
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
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="modal-form-group">
              <label>Original Price (₹)</label>
              <input 
                type="number" 
                placeholder="e.g., 1200" 
                required 
                value={formData.originalPrice} 
                onChange={e => setFormData({...formData, originalPrice: e.target.value})} 
              />
            </div>
            <div className="modal-form-group">
              <label>Your Price (₹)</label>
              <input 
                type="number" 
                placeholder="e.g., 600" 
                required 
                value={formData.price} 
                onChange={e => setFormData({...formData, price: e.target.value})} 
              />
            </div>
          </div> 
          <div className="modal-form-group">
            <label>Upload Image</label>
            <input type="file" accept="image/*" />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
            <Button variant="secondary" onClick={() => setIsSellModalOpen(false)}>Cancel</Button>
            <Button variant="primary" type="submit" disabled={isLoading}>
              {isLoading ? 'Listing...' : 'List Book'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default SecondHandBooks;
