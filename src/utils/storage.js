import { 
  collection, 
  getDocs, 
  addDoc, 
  query, 
  orderBy, 
  serverTimestamp, 
  deleteDoc, 
  doc,
  setDoc,
  getDoc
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

export const saveUserProfile = async (userId, data) => {
  try {
    await setDoc(doc(db, 'users', userId), data, { merge: true });
  } catch (error) {
    console.error('Error saving user profile:', error);
  }
};

export const getUserProfile = async (userId) => {
  try {
    const docSnap = await getDoc(doc(db, 'users', userId));
    return docSnap.exists() ? docSnap.data() : null;
  } catch (error) {
    console.error('Error getting user profile:', error);
    return null;
  }
};

// --- Storage Utilities (Using ImgBB for free hosting) ---
// IMPORTANT: Get a free API key from https://api.imgbb.com/ and paste it below
const IMGBB_API_KEY = 'ee46164a553ffa5ec74847400cc1ae54'; 

export const uploadImage = async (file, path) => {
  if (!file) return null;
  
  if (IMGBB_API_KEY === 'YOUR_API_KEY_HERE') {
    throw new Error("Please add your ImgBB API Key in src/utils/storage.js");
  }

  try {
    const formData = new FormData();
    formData.append('image', file);
    
    const response = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, {
      method: 'POST',
      body: formData
    });
    
    const data = await response.json();
    if (data.success) {
      return data.data.url; // Returns the public direct image URL
    } else {
      throw new Error(data.error.message);
    }
  } catch (error) {
    console.error('Error uploading image to ImgBB:', error);
    throw error;
  }
};

// --- Wishlist Utilities ---
export const addToWishlist = async (userId, itemData) => {
  try {
    // We use the item ID as the document ID in the wishlist subcollection
    // so we can easily check if it exists and remove it later.
    await setDoc(doc(db, `users/${userId}/wishlist`, itemData.id), {
      ...itemData,
      savedAt: serverTimestamp()
    });
  } catch (error) {
    console.error('Error adding to wishlist:', error);
    throw error;
  }
};

export const removeFromWishlist = async (userId, itemId) => {
  try {
    await deleteDoc(doc(db, `users/${userId}/wishlist`, itemId));
  } catch (error) {
    console.error('Error removing from wishlist:', error);
    throw error;
  }
};

export const getWishlist = async (userId) => {
  try {
    const q = query(collection(db, `users/${userId}/wishlist`), orderBy('savedAt', 'desc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      ...doc.data(),
      id: doc.id // ensuring we have the id
    }));
  } catch (error) {
    console.error('Error getting wishlist:', error);
    return [];
  }
};

