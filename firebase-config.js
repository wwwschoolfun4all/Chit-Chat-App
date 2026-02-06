// Firebase Configuration
// Replace with your own Firebase project configuration
const firebaseConfig = {
  apiKey: "AIzaSyACnbShS07qMU1SavxAPBwmrEiLh4WMUJY",
  authDomain: "chit-chat-app-3ad0f.firebaseapp.com",
  databaseURL: "https://chit-chat-app-3ad0f-default-rtdb.firebaseio.com",
  projectId: "chit-chat-app-3ad0f",
  storageBucket: "chit-chat-app-3ad0f.firebasestorage.app",
  messagingSenderId: "253522850765",
  appId: "1:253522850765:web:ade4745ba97d80535e0a84",
  measurementId: "G-7V4TJFSF6W"
};

// Initialize Firebase
try {
    firebase.initializeApp(firebaseConfig);
    console.log('Firebase initialized successfully');
} catch (error) {
    console.error('Firebase initialization error:', error);
}

// Initialize Firebase services
const auth = firebase.auth();
const database = firebase.database();

// Firebase database references
const usersRef = database.ref('users');
const chatsRef = database.ref('chats');
const messagesRef = database.ref('messages');
const onlineStatusRef = database.ref('onlineStatus');

// Encryption key (in production, this should be handled more securely)
const ENCRYPTION_KEY = "chitchat-encryption-key-2024";

// Utility functions for Firebase operations
class FirebaseService {
    // User management
    static async createUser(username, password) {
        try {
            // Create user with email-based auth using username@chitchat.local
            const email = `${username}@chitchat.local`;
            const userCredential = await auth.createUserWithEmailAndPassword(email, password);
            
            // Store additional user data in database
            await usersRef.child(userCredential.user.uid).set({
                username: username,
                email: email,
                createdAt: firebase.database.ServerValue.TIMESTAMP,
                lastSeen: firebase.database.ServerValue.TIMESTAMP
            });
            
            return { success: true, user: userCredential.user };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
    
    static async loginUser(username, password) {
        try {
            const email = `${username}@chitchat.local`;
            const userCredential = await auth.signInWithEmailAndPassword(email, password);
            
            // Update last seen
            await usersRef.child(userCredential.user.uid).update({
                lastSeen: firebase.database.ServerValue.TIMESTAMP
            });
            
            return { success: true, user: userCredential.user };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
    
    static async logoutUser() {
        try {
            await auth.signOut();
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
    
    static getCurrentUser() {
        return auth.currentUser;
    }
    
    // Get user data by username
    static async getUserByUsername(username) {
        try {
            const snapshot = await usersRef.orderByChild('username').equalTo(username).once('value');
            const users = snapshot.val();
            if (users) {
                const userId = Object.keys(users)[0];
                return { success: true, user: { uid: userId, ...users[userId] } };
            }
            return { success: false, error: 'User not found' };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
    
    // Online status management
    static setOnlineStatus(userId, isOnline) {
        const statusRef = onlineStatusRef.child(userId);
        if (isOnline) {
            statusRef.set({
                online: true,
                lastSeen: firebase.database.ServerValue.TIMESTAMP
            });
            
            // Set up disconnect handler
            statusRef.onDisconnect().set({
                online: false,
                lastSeen: firebase.database.ServerValue.TIMESTAMP
            });
        } else {
            statusRef.update({
                online: false,
                lastSeen: firebase.database.ServerValue.TIMESTAMP
            });
        }
    }
    
    static listenToOnlineStatus(userId, callback) {
        return onlineStatusRef.child(userId).on('value', (snapshot) => {
            const status = snapshot.val();
            callback(status || { online: false, lastSeen: null });
        });
    }
    
    // Chat management
    static async createPrivateChat(user1Id, user2Id) {
        try {
            // Generate a unique chat ID
            const chatId = chatsRef.push().key;
            
            // Create chat document
            await chatsRef.child(chatId).set({
                type: 'private',
                participants: [user1Id, user2Id],
                createdAt: firebase.database.ServerValue.TIMESTAMP,
                lastMessage: null,
                lastMessageTime: firebase.database.ServerValue.TIMESTAMP
            });
            
            return { success: true, chatId };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
    
    static async createGroupChat(name, creatorId, participantIds) {
        try {
            const chatId = chatsRef.push().key;
            
            await chatsRef.child(chatId).set({
                type: 'group',
                name: name,
                creator: creatorId,
                participants: [creatorId, ...participantIds],
                createdAt: firebase.database.ServerValue.TIMESTAMP,
                lastMessage: null,
                lastMessageTime: firebase.database.ServerValue.TIMESTAMP
            });
            
            return { success: true, chatId };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
    
    static async getPrivateChat(user1Id, user2Id) {
        try {
            const snapshot = await chatsRef.orderByChild('type').equalTo('private').once('value');
            const chats = snapshot.val();
            
            if (chats) {
                for (const chatId in chats) {
                    const chat = chats[chatId];
                    const participants = chat.participants;
                    if (participants.includes(user1Id) && participants.includes(user2Id)) {
                        return { success: true, chatId, chat };
                    }
                }
            }
            
            return { success: false, error: 'Chat not found' };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
    
    static listenToUserChats(userId, callback) {
        return chatsRef.orderByChild('participants').equalTo(userId).on('value', (snapshot) => {
            const chats = snapshot.val() || {};
            callback(chats);
        });
    }
    
    // Message management
    static async sendMessage(chatId, senderId, messageText) {
        try {
            // Encrypt message
            const encryptedMessage = CryptoJS.AES.encrypt(messageText, ENCRYPTION_KEY).toString();
            
            const messageId = messagesRef.child(chatId).push().key;
            
            const message = {
                id: messageId,
                sender: senderId,
                text: encryptedMessage,
                timestamp: firebase.database.ServerValue.TIMESTAMP,
                type: 'text'
            };
            
            await messagesRef.child(chatId).child(messageId).set(message);
            
            // Update chat's last message
            await chatsRef.child(chatId).update({
                lastMessage: encryptedMessage,
                lastMessageTime: firebase.database.ServerValue.TIMESTAMP
            });
            
            return { success: true, messageId };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
    
    static listenToMessages(chatId, callback) {
        return messagesRef.child(chatId).orderByChild('timestamp').on('value', (snapshot) => {
            const messages = snapshot.val() || {};
            const messageList = Object.values(messages).map(msg => {
                // Decrypt message
                const decryptedText = CryptoJS.AES.decrypt(msg.text, ENCRYPTION_KEY).toString(CryptoJS.enc.Utf8);
                return {
                    ...msg,
                    text: decryptedText
                };
            });
            callback(messageList);
        });
    }
    
    static stopListening(ref) {
        if (ref && typeof ref.off === 'function') {
            ref.off();
        }
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { FirebaseService, ENCRYPTION_KEY };
}
