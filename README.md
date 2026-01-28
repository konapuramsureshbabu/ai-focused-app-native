# AI-Focused React Native Expo App

A beautiful, production-grade React Native mobile application built with Expo SDK 51+, featuring AI-powered capabilities including RAG chat, image generation, and data science tools. The app connects to a local FastAPI backend running Ollama and Stable Diffusion.

![App Banner](https://via.placeholder.com/800x200/3b82f6/ffffff?text=AI+Focused+App)

## ✨ Features

### 🔐 Authentication
- **JWT-based authentication** with secure token storage
- Beautiful login and registration screens with form validation
- Protected routes with automatic redirects
- Persistent sessions

### 💬 RAG Chat Interface
- ChatGPT-like conversational UI
- Message persistence with AsyncStorage
- Typing indicators and loading states
- Beautiful message bubbles with timestamps
- Clear chat history option

### 🎨 Image Generation
- AI-powered image generation with Stable Diffusion
- Image history grid with thumbnails
- Download and share functionality
- Local push notifications when generation completes
- Beautiful loading animations

### 📊 Data Science Tools
- CSV file upload with expo-document-picker
- Exploratory Data Analysis (EDA) with statistics
- Model training with RandomForest classifier
- Prediction interface with JSON input
- Progress tracking and notifications
- Feature importance visualization

### 🎯 UI/UX Excellence
- **Modern Design**: Gradient backgrounds, glassmorphism, smooth animations
- **Dark Mode Ready**: Theme support with useColorScheme
- **Responsive**: Works on iOS and Android with safe areas
- **Animations**: Powered by react-native-reanimated v3 and Moti
- **Icons**: Beautiful icons from expo-vector-icons
- **Toast Notifications**: User-friendly error and success messages

## 📱 Screenshots

> Add screenshots here after running the app

## 🛠 Tech Stack

### Frontend
- **Framework**: React Native with Expo SDK 51+
- **Language**: TypeScript
- **Routing**: expo-router (file-based routing)
- **Styling**: NativeWind v4 (Tailwind CSS for React Native)
- **Animations**: react-native-reanimated v3, Moti
- **State Management**: React Context API
- **Forms**: react-hook-form + zod validation
- **HTTP Client**: Axios with interceptors
- **Storage**: expo-secure-store, AsyncStorage

### Backend (Required)
- **API**: FastAPI
- **AI Models**: Ollama (for RAG/chat), Stable Diffusion (for images)
- **ML**: scikit-learn (for data science features)

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **Expo CLI**: `npm install -g expo-cli`
- **iOS Simulator** (macOS only) or **Android Studio** (for Android emulator)
- **Expo Go app** (for testing on physical devices)

### Backend Requirements
- **Python 3.9+**
- **FastAPI** backend running locally
- **Ollama** installed and running
- **Stable Diffusion** setup

## 🚀 Getting Started

### 1. Clone the Repository

```bash
cd /home/skonapuram/Documents/learning/react-native/ai-focused-app
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` and set your backend URL:

```env
# For Android Emulator
API_BASE_URL=http://10.0.2.2:8000

# For iOS Simulator
# API_BASE_URL=http://localhost:8000

# For Physical Device (use your computer's local IP)
# API_BASE_URL=http://192.168.1.100:8000
```

### 4. Start the Backend

Make sure your FastAPI backend is running:

```bash
# In your backend directory
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Ensure the following endpoints are available:
- `POST /register` - User registration
- `POST /login` - User login (returns JWT token)
- `POST /text` - RAG chat endpoint
- `POST /image` - Image generation endpoint
- `POST /data/upload` - CSV upload
- `GET /data/eda` - Get EDA results
- `POST /data/train` - Train ML model
- `POST /data/predict` - Make predictions

### 5. Start the Expo Development Server

```bash
npm start
```

This will open the Expo Developer Tools in your browser.

### 6. Run on Device/Emulator

**iOS Simulator (macOS only):**
```bash
npm run ios
```

**Android Emulator:**
```bash
npm run android
```

**Physical Device:**
1. Install **Expo Go** from App Store or Google Play
2. Scan the QR code from the terminal or Expo Developer Tools

## 📁 Project Structure

```
ai-focused-app/
├── src/
│   ├── app/                      # Expo Router pages
│   │   ├── (auth)/              # Authentication screens
│   │   │   ├── login.tsx
│   │   │   └── register.tsx
│   │   ├── (app)/               # Protected app screens
│   │   │   ├── chat.tsx         # RAG chat interface
│   │   │   ├── image.tsx        # Image generation
│   │   │   ├── data.tsx         # Data science tools
│   │   │   └── _layout.tsx      # Bottom tabs layout
│   │   └── _layout.tsx          # Root layout
│   ├── components/
│   │   ├── ui/                  # Reusable UI components
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Loader.tsx
│   │   │   └── ChatBubble.tsx
│   │   └── layout/              # Layout components
│   │       └── Header.tsx
│   ├── context/
│   │   └── AuthContext.tsx      # Authentication context
│   ├── hooks/
│   │   └── useAuth.ts           # Auth hook
│   ├── lib/
│   │   ├── api.ts               # Axios instance & API methods
│   │   └── notifications.ts     # Push notification helpers
│   ├── types/
│   │   └── index.ts             # TypeScript interfaces
│   ├── constants/
│   │   └── theme.ts             # Theme constants
│   └── assets/                  # Images, fonts, etc.
├── package.json
├── tsconfig.json
├── app.config.ts
├── tailwind.config.js
├── global.css
└── README.md
```

## 🔧 Configuration

### Backend URL Configuration

The app automatically detects the platform and uses the appropriate backend URL:

- **Android Emulator**: `http://10.0.2.2:8000`
- **iOS Simulator**: `http://localhost:8000`
- **Physical Device**: Set your computer's local IP in `.env`

To find your local IP:

**macOS/Linux:**
```bash
ifconfig | grep "inet " | grep -v 127.0.0.1
```

**Windows:**
```bash
ipconfig
```

### Using Expo Tunnel (Alternative)

If you have trouble connecting to localhost:

```bash
npx expo start --tunnel
```

This creates a public URL that works on any device.

## 🐛 Troubleshooting

### Common Issues

**1. "Network Error" or "Connection Refused"**
- Ensure your FastAPI backend is running
- Check that you're using the correct IP address for your platform
- Verify firewall settings allow connections on port 8000

**2. "Unable to resolve module"**
- Clear cache: `npx expo start -c`
- Reinstall dependencies: `rm -rf node_modules && npm install`

**3. "Secure Store is not available"**
- Secure Store only works on real devices and simulators, not web
- For web testing, you'll need to implement a fallback storage solution

**4. Images not loading**
- Check that the backend returns valid image URLs or base64 data
- Verify CORS settings on your backend allow requests from Expo

**5. Notifications not working**
- Notifications require permission - check app settings
- Physical devices work better than simulators for notifications

### Platform-Specific Issues

**Android:**
- If using Android emulator, use `10.0.2.2` instead of `localhost`
- Enable "Permit drawing over other apps" for notifications

**iOS:**
- Ensure you have Xcode installed (macOS only)
- Accept Xcode license: `sudo xcodebuild -license accept`

## 🎨 Customization

### Colors

Edit `tailwind.config.js` to customize the color palette:

```javascript
theme: {
  extend: {
    colors: {
      primary: { /* your colors */ },
      dark: { /* your colors */ }
    }
  }
}
```

### API Endpoints

Modify `src/lib/api.ts` to add or change API endpoints:

```typescript
export const myApi = {
  myEndpoint: async (data) => {
    const response = await api.post('/my-endpoint', data);
    return response.data;
  }
};
```

## 📦 Building for Production

### Android APK

```bash
eas build --platform android
```

### iOS IPA

```bash
eas build --platform ios
```

> Note: You'll need an Expo account and EAS CLI configured

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- **Expo Team** for the amazing framework
- **NativeWind** for Tailwind CSS support
- **Reanimated** for smooth animations
- **FastAPI** for the backend framework

## 📞 Support

If you encounter any issues or have questions:

1. Check the [Troubleshooting](#-troubleshooting) section
2. Review Expo documentation: https://docs.expo.dev
3. Check FastAPI docs: https://fastapi.tiangolo.com

---

**Built with ❤️ using React Native + Expo**
# ai-focused-app-native
