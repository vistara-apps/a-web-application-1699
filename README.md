# HairAnalyze AI

## Overview

HairAnalyze AI is a web application that analyzes user-submitted head photos to estimate hair loss stage and provides personalized regrowth strategies. The application uses advanced AI vision models to analyze hair loss patterns and offers tailored treatment recommendations based on the analysis.

## Features

- **AI-Powered Hair Loss Analysis**: Upload photos for instant hair loss stage assessment using the Norwood scale for men and Ludwig scale for women.
- **Personalized Treatment Recommendations**: Receive customized treatment plans based on your specific hair loss pattern.
- **Progress Tracking**: Monitor your hair regrowth journey with before/after photo comparisons and progress metrics.
- **User Authentication**: Secure user accounts with email/password authentication.
- **Data Privacy**: HIPAA-compliant data handling with encryption for sensitive medical information.
- **Reminder System**: Set treatment reminders to maintain consistency in your regimen.
- **Comprehensive Analytics**: Track density, coverage, and thickness metrics over time.

## Tech Stack

- **Frontend**: React, Vite, TailwindCSS
- **Backend**: Firebase (Authentication, Firestore, Storage)
- **AI**: OpenRouter API with Google Gemini vision models
- **Security**: CryptoJS for client-side encryption
- **Routing**: React Router
- **UI Components**: Custom components with Lucide icons

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Firebase account
- OpenRouter API key

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/vistara-apps/a-web-application-1699.git
   cd a-web-application-1699
   ```

2. Install dependencies:
   ```bash
   npm install
   # or
   yarn install
   ```

3. Create a `.env` file in the root directory with the following variables:
   ```
   # OpenRouter API Key for AI analysis
   VITE_OPENROUTER_API_KEY=your_openrouter_api_key_here

   # Firebase Configuration
   VITE_FIREBASE_API_KEY=your_firebase_api_key_here
   VITE_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain_here
   VITE_FIREBASE_PROJECT_ID=your_firebase_project_id_here
   VITE_FIREBASE_STORAGE_BUCKET=your_firebase_storage_bucket_here
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_firebase_messaging_sender_id_here
   VITE_FIREBASE_APP_ID=your_firebase_app_id_here
   VITE_FIREBASE_MEASUREMENT_ID=your_firebase_measurement_id_here

   # Application Settings
   VITE_APP_NAME=HairAnalyze AI
   VITE_APP_VERSION=1.0.0
   VITE_APP_ENVIRONMENT=development
   ```

4. Start the development server:
   ```bash
   npm run dev
   # or
   yarn dev
   ```

5. Open your browser and navigate to `http://localhost:5173`

### Firebase Setup

1. Create a new Firebase project at [Firebase Console](https://console.firebase.google.com/)
2. Enable Authentication with Email/Password provider
3. Create a Firestore database
4. Enable Storage
5. Add your web app to the Firebase project to get the configuration values
6. Update the `.env` file with your Firebase configuration

### OpenRouter Setup

1. Create an account at [OpenRouter](https://openrouter.ai/)
2. Generate an API key
3. Add the API key to your `.env` file

## Project Structure

```
src/
├── components/         # React components
│   ├── Auth/           # Authentication components
│   ├── common/         # Reusable UI components
│   └── ...             # Feature-specific components
├── contexts/           # React contexts
├── services/           # Service modules
├── utils/              # Utility functions
├── App.jsx             # Main application component
├── main.jsx            # Entry point
└── index.css           # Global styles
```

## Key Components

### Authentication

- `AuthContext.jsx`: Manages authentication state
- `Login.jsx`: User login form
- `Signup.jsx`: User registration form
- `UserProfile.jsx`: User profile management

### Core Features

- `ImageUpload.jsx`: Photo upload interface
- `AnalysisResults.jsx`: Analysis display
- `TreatmentPlan.jsx`: Treatment recommendations
- `ProgressTracker.jsx`: Progress monitoring
- `PhotoComparison.jsx`: Before/after comparison
- `ProgressCharts.jsx`: Progress visualization

### Services

- `auth.js`: Authentication service
- `database.js`: Firestore and Storage operations
- `aiAnalysis.js`: OpenRouter API integration
- `progressAnalytics.js`: Progress tracking metrics
- `security.js`: Data encryption and privacy
- `notifications.js`: User notifications

## API Documentation

Detailed API documentation is available in the `docs` directory:

- [API Documentation](docs/api-documentation.md)
- [OpenRouter Integration Guide](docs/openrouter-integration.md)

## Security and Privacy

HairAnalyze AI takes security and privacy seriously:

- All sensitive data is encrypted using AES encryption
- Images are stored securely in Firebase Storage
- User authentication is handled by Firebase Authentication
- Privacy settings allow users to control data sharing
- HIPAA compliance measures are implemented

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature-name`
3. Commit your changes: `git commit -m 'Add some feature'`
4. Push to the branch: `git push origin feature/your-feature-name`
5. Open a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgements

- [OpenRouter](https://openrouter.ai/) for providing access to advanced AI models
- [Firebase](https://firebase.google.com/) for backend services
- [React](https://reactjs.org/) for the frontend framework
- [TailwindCSS](https://tailwindcss.com/) for styling
- [Lucide](https://lucide.dev/) for icons

