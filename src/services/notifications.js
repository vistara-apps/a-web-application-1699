/**
 * Notifications Service
 * 
 * This service provides functions for managing user notifications,
 * including in-app notifications and email reminders.
 */

import { db, auth } from './firebase';
import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  limit,
  updateDoc,
  doc,
  serverTimestamp,
  deleteDoc
} from 'firebase/firestore';

/**
 * Create a new notification
 * @param {Object} notificationData - Notification data
 * @returns {Promise<string>} Notification ID
 */
export async function createNotification(notificationData) {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error('No authenticated user found');
    
    const notificationRef = collection(db, 'users', user.uid, 'notifications');
    const docRef = await addDoc(notificationRef, {
      ...notificationData,
      userId: user.uid,
      createdAt: serverTimestamp(),
      read: false
    });
    
    return docRef.id;
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
}

/**
 * Get user notifications
 * @param {Object} options - Query options
 * @param {boolean} options.unreadOnly - Get only unread notifications
 * @param {number} options.limit - Maximum number of notifications to return
 * @returns {Promise<Array>} Notifications
 */
export async function getUserNotifications(options = {}) {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error('No authenticated user found');
    
    const notificationRef = collection(db, 'users', user.uid, 'notifications');
    
    // Build query based on options
    let queryConstraints = [orderBy('createdAt', 'desc')];
    
    if (options.unreadOnly) {
      queryConstraints.push(where('read', '==', false));
    }
    
    if (options.limit) {
      queryConstraints.push(limit(options.limit));
    }
    
    const q = query(notificationRef, ...queryConstraints);
    const querySnapshot = await getDocs(q);
    
    const notifications = [];
    querySnapshot.forEach((doc) => {
      notifications.push({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date()
      });
    });
    
    return notifications;
  } catch (error) {
    console.error('Error getting notifications:', error);
    throw error;
  }
}

/**
 * Mark a notification as read
 * @param {string} notificationId - Notification ID
 * @returns {Promise<void>}
 */
export async function markNotificationAsRead(notificationId) {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error('No authenticated user found');
    
    const notificationRef = doc(db, 'users', user.uid, 'notifications', notificationId);
    await updateDoc(notificationRef, {
      read: true,
      readAt: serverTimestamp()
    });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    throw error;
  }
}

/**
 * Mark all notifications as read
 * @returns {Promise<void>}
 */
export async function markAllNotificationsAsRead() {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error('No authenticated user found');
    
    const notificationRef = collection(db, 'users', user.uid, 'notifications');
    const q = query(notificationRef, where('read', '==', false));
    const querySnapshot = await getDocs(q);
    
    const updatePromises = [];
    querySnapshot.forEach((doc) => {
      updatePromises.push(
        updateDoc(doc.ref, {
          read: true,
          readAt: serverTimestamp()
        })
      );
    });
    
    await Promise.all(updatePromises);
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    throw error;
  }
}

/**
 * Delete a notification
 * @param {string} notificationId - Notification ID
 * @returns {Promise<void>}
 */
export async function deleteNotification(notificationId) {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error('No authenticated user found');
    
    const notificationRef = doc(db, 'users', user.uid, 'notifications', notificationId);
    await deleteDoc(notificationRef);
  } catch (error) {
    console.error('Error deleting notification:', error);
    throw error;
  }
}

/**
 * Create a treatment reminder notification
 * @param {Object} treatmentData - Treatment data
 * @returns {Promise<string>} Notification ID
 */
export async function createTreatmentReminder(treatmentData) {
  try {
    const { name, frequency, time } = treatmentData;
    
    const notificationData = {
      type: 'treatment_reminder',
      title: `Time for your ${name} treatment`,
      message: `Don't forget to apply your ${name} treatment (${frequency})`,
      actionUrl: '/progress-tracker',
      priority: 'high',
      scheduledFor: time
    };
    
    return await createNotification(notificationData);
  } catch (error) {
    console.error('Error creating treatment reminder:', error);
    throw error;
  }
}

/**
 * Create a progress tracking reminder
 * @param {number} daysSinceLastPhoto - Days since last progress photo
 * @returns {Promise<string>} Notification ID
 */
export async function createProgressTrackingReminder(daysSinceLastPhoto) {
  try {
    const notificationData = {
      type: 'progress_reminder',
      title: 'Time for a progress photo',
      message: `It's been ${daysSinceLastPhoto} days since your last progress photo. Take a new photo to track your hair regrowth journey.`,
      actionUrl: '/progress-tracker',
      priority: 'medium'
    };
    
    return await createNotification(notificationData);
  } catch (error) {
    console.error('Error creating progress tracking reminder:', error);
    throw error;
  }
}

/**
 * Create a milestone notification
 * @param {Object} milestoneData - Milestone data
 * @returns {Promise<string>} Notification ID
 */
export async function createMilestoneNotification(milestoneData) {
  try {
    const { type, value } = milestoneData;
    
    let title, message;
    
    switch (type) {
      case 'streak':
        title = `${value}-Day Streak!`;
        message = `Congratulations! You've maintained your treatment regimen for ${value} consecutive days.`;
        break;
      case 'improvement':
        title = `${value}% Improvement!`;
        message = `Great progress! You've achieved a ${value}% improvement in hair density.`;
        break;
      case 'photos':
        title = `${value} Progress Photos!`;
        message = `You've taken ${value} progress photos. Keep up the good work!`;
        break;
      default:
        title = 'Treatment Milestone Reached!';
        message = 'Congratulations on reaching a treatment milestone!';
    }
    
    const notificationData = {
      type: 'milestone',
      title,
      message,
      actionUrl: '/progress-tracker',
      priority: 'low'
    };
    
    return await createNotification(notificationData);
  } catch (error) {
    console.error('Error creating milestone notification:', error);
    throw error;
  }
}

/**
 * Schedule email reminder (would typically call a server function)
 * @param {Object} reminderData - Reminder data
 * @returns {Promise<Object>} Response
 */
export async function scheduleEmailReminder(reminderData) {
  try {
    // In a real app, this would call a server function to schedule an email
    // For now, we'll just log it
    console.log('Email reminder scheduled:', reminderData);
    
    // Mock successful response
    return {
      success: true,
      scheduledFor: reminderData.scheduledFor,
      messageId: `email_${Date.now()}`
    };
  } catch (error) {
    console.error('Error scheduling email reminder:', error);
    throw error;
  }
}

/**
 * Get unread notification count
 * @returns {Promise<number>} Unread count
 */
export async function getUnreadNotificationCount() {
  try {
    const notifications = await getUserNotifications({ unreadOnly: true });
    return notifications.length;
  } catch (error) {
    console.error('Error getting unread notification count:', error);
    return 0;
  }
}

