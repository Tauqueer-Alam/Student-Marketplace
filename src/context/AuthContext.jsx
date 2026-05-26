import React, { createContext, useState, useEffect, useContext } from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  sendPasswordResetEmail,
  updateProfile,
  sendEmailVerification
} from 'firebase/auth';
import { auth } from '../firebase';
import { saveUserProfile, getUserProfile, getWishlist, addToWishlist, removeFromWishlist } from '../utils/storage';
import { toast } from 'react-hot-toast';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [wishlist, setWishlist] = useState([]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        // List of admin emails
        const adminEmails = ['tauqueeralam715@gmail.com', 'tauqueer0410@gmail.com', 'admin@tauqueeralam.com', 'tauqueeralam@gmail.com'];
        const userEmail = currentUser.email?.toLowerCase();
        const isAdmin = adminEmails.includes(userEmail);

        // Fetch custom user profile (like college name)
        const userProfile = await getUserProfile(currentUser.uid);

        setUser({
          id: currentUser.uid,
          email: currentUser.email,
          name: currentUser.displayName || currentUser.email.split('@')[0],
          avatar: '🎓',
          emailVerified: currentUser.emailVerified,
          isAdmin: isAdmin,
          college: userProfile?.college || 'Not specified'
        });
        
        // Fetch user's wishlist
        const userWishlist = await getWishlist(currentUser.uid);
        setWishlist(userWishlist);

      } else {
        setUser(null);
        setWishlist([]);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const register = async (name, email, password, college) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(userCredential.user, { displayName: name });
    
    // Save custom fields like college to Firestore
    if (college) {
      await saveUserProfile(userCredential.user.uid, { college });
    }

    await sendEmailVerification(userCredential.user);
  };

  const login = async (email, password) => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  const logout = async () => {
    await signOut(auth);
  };

  const resetPassword = async (email) => {
    await sendPasswordResetEmail(auth, email);
  };

  const resendVerification = async () => {
    if (auth.currentUser) {
      await sendEmailVerification(auth.currentUser);
    }
  };

  const updateCollege = async (collegeName) => {
    if (user && user.id) {
      await saveUserProfile(user.id, { college: collegeName });
      setUser({ ...user, college: collegeName });
    }
  };

  const toggleWishlist = async (item) => {
    if (!user) {
      toast.error('Please login to save items.');
      return;
    }
    
    const isSaved = wishlist.some(w => w.id === item.id);
    
    // Optimistic UI update
    if (isSaved) {
      setWishlist(wishlist.filter(w => w.id !== item.id));
      try {
        await removeFromWishlist(user.id, item.id);
        toast.success('Removed from wishlist');
      } catch (error) {
        setWishlist([...wishlist, item]); // revert on failure
      }
    } else {
      setWishlist([item, ...wishlist]);
      try {
        await addToWishlist(user.id, item);
        toast.success('Saved to wishlist');
      } catch (error) {
        setWishlist(wishlist.filter(w => w.id !== item.id)); // revert
      }
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, resetPassword, resendVerification, updateCollege, toggleWishlist, wishlist, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
