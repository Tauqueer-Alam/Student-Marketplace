import { 
  collection, 
  getDocs, 
  addDoc, 
  query, 
  orderBy, 
  serverTimestamp, 
  deleteDoc, 
  doc 
} from 'firebase/firestore';
import { db } from '../firebase';

// Helper to fetch documents from a collection
const fetchCollection = async (collectionName) => {
  try {
    const q = query(collection(db, collectionName), orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error(`Error fetching ${collectionName}:`, error);
    return [];
  }
};

// Helper to add a document to a collection
const addDocument = async (collectionName, data) => {
  try {
    const docRef = await addDoc(collection(db, collectionName), {
      ...data,
      createdAt: serverTimestamp()
    });
    return {
      id: docRef.id,
      ...data,
      // Provide a mock timestamp for immediate UI update
      createdAt: new Date()
    };
  } catch (error) {
    console.error(`Error adding to ${collectionName}:`, error);
    throw error;
  }
};

// Helper to delete a document
const deleteDocument = async (collectionName, id) => {
  try {
    await deleteDoc(doc(db, collectionName, id));
  } catch (error) {
    console.error(`Error deleting from ${collectionName}:`, error);
    throw error;
  }
};

export const getNotes = () => fetchCollection('notes');
export const saveNote = (note) => addDocument('notes', note);
export const deleteNote = (id) => deleteDocument('notes', id);

export const getBooks = () => fetchCollection('books');
export const saveBook = (book) => addDocument('books', book);
export const deleteBook = (id) => deleteDocument('books', id);

export const getElectronics = () => fetchCollection('electronics');
export const saveElectronics = (item) => addDocument('electronics', item);
export const deleteElectronics = (id) => deleteDocument('electronics', id);

export const getHostels = () => fetchCollection('hostels');
export const saveHostel = (hostel) => addDocument('hostels', hostel);
export const deleteHostel = (id) => deleteDocument('hostels', id);

export const getTutors = () => fetchCollection('tutors');
export const saveTutor = (tutor) => addDocument('tutors', tutor);
export const deleteTutor = (id) => deleteDocument('tutors', id);
