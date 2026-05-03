# Notification Sounds

Place your custom notification sound here:

  **File required:** `notification.wav`

## Requirements

- Format: WAV (PCM, 16-bit)
- Duration: 1–3 seconds recommended
- Filename: `notification.wav` (exact — referenced in app.json and the Android channel)

## How to get a sound

Option A — Use any short WAV file (e.g. from freesound.org, royalty-free).
Option B — Convert an MP3 to WAV:
  ffmpeg -i input.mp3 -ar 44100 -ac 1 notification.wav

## How it's wired

- `app.json` → `expo-notifications.sounds` copies the file into `android/app/src/main/res/raw/notification.wav` at native build time.
- `notifications.ts` → `setNotificationChannelAsync('orders', { sound: 'notification' })` sets it as the channel default (Android).
- Backend push payload → `"sound": "notification.wav"` asks Expo to use this sound on iOS and as a hint on Android.
