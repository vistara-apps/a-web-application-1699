// Database service for Firebase Firestore and Storage
import { 
  collection, 
  addDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  where, 
  orderBy, 
  serverTimestamp 
} from 'firebase/firestore';
import { 
  ref, 
  uploadBytes, 
  getDownloadURL, 
  deleteObject 
} from 'firebase/storage';
import { db, storage, auth } from './firebase';
import { encryptData, decryptData } from './security';

/**
 * Save analysis result to database
 * @param {Object} analysisData - Analysis data
 * @param {string} imageUrl - URL of the uploaded image
 * @returns {Promise<string>} Document ID
 */
export async function saveAnalysisResult(analysisData, imageUrl) {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error('No authenticated user found');
    
    // Add analysis to Firestore
    const analysisRef = collection(db, 'users', user.uid, 'analyses');
    const docRef = await addDoc(analysisRef, {
      ...analysisData,
      userId: user.uid,
      imageUrl,
      createdAt: serverTimestamp()
    });
    
    return docRef.id;
  } catch (error) {
    console.error('Error saving analysis:', error);
    throw error;
  }
}

/**
 * Get all analyses for the current user
 * @returns {Promise<Array>} Array of analysis objects
 */
export async function getUserAnalyses() {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error('No authenticated user found');
    
    const analysisRef = collection(db, 'users', user.uid, 'analyses');
    const q = query(analysisRef, orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    
    const analyses = [];
    querySnapshot.forEach((doc) => {
      analyses.push({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date()
      });
    });
    
    return analyses;
  } catch (error) {
    console.error('Error getting analyses:', error);
    throw error;
  }
}

/**
 * Get a specific analysis by ID
 * @param {string} analysisId - Analysis ID
 * @returns {Promise<Object>} Analysis object
 */
export async function getAnalysis(analysisId) {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error('No authenticated user found');
    
    const analysisRef = doc(db, 'users', user.uid, 'analyses', analysisId);
    const docSnap = await getDoc(analysisRef);
    
    if (docSnap.exists()) {
      return {
        id: docSnap.id,
        ...docSnap.data(),
        createdAt: docSnap.data().createdAt?.toDate() || new Date()
      };
    } else {
      throw new Error('Analysis not found');
    }
  } catch (error) {
    console.error('Error getting analysis:', error);
    throw error;
  }
}

/**
 * Update an analysis
 * @param {string} analysisId - Analysis ID
 * @param {Object} updateData - Data to update
 * @returns {Promise<Object>} Updated analysis object
 */
export async function updateAnalysis(analysisId, updateData) {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error('No authenticated user found');
    
    const analysisRef = doc(db, 'users', user.uid, 'analyses', analysisId);
    await updateDoc(analysisRef, {
      ...updateData,
      updatedAt: serverTimestamp()
    });
    
    // Get updated document
    return await getAnalysis(analysisId);
  } catch (error) {
    console.error('Error updating analysis:', error);
    throw error;
  }
}

/**
 * Delete an analysis and its associated image
 * @param {string} analysisId - Analysis ID
 * @returns {Promise<boolean>} Success status
 */
export async function deleteAnalysis(analysisId) {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error('No authenticated user found');
    
    // Get analysis to get image URL
    const analysis = await getAnalysis(analysisId);
    
    // Delete image from storage if it exists
    if (analysis.imageUrl) {
      try {
        const imageRef = ref(storage, analysis.imageUrl);
        await deleteObject(imageRef);
      } catch (imageError) {
        console.warn('Error deleting image:', imageError);
        // Continue with deleting the analysis even if image deletion fails
      }
    }
    
    // Delete analysis document
    const analysisRef = doc(db, 'users', user.uid, 'analyses', analysisId);
    await deleteDoc(analysisRef);
    
    return true;
  } catch (error) {
    console.error('Error deleting analysis:', error);
    throw error;
  }
}

/**
 * Upload an image to Firebase Storage
 * @param {File} file - Image file to upload
 * @returns {Promise<string>} Download URL
 */
export async function uploadImage(file) {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error('No authenticated user found');
    
    // Create a unique filename
    const timestamp = new Date().getTime();
    const filename = `${user.uid}_${timestamp}_${file.name}`;
    const storageRef = ref(storage, `images/${user.uid}/${filename}`);
    
    // Upload file
    const snapshot = await uploadBytes(storageRef, file);
    
    // Get download URL
    const downloadURL = await getDownloadURL(snapshot.ref);
    return downloadURL;
  } catch (error) {
    console.error('Error uploading image:', error);
    throw error;
  }
}

/**
 * Save treatment tracking data
 * @param {Object} treatmentData - Treatment data
 * @returns {Promise<string>} Document ID
 */
export async function saveTreatmentTracking(treatmentData) {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error('No authenticated user found');
    
    // Add treatment tracking to Firestore
    const treatmentRef = collection(db, 'users', user.uid, 'treatments');
    const docRef = await addDoc(treatmentRef, {
      ...treatmentData,
      userId: user.uid,
      createdAt: serverTimestamp()
    });
    
    return docRef.id;
  } catch (error) {
    console.error('Error saving treatment tracking:', error);
    throw error;
  }
}

/**
 * Get treatment tracking data
 * @param {Object} options - Query options
 * @param {Date} options.startDate - Start date
 * @param {Date} options.endDate - End date
 * @returns {Promise<Array>} Array of treatment tracking objects
 */
export async function getTreatmentTracking(options = {}) {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error('No authenticated user found');
    
    const treatmentRef = collection(db, 'users', user.uid, 'treatments');
    
    // Build query based on options
    let queryConstraints = [orderBy('date', 'desc')];
    
    if (options.startDate) {
      queryConstraints.push(where('date', '>=', options.startDate));
    }
    
    if (options.endDate) {
      queryConstraints.push(where('date', '<=', options.endDate));
    }
    
    const q = query(treatmentRef, ...queryConstraints);
    const querySnapshot = await getDocs(q);
    
    const treatments = [];
    querySnapshot.forEach((doc) => {
      treatments.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    return treatments;
  } catch (error) {
    console.error('Error getting treatment tracking:', error);
    throw error;
  }
}

/**
 * Save user notes
 * @param {Object} noteData - Note data
 * @returns {Promise<string>} Document ID
 */
export async function saveUserNote(noteData) {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error('No authenticated user found');
    
    // Encrypt sensitive note content
    const encryptedContent = encryptData(noteData.content);
    
    // Add note to Firestore
    const noteRef = collection(db, 'users', user.uid, 'notes');
    const docRef = await addDoc(noteRef, {
      title: noteData.title,
      content: encryptedContent,
      tags: noteData.tags || [],
      userId: user.uid,
      createdAt: serverTimestamp()
    });
    
    return docRef.id;
  } catch (error) {
    console.error('Error saving note:', error);
    throw error;
  }
}

/**
 * Get user notes
 * @returns {Promise<Array>} Array of note objects
 */
export async function getUserNotes() {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error('No authenticated user found');
    
    const noteRef = collection(db, 'users', user.uid, 'notes');
    const q = query(noteRef, orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    
    const notes = [];
    querySnapshot.forEach((doc) => {
      // Decrypt note content
      const noteData = doc.data();
      const decryptedContent = decryptData(noteData.content);
      
      notes.push({
        id: doc.id,
        ...noteData,
        content: decryptedContent,
        createdAt: noteData.createdAt?.toDate() || new Date()
      });
    });
    
    return notes;
  } catch (error) {
    console.error('Error getting notes:', error);
    throw error;
  }
}

