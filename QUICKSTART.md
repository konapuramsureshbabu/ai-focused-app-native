# AI-Focused React Native Expo App - Quick Start Guide

## Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment:**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and set your backend URL based on your platform:
   - Android Emulator: `API_BASE_URL=http://10.0.2.2:8000`
   - iOS Simulator: `API_BASE_URL=http://localhost:8000`
   - Physical Device: `API_BASE_URL=http://YOUR_LOCAL_IP:8000`

3. **Start your FastAPI backend:**
   ```bash
   # Make sure your backend is running on port 8000
   uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```

4. **Start Expo development server:**
   ```bash
   npm start
   ```

5. **Run on your device:**
   - Press `i` for iOS simulator
   - Press `a` for Android emulator
   - Scan QR code with Expo Go app for physical device

## Backend Endpoints Required

Your FastAPI backend must implement these endpoints:

- `POST /register` - User registration
- `POST /login` - User login (returns JWT)
- `POST /text` - RAG chat
- `POST /image` - Image generation
- `POST /data/upload` - CSV upload
- `GET /data/eda` - EDA results
- `POST /data/train` - Train model
- `POST /data/predict` - Predictions

## First Time Setup

1. Register a new account in the app
2. Login with your credentials
3. Try the chat feature first (simplest to test)
4. Upload a CSV file in the Data tab
5. Generate an image in the Image tab

## Troubleshooting

**Can't connect to backend?**
- Check backend is running: `curl http://localhost:8000`
- Verify correct IP in `.env`
- Try using tunnel: `npx expo start --tunnel`

**Dependencies not installing?**
- Clear cache: `npm cache clean --force`
- Delete node_modules: `rm -rf node_modules`
- Reinstall: `npm install`

**App crashes on startup?**
- Clear Expo cache: `npx expo start -c`
- Check all required packages are installed

## Development Tips

- Use `npm run type-check` to check TypeScript errors
- Hot reload is enabled - save files to see changes instantly
- Check Expo DevTools for logs and errors
- Use React DevTools for debugging components

Enjoy building with AI! 🚀
