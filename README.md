# Pocket Town 🏡

An open-world cozy life-sim mobile indie game built with **Expo (React Native)**, inspired by *Play Together*.

## Features
- **Open-World Joystick Movement**: Smooth 360° virtual joystick with camera follow across 4 zones (**Town Plaza**, **Sunset Beach**, **Cozy Forest**, **My Home**).
- **Fishing & Bug Catching**: Cast your rod on the pier with haptic feedback (`expo-haptics`), or catch glowing forest bugs with a net.
- **My Home Interior**: Buy furniture and place it anywhere inside your house.
- **Costumes & Companion Pets**: Equip hats/outfits and adopt pets that follow you around town.
- **Offline Save**: Progress automatically saved with `AsyncStorage`.

## Quick Run on Your Phone (Expo Go)
1. Install [Node.js](https://nodejs.org/) (LTS) and download **Expo Go** on your iPhone/Android.
2. Clone this repo and run:
   ```bash
   npm install
   npx expo start
   ```
3. Scan the QR code with your iPhone Camera to launch immediately!

## Build APK / IPA (EAS Build)
```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview   # Generates .apk
```
