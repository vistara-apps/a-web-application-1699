import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth, db } from '../services/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';

// Create the auth context
const AuthContext = createContext();

// Custom hook to use the auth context
export function useAuth() {
  return useContext(AuthContext);
}

// Auth provider component
export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Update user profile in state
  const updateProfile = (profileData) => {
    setUserProfile(prevProfile => ({
      ...prevProfile,
      ...profileData
    }));
  };

  // Listen for auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      
      if (user) {
        // Get user profile from Firestore
        try {
          const userDocRef = doc(db, 'users', user.uid);
          
          // Set up real-time listener for user profile
          const unsubscribeProfile = onSnapshot(userDocRef, (docSnapshot) => {
            if (docSnapshot.exists()) {
              setUserProfile(docSnapshot.data());
            } else {
              // Create user profile if it doesn't exist
              const newUserProfile = {
                uid: user.uid,
                email: user.email,
                displayName: user.displayName || '',
                photoURL: user.photoURL || '',
                createdAt: new Date().toISOString(),
                preferences: {
                  emailNotifications: true,
                  privacySettings: {
                    shareData: false,
                    storeImages: true,
                    analyticsConsent: true
                  }
                }
              };
              
              setDoc(userDocRef, newUserProfile)
                .then(() => {
                  setUserProfile(newUserProfile);
                })
                .catch(error => {
                  console.error('Error creating user profile:', error);
                });
            }
            
            // Set loading to false after profile is loaded
            setLoading(false);
          });
          
          // Clean up listener on unmount
          return () => unsubscribeProfile();
        } catch (error) {
          console.error('Error getting user profile:', error);
          setLoading(false);
        }
      } else {
        // No user is signed in
        setUserProfile(null);
        setLoading(false);
      }
    });

    // Clean up subscription on unmount
    return unsubscribe;
  }, []);

  // Context value
  const value = {
    currentUser,
    userProfile,
    updateProfile,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

