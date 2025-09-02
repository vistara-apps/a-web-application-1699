// Authentication service
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  updateProfile as updateAuthProfile,
  updateEmail as updateAuthEmail,
  updatePassword as updateAuthPassword,
  reauthenticateWithCredential,
  EmailAuthProvider,
  sendPasswordResetEmail
} from 'firebase/auth';
import { doc, setDoc, updateDoc, getDoc } from 'firebase/firestore';
import { auth, db } from './firebase';

/**
 * Register a new user
 * @param {string} email - User's email
 * @param {string} password - User's password
 * @param {string} displayName - User's display name
 * @returns {Promise<Object>} User object
 */
export async function registerUser(email, password, displayName) {
  try {
    // Create user with email and password
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    // Update user profile with display name
    await updateAuthProfile(user, {
      displayName
    });
    
    // Create user document in Firestore
    const userDocRef = doc(db, 'users', user.uid);
    await setDoc(userDocRef, {
      uid: user.uid,
      email: user.email,
      displayName,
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
    });
    
    return user;
  } catch (error) {
    console.error('Registration error:', error);
    throw error;
  }
}

/**
 * Log in a user
 * @param {string} email - User's email
 * @param {string} password - User's password
 * @returns {Promise<Object>} User object
 */
export async function loginUser(email, password) {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
}

/**
 * Log out the current user
 * @returns {Promise<void>}
 */
export async function logoutUser() {
  try {
    await signOut(auth);
  } catch (error) {
    console.error('Logout error:', error);
    throw error;
  }
}

/**
 * Update user profile
 * @param {Object} userData - User data to update
 * @returns {Promise<Object>} Updated user object
 */
export async function updateUserProfile(userData) {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error('No authenticated user found');
    
    // Update auth profile if displayName or photoURL is provided
    if (userData.displayName || userData.photoURL) {
      await updateAuthProfile(user, {
        displayName: userData.displayName || user.displayName,
        photoURL: userData.photoURL || user.photoURL
      });
    }
    
    // Update user document in Firestore
    const userDocRef = doc(db, 'users', user.uid);
    await updateDoc(userDocRef, userData);
    
    // Get updated user document
    const updatedDoc = await getDoc(userDocRef);
    return updatedDoc.data();
  } catch (error) {
    console.error('Profile update error:', error);
    throw error;
  }
}

/**
 * Update user email
 * @param {string} newEmail - New email address
 * @param {string} password - Current password for verification
 * @returns {Promise<void>}
 */
export async function updateUserEmail(newEmail, password) {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error('No authenticated user found');
    
    // Re-authenticate user
    const credential = EmailAuthProvider.credential(user.email, password);
    await reauthenticateWithCredential(user, credential);
    
    // Update email
    await updateAuthEmail(user, newEmail);
    
    // Update email in Firestore
    const userDocRef = doc(db, 'users', user.uid);
    await updateDoc(userDocRef, { email: newEmail });
  } catch (error) {
    console.error('Email update error:', error);
    throw error;
  }
}

/**
 * Update user password
 * @param {string} currentPassword - Current password
 * @param {string} newPassword - New password
 * @returns {Promise<void>}
 */
export async function updateUserPassword(currentPassword, newPassword) {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error('No authenticated user found');
    
    // Re-authenticate user
    const credential = EmailAuthProvider.credential(user.email, currentPassword);
    await reauthenticateWithCredential(user, credential);
    
    // Update password
    await updateAuthPassword(user, newPassword);
  } catch (error) {
    console.error('Password update error:', error);
    throw error;
  }
}

/**
 * Reset user password
 * @param {string} email - User's email address
 * @returns {Promise<void>}
 */
export async function resetPassword(email) {
  try {
    await sendPasswordResetEmail(auth, email);
  } catch (error) {
    console.error('Password reset error:', error);
    throw error;
  }
}

/**
 * Update user preferences
 * @param {Object} preferences - User preferences to update
 * @returns {Promise<Object>} Updated user preferences
 */
export async function updateUserPreferences(preferences) {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error('No authenticated user found');
    
    // Get current user document
    const userDocRef = doc(db, 'users', user.uid);
    const userDoc = await getDoc(userDocRef);
    
    if (!userDoc.exists()) {
      throw new Error('User document not found');
    }
    
    // Merge new preferences with existing ones
    const currentPreferences = userDoc.data().preferences || {};
    const updatedPreferences = {
      preferences: {
        ...currentPreferences,
        ...preferences
      }
    };
    
    // Update preferences in Firestore
    await updateDoc(userDocRef, updatedPreferences);
    
    // Get updated user document
    const updatedDoc = await getDoc(userDocRef);
    return updatedDoc.data().preferences;
  } catch (error) {
    console.error('Preferences update error:', error);
    throw error;
  }
}

