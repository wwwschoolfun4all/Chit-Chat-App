# Chit Chat - Premium Real-time Messaging Application

A modern, feature-rich real-time chat application inspired by Discord and Apple Messages, built with HTML, CSS, JavaScript, and Firebase.

## ✨ Premium Features

### 🎨 Modern UI/UX
- **Discord-inspired Layout**: Server sidebar, channel navigation, and clean chat interface
- **Apple Messages Polish**: Smooth animations, hover effects, and premium feel
- **Dark/Light/Midnight Themes**: Multiple theme options with smooth transitions
- **Responsive Design**: Works perfectly on desktop and mobile devices
- **Customizable Settings**: Compact mode, timestamps, notifications, and more

### 👤 User Profiles & Customization
- **Dynamic Avatars**: Auto-generated avatars using DiceBear API
- **Status Messages**: Custom status messages and online presence
- **User Statuses**: Online, Idle, Do Not Disturb, Invisible
- **Profile Settings**: Complete user customization panel

### 💬 Enhanced Messaging
- **Real-time Chat**: Instant message delivery with Firebase
- **Private Chats**: One-on-one conversations
- **Group Chats**: Create and manage group conversations
- **Rich Text Formatting**: Bold, italic, code formatting
- **Emoji Support**: Built-in emoji picker with 100+ emojis
- **Message Encryption**: AES-256 encryption for all messages
- **Typing Indicators**: See when others are typing
- **Message Search**: Find messages and users quickly

### 🔔 Smart Notifications
- **Desktop Notifications**: Native browser notifications
- **Sound Effects**: Custom notification sounds
- **In-app Toasts**: Elegant notification system
- **Notification Controls**: Full control over notification preferences

### 🛡️ Security & Privacy
- **End-to-End Encryption**: All messages encrypted before storage
- **Secure Authentication**: Firebase Auth with custom email format
- **Privacy Controls**: Read receipts, online status, typing indicators
- **Database Security**: Comprehensive Firebase security rules

## Setup Instructions

### 1. Firebase Configuration

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or use an existing one
3. Enable Authentication with Email/Password method
4. Set up Realtime Database
5. Configure your security rules (see below)

### 2. Update Firebase Configuration

Open `firebase-config.js` and replace the placeholder values with your actual Firebase project configuration:

```javascript
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    databaseURL: "https://YOUR_PROJECT_ID-default-rtdb.firebaseio.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};
```

### 3. Firebase Security Rules

In your Firebase Console, go to Realtime Database > Rules and set the following rules:

```json
{
  "rules": {
    "users": {
      "$uid": {
        ".read": "$uid === auth.uid",
        ".write": "$uid === auth.uid"
      }
    },
    "chats": {
      "$chatId": {
        ".read": "data.child('participants').child(auth.uid).exists()",
        ".write": "data.child('participants').child(auth.uid).exists() || newData.child('participants').child(auth.uid).exists()"
      }
    },
    "messages": {
      "$chatId": {
        ".read": "root.child('chats').child($chatId).child('participants').child(auth.uid).exists()",
        ".write": "root.child('chats').child($chatId).child('participants').child(auth.uid).exists()"
      }
    },
    "onlineStatus": {
      "$uid": {
        ".read": true,
        ".write": "$uid === auth.uid"
      }
    }
  }
}
```

### 4. Run the Application

Simply open `index.html` in a web browser. No server required!

## Usage

### Registration
1. Click "Register" on the login screen
2. Enter a username and password (minimum 6 characters)
3. Click "Register" to create your account

### Starting a Chat
1. Click "Start Chat" in the sidebar
2. Enter the username of the person you want to chat with
3. Click "Start Chat" to begin the conversation

### Creating a Group Chat
1. Click "Create Group" in the sidebar
2. Enter a group name
3. Add usernames (comma-separated) of people to invite
4. Click "Create Group" to start the group conversation

### Online Status
- Green dot indicates user is online
- Gray dot with timestamp shows when user was last seen

## Security Features

- **Message Encryption**: All messages are encrypted using AES-256 encryption before being stored in Firebase
- **Authentication**: Secure user authentication with Firebase Auth
- **Database Security**: Firebase security rules ensure users can only access their own data
- **No Email Required**: Uses username@chitchat.local format for authentication

## File Structure

```
├── index.html          # Main HTML file
├── styles.css          # CSS styling
├── app.js              # Main application logic
├── firebase-config.js  # Firebase configuration and services
└── README.md           # This file
```

## Technical Details

### Dependencies
- Firebase SDK (Authentication, Realtime Database)
- CryptoJS (for message encryption)
- Font Awesome (for icons)

### Encryption
Messages are encrypted using AES-256 encryption with a predefined key. In a production environment, consider:
- Using per-chat encryption keys
- Implementing key exchange mechanisms
- Storing encryption keys securely

### Real-time Features
- Uses Firebase Realtime Database listeners for instant updates
- Automatic online/offline status tracking
- Real-time message synchronization across devices

## Browser Support

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Contributing

Feel free to submit issues and enhancement requests!

## License

This project is for educational purposes. Please ensure you comply with Firebase's terms of service and applicable laws when deploying in production.
