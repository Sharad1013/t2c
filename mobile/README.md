# Trash2Cash mobile app

One React Native (Expo) app for iPhone and Android. It uses the existing backend in `../server` without any changes to it.

- **Households:** pickups, OTP, coins, streak, EcoStore, Resale Store, profile
- **Inspectors:** application, requests, photo checks, OTP, delivery, alerts, profile
- **Admins:** inspectors, users, pickups, products, resale review
- **Everyone:** Kabir (AI assistant) and support

## Run it on your phone

1. Install **Expo Go** from the App Store or Play Store.
2. Connect the phone and the Mac to the same Wi-Fi.
3. Start the backend in `../server`, and the assistant in `../rag` if you want Kabir to answer.
4. In this folder, run `npm install` (first time only), then `npx expo start`.
5. Scan the QR code: with the Camera app on iPhone, or inside Expo Go on Android.

The app finds the backend on your Mac (port 3000) by itself.

## Settings

Once the backend is hosted online, copy `.env.example` to `.env`, set `EXPO_PUBLIC_API_URL`, and restart Expo.

## Folders

| Folder | What it holds |
|---|---|
| `src/app` | Screens. The file path is the screen's address |
| `src/screens` | Screens shared by households and inspectors |
| `src/components` | Reusable parts, with buttons, inputs and layout in `ui.js` |
| `src/context` | Login state and inspector alerts |
| `src/api` | All backend calls |
| `src/utils` | Formatting, checks, photos and storage |
