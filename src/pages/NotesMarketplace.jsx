import React, { useState, useEffect } from 'react';
import Card from '../components/Card';
import Button from '../components/Button';
import SearchBar from '../components/SearchBar';
import Modal from '../components/Modal';
import { Upload, Filter, Star, Trash2, Share2, GraduationCap, Heart } from 'lucide-react';
import { getNotes, saveNote, deleteNote } from '../utils/storage';
import { toast } from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const NotesMarketplace = () => {
  const { user, toggleWishlist, wishlist } = useAuth();
  const [notes, setNotes] = useState([]);
  const [filteredNotes, setFilteredNotes] = useState([]);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [showMyCollegeOnly, setShowMyCollegeOnly] = useState(false);
  const courses = ['All', 'B.Tech', 'B.Sc', 'MBA', 'B.Pharma', 'Law', 'Media', 'Others'];

  // Form State
  const [formData, setFormData] = useState({ title: '', subject: '', course: 'B.Tech', semester: '', price: '', whatsapp: '' });

  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      const loadedNotes = await getNotes();
      setNotes(loadedNotes);
      setFilteredNotes(loadedNotes);
    };
    loadData();
  }, []);

  useEffect(() => {
    let result = notes;
    
    // Apply Search
    if (searchQuery) {
      result = result.filter(n => 
        n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (n.course && n.course.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (n.author && n.author.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }
    
    // Apply Filter (by course)
    if (activeFilter !== 'All') {
      result = result.filter(n => n.course === activeFilter);
    }
    
    // Apply Filter (by college)
    if (showMyCollegeOnly && user?.college && user.college !== 'Not specified') {
      result = result.filter(n => n.college === user.college);
    }
    
    setFilteredNotes(result);
  }, [searchQuery, activeFilter, showMyCollegeOnly, notes, user]);

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Auto-prefix 91 if a 10-digit number is provided
    let finalWhatsapp = formData.whatsapp.replace(/\D/g, '');
    if (finalWhatsapp.length === 10) {
      finalWhatsapp = '91' + finalWhatsapp;
    }

    try {
      const newNote = await saveNote({
        ...formData,
        whatsapp: finalWhatsapp,
        price: formData.price === '0' || formData.price === '' ? 'Free' : `₹${formData.price}`,
        semester: `Sem ${formData.semester}`,
        author: user?.name || 'Anonymous Student',
        authorId: user?.id || 'anon',
        college: user?.college || 'Not specified',
        rating: 5.0
      });
      setNotes([newNote, ...notes]);
      setFormData({ title: '', subject: '', course: 'B.Tech', semester: '', price: '', whatsapp: '' });
      setIsUploadModalOpen(false);
      toast.success('Notes uploaded successfully!');
    } catch (error) {
      console.error('Failed to upload note', error);
      toast.error('Failed to upload note. Check your connection.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleContactSeller = (note) => {
    const message = `Hi, I'm interested in your notes: "${note.title}" for ${note.subject} (${note.course}). Is it still available?`;
    const whatsappUrl = `https://wa.me/${note.whatsapp}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleShare = async (note) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Student Marketplace - ${note.title}`,
          text: `Check out notes for "${note.title}" (${note.subject}) on Student Marketplace!`,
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
      <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="text-gradient">Notes Hub</h1>
          <p style={{ color: 'var(--text-muted)' }}>Find top-rated notes from seniors</p>
        </div>
        <Button variant="primary" icon={<Upload size={18} />} onClick={() => {
          if (user) {
            if (user.emailVerified) {
              setIsUploadModalOpen(true);
            } else {
              toast.error('Please verify your email to upload notes.');
            }
          } else {
            toast.error('Please login to upload notes.');
            // Alternatively we could use navigate('/login') but we need to import useNavigate
          }
        }}>Upload</Button>
      </header>

      <SearchBar 
        placeholder="Search for courses, subjects, or authors..." 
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
        {user?.college && user.college !== 'Not specified' && (
          <Button 
            variant={showMyCollegeOnly ? "primary" : "outline"} 
            size="sm" 
            onClick={() => setShowMyCollegeOnly(!showMyCollegeOnly)}
            icon={<GraduationCap size={14} />}
            style={{ 
              whiteSpace: 'nowrap', 
              marginLeft: 'auto', 
              borderColor: showMyCollegeOnly ? 'transparent' : 'var(--accent-color)', 
              color: showMyCollegeOnly ? '#fff' : 'var(--accent-color)' 
            }}
          >
            My College Only
          </Button>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
        {filteredNotes.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No notes found.</p>
        ) : (
          filteredNotes.map(note => {
            const isSaved = wishlist?.some(w => w.id === note.id);
            return (
            <Card key={note.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', position: 'relative' }}>
              <button onClick={() => toggleWishlist(note)} style={{ position: 'absolute', top: '10px', right: '10px', background: 'var(--surface-solid)', border: '1px solid var(--surface-border)', borderRadius: '50%', padding: '0.5rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Heart size={18} fill={isSaved ? "var(--secondary-color)" : "transparent"} color={isSaved ? "var(--secondary-color)" : "var(--text-muted)"} />
              </button>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', paddingRight: '2.5rem' }}>
                <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem', background: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary-color)', borderRadius: 'var(--border-radius-pill)' }}>
                  {note.semester} • {note.course || note.subject}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.8rem', color: 'var(--warning)' }}>
                  <Star size={14} fill="currentColor" /> {note.rating}
                </span>
              </div>
              
              <h3 style={{ marginTop: '0.5rem', fontSize: '1.2rem' }}>{note.title}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                By {note.author} {note.college && note.college !== 'Not specified' ? `• ${note.college}` : ''}
              </p>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
                <span style={{ fontWeight: 'bold', fontSize: '1.1rem', color: note.price === 'Free' ? 'var(--success)' : 'var(--text-main)' }}>
                  {note.price}
                </span>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {(note.authorId === user?.id || (note.author === 'You' && !note.authorId) || user?.isAdmin) ? (
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={async () => {
                        if (window.confirm('Delete this note?')) {
                          await deleteNote(note.id);
                          setNotes(notes.filter(n => n.id !== note.id));
                          toast.success('Note deleted');
                        }
                      }}
                      style={{ color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.2)', padding: '0.5rem', flex: 1 }}
                    >
                      <Trash2 size={16} /> Delete
                    </Button>
                  ) : (
                    <Button variant="primary" size="sm" fullWidth onClick={() => handleContactSeller(note)}>Get Notes</Button>
                  )}
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => handleShare(note)}
                    style={{ padding: '0.5rem', minWidth: '40px' }}
                    title="Share these notes"
                  >
                    <Share2 size={16} />
                  </Button>
                </div>
              </div>
            </Card>
            );
          })
        )}
      </div>

      <Modal 
        isOpen={isUploadModalOpen} 
        onClose={() => setIsUploadModalOpen(false)} 
        title="Upload Notes"
      >
        <form onSubmit={handleUploadSubmit}>
          <div className="modal-form-group">
            <label>Title</label>
            <input 
              type="text" 
              placeholder="e.g., Data Structures & Algorithms" 
              required 
              value={formData.title} 
              onChange={e => setFormData({...formData, title: e.target.value})} 
            />
          </div>
          <div className="modal-form-group">
            <label>Course</label>
            <select 
              required 
              value={formData.course} 
              onChange={e => setFormData({...formData, course: e.target.value})}
            >
              {courses.filter(c => c !== 'All').map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="modal-form-group">
            <label>Subject</label>
            <input type="text" placeholder="e.g., Computer Science" required value={formData.subject} onChange={e => setFormData({...formData, subject: e.target.value})} />
          </div>
          <div className="modal-form-group">
            <label>Semester</label>
            <select required value={formData.semester} onChange={e => setFormData({...formData, semester: e.target.value})}>
              <option value="">Select Semester</option>
              {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
            </select>
          </div>
          <div className="modal-form-group">
            <label>Price (₹)</label>
            <input type="number" placeholder="Enter amount or 0 for free" required value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} />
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
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
            <Button variant="secondary" onClick={() => setIsUploadModalOpen(false)}>Cancel</Button>
            <Button variant="primary" type="submit" disabled={isLoading}>
              {isLoading ? 'Uploading...' : 'Submit'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default NotesMarketplace;
