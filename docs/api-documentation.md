# HairAnalyze AI API Documentation

## Overview

This document provides comprehensive documentation for the HairAnalyze AI application APIs. The application uses a combination of internal services and external APIs to provide hair loss analysis, treatment recommendations, and progress tracking.

## Table of Contents

1. [Authentication](#authentication)
2. [AI Analysis Service](#ai-analysis-service)
3. [Database Service](#database-service)
4. [Notifications Service](#notifications-service)
5. [Progress Analytics Service](#progress-analytics-service)
6. [Security Service](#security-service)
7. [Error Handling](#error-handling)
8. [External APIs](#external-apis)

## Authentication

The authentication service provides user management functionality using Firebase Authentication.

### Methods

#### `registerUser(email, password, displayName)`

Creates a new user account and profile.

**Parameters:**
- `email` (string): User's email address
- `password` (string): User's password
- `displayName` (string): User's display name

**Returns:**
- Promise that resolves to the created user object

**Example:**
```javascript
import { registerUser } from './services/auth';

try {
  const user = await registerUser('user@example.com', 'password123', 'John Doe');
  console.log('User created:', user);
} catch (error) {
  console.error('Registration error:', error);
}
```

#### `loginUser(email, password)`

Authenticates a user with email and password.

**Parameters:**
- `email` (string): User's email address
- `password` (string): User's password

**Returns:**
- Promise that resolves to the authenticated user object

**Example:**
```javascript
import { loginUser } from './services/auth';

try {
  const user = await loginUser('user@example.com', 'password123');
  console.log('User logged in:', user);
} catch (error) {
  console.error('Login error:', error);
}
```

#### `logoutUser()`

Signs out the current user.

**Returns:**
- Promise that resolves when the user is signed out

**Example:**
```javascript
import { logoutUser } from './services/auth';

try {
  await logoutUser();
  console.log('User logged out');
} catch (error) {
  console.error('Logout error:', error);
}
```

#### `resetPassword(email)`

Sends a password reset email to the specified address.

**Parameters:**
- `email` (string): User's email address

**Returns:**
- Promise that resolves when the reset email is sent

**Example:**
```javascript
import { resetPassword } from './services/auth';

try {
  await resetPassword('user@example.com');
  console.log('Password reset email sent');
} catch (error) {
  console.error('Password reset error:', error);
}
```

#### `updateUserProfile(userData)`

Updates the user's profile information.

**Parameters:**
- `userData` (object): User profile data to update

**Returns:**
- Promise that resolves to the updated user object

**Example:**
```javascript
import { updateUserProfile } from './services/auth';

try {
  const updatedUser = await updateUserProfile({
    displayName: 'New Name',
    photoURL: 'https://example.com/photo.jpg'
  });
  console.log('Profile updated:', updatedUser);
} catch (error) {
  console.error('Profile update error:', error);
}
```

## AI Analysis Service

The AI analysis service provides hair loss analysis using OpenRouter API with Gemini vision models.

### Methods

#### `analyzeHairLoss(imageFile, options)`

Analyzes a hair loss image using AI vision models.

**Parameters:**
- `imageFile` (File): The image file to analyze
- `options` (object, optional): Additional options
  - `gender` (string, optional): User's gender for more accurate analysis
  - `age` (number, optional): User's age for more accurate analysis
  - `detailedAnalysis` (boolean, optional): Whether to perform a more detailed analysis

**Returns:**
- Promise that resolves to an analysis object with the following properties:
  - `stage` (string): Norwood/Ludwig scale stage
  - `severity` (string): Mild, moderate, or severe
  - `confidence` (number): Confidence percentage (0-100)
  - `description` (string): Detailed description of hair loss pattern
  - `affected_areas` (array): Array of affected areas
  - `recommendations` (array): Array of treatment recommendations
  - `prognosis` (string): Outlook on potential for regrowth
  - `metadata` (object): Additional metadata about the analysis

**Example:**
```javascript
import { analyzeHairLoss } from './services/aiAnalysis';

async function handleImageUpload(imageFile) {
  try {
    const analysis = await analyzeHairLoss(imageFile, {
      gender: 'male',
      age: 35,
      detailedAnalysis: true
    });
    console.log('Analysis results:', analysis);
  } catch (error) {
    console.error('Analysis error:', error);
  }
}
```

#### `analyzeMultipleImages(imageFiles)`

Analyzes multiple hair images for comparison.

**Parameters:**
- `imageFiles` (Array<File>): Array of image files to analyze

**Returns:**
- Promise that resolves to a comparison object with the following properties:
  - `analyses` (array): Array of individual analysis results
  - `comparison` (object): Comparison data
    - `stageProgression` (object): Stage progression data
    - `densityChanges` (object): Density changes data
    - `effectivenessSummary` (string): Summary of treatment effectiveness
    - `recommendationUpdates` (array): Updated recommendations
  - `timestamp` (string): ISO timestamp of the analysis

**Example:**
```javascript
import { analyzeMultipleImages } from './services/aiAnalysis';

async function handleComparisonAnalysis(imageFiles) {
  try {
    const comparisonResults = await analyzeMultipleImages(imageFiles);
    console.log('Comparison results:', comparisonResults);
  } catch (error) {
    console.error('Comparison analysis error:', error);
  }
}
```

## Database Service

The database service provides functions for managing user data in Firebase Firestore.

### Methods

#### `saveAnalysisResult(analysisData, imageUrl)`

Saves an analysis result to the database.

**Parameters:**
- `analysisData` (object): The hair analysis data
- `imageUrl` (string): URL of the uploaded image

**Returns:**
- Promise that resolves to the document ID of the saved analysis

**Example:**
```javascript
import { saveAnalysisResult } from './services/database';

try {
  const analysisId = await saveAnalysisResult(analysisData, imageUrl);
  console.log('Analysis saved with ID:', analysisId);
} catch (error) {
  console.error('Error saving analysis:', error);
}
```

#### `getUserAnalyses()`

Gets all analyses for the current user.

**Returns:**
- Promise that resolves to an array of analysis objects

**Example:**
```javascript
import { getUserAnalyses } from './services/database';

try {
  const analyses = await getUserAnalyses();
  console.log('User analyses:', analyses);
} catch (error) {
  console.error('Error getting analyses:', error);
}
```

#### `getAnalysis(analysisId)`

Gets a specific analysis by ID.

**Parameters:**
- `analysisId` (string): ID of the analysis to retrieve

**Returns:**
- Promise that resolves to the analysis object

**Example:**
```javascript
import { getAnalysis } from './services/database';

try {
  const analysis = await getAnalysis('analysis123');
  console.log('Analysis:', analysis);
} catch (error) {
  console.error('Error getting analysis:', error);
}
```

#### `deleteAnalysis(analysisId)`

Deletes an analysis and its associated image.

**Parameters:**
- `analysisId` (string): ID of the analysis to delete

**Returns:**
- Promise that resolves to true when the analysis is deleted

**Example:**
```javascript
import { deleteAnalysis } from './services/database';

try {
  await deleteAnalysis('analysis123');
  console.log('Analysis deleted');
} catch (error) {
  console.error('Error deleting analysis:', error);
}
```

#### `uploadImage(file)`

Uploads an image to Firebase Storage.

**Parameters:**
- `file` (File): The file to upload

**Returns:**
- Promise that resolves to the download URL of the uploaded image

**Example:**
```javascript
import { uploadImage } from './services/database';

try {
  const imageUrl = await uploadImage(imageFile);
  console.log('Image uploaded:', imageUrl);
} catch (error) {
  console.error('Error uploading image:', error);
}
```

## Notifications Service

The notifications service provides functions for managing user notifications.

### Methods

#### `createNotification(notificationData)`

Creates a new notification.

**Parameters:**
- `notificationData` (object): Notification data

**Returns:**
- Promise that resolves to the notification ID

**Example:**
```javascript
import { createNotification } from './services/notifications';

try {
  const notificationId = await createNotification({
    type: 'treatment_reminder',
    title: 'Time for your treatment',
    message: 'Don\'t forget to apply your treatment',
    priority: 'high'
  });
  console.log('Notification created:', notificationId);
} catch (error) {
  console.error('Error creating notification:', error);
}
```

#### `getUserNotifications(options)`

Gets notifications for the current user.

**Parameters:**
- `options` (object, optional): Query options
  - `unreadOnly` (boolean, optional): Get only unread notifications
  - `limit` (number, optional): Maximum number of notifications to return

**Returns:**
- Promise that resolves to an array of notification objects

**Example:**
```javascript
import { getUserNotifications } from './services/notifications';

try {
  const notifications = await getUserNotifications({
    unreadOnly: true,
    limit: 10
  });
  console.log('Notifications:', notifications);
} catch (error) {
  console.error('Error getting notifications:', error);
}
```

#### `markNotificationAsRead(notificationId)`

Marks a notification as read.

**Parameters:**
- `notificationId` (string): ID of the notification to mark as read

**Returns:**
- Promise that resolves when the notification is marked as read

**Example:**
```javascript
import { markNotificationAsRead } from './services/notifications';

try {
  await markNotificationAsRead('notification123');
  console.log('Notification marked as read');
} catch (error) {
  console.error('Error marking notification as read:', error);
}
```

## Progress Analytics Service

The progress analytics service provides functions for analyzing and tracking hair regrowth progress.

### Methods

#### `generateProgressMetrics(analyses)`

Generates progress metrics from multiple analyses.

**Parameters:**
- `analyses` (array): Array of analysis data objects

**Returns:**
- Object containing progress metrics:
  - `metrics` (array): Array of metric objects
  - `startDate` (string): ISO timestamp of the first analysis
  - `currentDate` (string): ISO timestamp of the current date
  - `totalAnalyses` (number): Total number of analyses

**Example:**
```javascript
import { generateProgressMetrics } from './services/progressAnalytics';

try {
  const progressData = generateProgressMetrics(analyses);
  console.log('Progress metrics:', progressData);
} catch (error) {
  console.error('Error generating progress metrics:', error);
}
```

#### `calculateDensityMetrics(analysisData)`

Calculates hair density metrics from analysis data.

**Parameters:**
- `analysisData` (object): The hair analysis data

**Returns:**
- Object containing density metrics:
  - `density` (number): Estimated hair density
  - `normalRange` (string): Normal density range
  - `percentOfNormal` (number): Percentage of normal density
  - `affectedAreas` (array): Array of affected areas

**Example:**
```javascript
import { calculateDensityMetrics } from './services/progressAnalytics';

const densityMetrics = calculateDensityMetrics(analysisData);
console.log('Density metrics:', densityMetrics);
```

#### `predictFutureResults(analyses, adherenceRate)`

Predicts future results based on current progress and adherence.

**Parameters:**
- `analyses` (array): Array of analysis data objects
- `adherenceRate` (number): Treatment adherence percentage

**Returns:**
- Object containing prediction data:
  - `predictedImprovement` (number): Predicted improvement in 90 days
  - `timeToGoal` (number): Estimated time to reach goal (in days)
  - `confidence` (string): Confidence level of the prediction (low, medium, high)

**Example:**
```javascript
import { predictFutureResults } from './services/progressAnalytics';

const prediction = predictFutureResults(analyses, 85);
console.log('Prediction:', prediction);
```

## Security Service

The security service provides functions for handling sensitive medical data.

### Methods

#### `encryptData(data)`

Encrypts sensitive data.

**Parameters:**
- `data` (object|string): Data to encrypt

**Returns:**
- String containing encrypted data

**Example:**
```javascript
import { encryptData } from './services/security';

const encryptedData = encryptData({ userId: '123', medicalData: 'sensitive' });
console.log('Encrypted data:', encryptedData);
```

#### `decryptData(encryptedData)`

Decrypts encrypted data.

**Parameters:**
- `encryptedData` (string): Encrypted data to decrypt

**Returns:**
- Object or string containing decrypted data

**Example:**
```javascript
import { decryptData } from './services/security';

const decryptedData = decryptData(encryptedData);
console.log('Decrypted data:', decryptedData);
```

#### `anonymizeData(userData)`

Anonymizes personal data for research or analytics.

**Parameters:**
- `userData` (object): User data to anonymize

**Returns:**
- Object containing anonymized data

**Example:**
```javascript
import { anonymizeData } from './services/security';

const anonymizedData = anonymizeData(userData);
console.log('Anonymized data:', anonymizedData);
```

## Error Handling

The error handling utility provides functions for handling errors throughout the application.

### Methods

#### `handleError(error, context)`

Handles an error by logging it and returning a user-friendly message.

**Parameters:**
- `error` (Error): The error object
- `context` (object, optional): Additional context about the error

**Returns:**
- String containing a user-friendly error message

**Example:**
```javascript
import { handleError } from './utils/errorHandling';

try {
  // Code that might throw an error
} catch (error) {
  const errorMessage = handleError(error, { context: 'imageUpload' });
  console.log('Error message:', errorMessage);
}
```

#### `categorizeError(error)`

Categorizes an error by type.

**Parameters:**
- `error` (Error): The error object

**Returns:**
- String containing the error type

**Example:**
```javascript
import { categorizeError, ErrorTypes } from './utils/errorHandling';

const errorType = categorizeError(error);
if (errorType === ErrorTypes.NETWORK) {
  console.log('Network error detected');
}
```

## External APIs

### OpenRouter API

The application uses OpenRouter API to access various AI models for hair loss analysis.

**Base URL:** `https://openrouter.ai/api/v1`

**Authentication:**
- API Key in header: `Authorization: Bearer ${apiKey}`

**Endpoints:**

#### POST /chat/completions

Creates a chat completion using the specified model.

**Request:**
```json
{
  "model": "google/gemini-2.0-flash-001",
  "messages": [
    {
      "role": "user",
      "content": [
        {
          "type": "text",
          "text": "Analyze this hair loss photo..."
        },
        {
          "type": "image_url",
          "image_url": {
            "url": "data:image/jpeg;base64,..."
          }
        }
      ]
    }
  ],
  "max_tokens": 1000,
  "temperature": 0.3,
  "response_format": { "type": "json_object" }
}
```

**Response:**
```json
{
  "id": "chatcmpl-123",
  "object": "chat.completion",
  "created": 1677858242,
  "model": "google/gemini-2.0-flash-001",
  "choices": [
    {
      "message": {
        "role": "assistant",
        "content": "{\"stage\":\"III\",\"severity\":\"moderate\",\"confidence\":85,...}"
      },
      "finish_reason": "stop",
      "index": 0
    }
  ],
  "usage": {
    "prompt_tokens": 100,
    "completion_tokens": 300,
    "total_tokens": 400
  }
}
```

### Firebase Authentication API

The application uses Firebase Authentication for user management.

**Documentation:** [Firebase Authentication](https://firebase.google.com/docs/auth)

### Firebase Firestore API

The application uses Firebase Firestore for data storage.

**Documentation:** [Firebase Firestore](https://firebase.google.com/docs/firestore)

### Firebase Storage API

The application uses Firebase Storage for image storage.

**Documentation:** [Firebase Storage](https://firebase.google.com/docs/storage)

