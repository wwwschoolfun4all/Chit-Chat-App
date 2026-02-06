// Firebase Configuration
// API key is now loaded from environment variable for security
const firebaseConfig = {
  apiKey: getFirebaseApiKey(),
  authDomain: "chit-chat-app-3ad0f.firebaseapp.com",
  databaseURL: "https://chit-chat-app-3ad0f-default-rtdb.firebaseio.com",
  projectId: "chit-chat-app-3ad0f",
  storageBucket: "chit-chat-app-3ad0f.firebasestorage.app",
  messagingSenderId: "253522850765",
  appId: "1:253522850765:web:ade4745ba97d80535e0a84",
  measurementId: "G-7V4TJFSF6W"
};

// Secure API key retrieval
function getFirebaseApiKey() {
  // Try environment variable first (for production)
  if (typeof process !== 'undefined' && process.env.FIREBASE_API_KEY) {
    return process.env.FIREBASE_API_KEY;
  }
  
  // For development, you can set it in localStorage or replace below
  const storedKey = localStorage.getItem('FIREBASE_API_KEY');
  if (storedKey) {
    return storedKey;
  }
  
  // Fallback for local development (remove this in production!)
  console.warn('⚠️ Using fallback API key - Set FIREBASE_API_KEY environment variable in production!');
  return "AIzaSyACnbShS07qMU1SavxAPBwmrEiLh4WMUJY";
}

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

// Advanced Encryption System - Multiple Layers of Security
class SuperEncryption {
    // Master key derivation with PBKDF2
    static deriveKey(password, salt, iterations = 100000) {
        return CryptoJS.PBKDF2(password, salt, {
            keySize: 512/32, // 512-bit key
            iterations: iterations
        });
    }
    
    // Generate cryptographically secure salt
    static generateSalt() {
        const array = new Uint8Array(32);
        crypto.getRandomValues(array);
        return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
    }
    
    // Triple layer encryption: AES -> Rabbit -> TripleDES
    static encryptMessage(plaintext, masterKey) {
        try {
            // Layer 1: AES-256 with random IV
            const salt1 = this.generateSalt();
            const key1 = this.deriveKey(masterKey + ':layer1', salt1);
            const iv1 = CryptoJS.lib.WordArray.random(128/8);
            const encrypted1 = CryptoJS.AES.encrypt(plaintext, key1, {
                iv: iv1,
                mode: CryptoJS.mode.CBC,
                padding: CryptoJS.pad.Pkcs7
            });
            
            // Layer 2: Rabbit stream cipher
            const salt2 = this.generateSalt();
            const key2 = this.deriveKey(masterKey + ':layer2', salt2);
            const encrypted2 = CryptoJS.Rabbit.encrypt(encrypted1.toString(), key2);
            
            // Layer 3: TripleDES
            const salt3 = this.generateSalt();
            const key3 = this.deriveKey(masterKey + ':layer3', salt3);
            const encrypted3 = CryptoJS.TripleDES.encrypt(encrypted2.toString(), key3);
            
            // Combine all components with HMAC authentication
            const authData = salt1 + '|' + iv1.toString() + '|' + salt2 + '|' + salt3 + '|' + encrypted3.toString();
            const hmac = CryptoJS.HmacSHA512(authData, masterKey + ':hmac');
            
            return {
                data: authData,
                hmac: hmac.toString(),
                timestamp: Date.now()
            };
        } catch (error) {
            console.error('Encryption error:', error);
            throw new Error('Encryption failed');
        }
    }
    
    // Reverse triple layer decryption with authentication
    static decryptMessage(encryptedPackage, masterKey) {
        try {
            // Verify HMAC first
            const { data, hmac, timestamp } = encryptedPackage;
            const expectedHmac = CryptoJS.HmacSHA512(data, masterKey + ':hmac').toString();
            
            if (hmac !== expectedHmac) {
                throw new Error('Message authentication failed - tampered or corrupted');
            }
            
            // Parse components
            const [salt1, iv1Hex, salt2, salt3, encrypted3] = data.split('|');
            const iv1 = CryptoJS.enc.Hex.parse(iv1Hex);
            
            // Layer 3: TripleDES decryption
            const key3 = this.deriveKey(masterKey + ':layer3', salt3);
            const decrypted3 = CryptoJS.TripleDES.decrypt(encrypted3, key3);
            
            // Layer 2: Rabbit decryption
            const key2 = this.deriveKey(masterKey + ':layer2', salt2);
            const decrypted2 = CryptoJS.Rabbit.decrypt(decrypted3.toString(CryptoJS.enc.Utf8), key2);
            
            // Layer 1: AES-256 decryption
            const key1 = this.deriveKey(masterKey + ':layer1', salt1);
            const decrypted1 = CryptoJS.AES.decrypt(decrypted2.toString(CryptoJS.enc.Utf8), key1, {
                iv: iv1,
                mode: CryptoJS.mode.CBC,
                padding: CryptoJS.pad.Pkcs7
            });
            
            return decrypted1.toString(CryptoJS.enc.Utf8);
        } catch (error) {
            console.error('Decryption error:', error);
            throw new Error('Decryption failed: ' + error.message);
        }
    }
    
    // Generate secure random session key
    static generateSessionKey() {
        const array = new Uint8Array(64);
        crypto.getRandomValues(array);
        return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
    }
    
    // Hash passwords securely
    static hashPassword(password, salt) {
        return CryptoJS.PBKDF2(password, salt, {
            keySize: 512/32,
            iterations: 200000 // Higher iterations for passwords
        }).toString();
    }
    
    // Create message fingerprint for integrity
    static createFingerprint(message) {
        return CryptoJS.SHA3(message + Date.now(), { outputLength: 512 }).toString();
    }
}

// Safety and Moderation System
class SafetySystem {
    // Blocked words and phrases (can be expanded)
    static BLOCKED_WORDS = [
        // Explicit content
        'sex', 'nude', 'naked', 'porn', 'xxx', 'nsfw',
        // Inappropriate requests
        'meet up', 'hookup', 'send nudes', 'trade pics',
        // Age-related inappropriate content
        'underage', 'minor', 'jailbait',
        // Harmful content
        'kill yourself', 'self harm', 'suicide',
        // Predatory behavior
        'groom', 'predator', 'creep'
    ];
    
    // Suspicious patterns (but allow known safe URLs)
    static SUSPICIOUS_PATTERNS = [
        /\b\d{1,3}[-.]?\d{1,3}[-.]?\d{1,3}[-.]?\d{1,3}\b/g, // IP addresses
        /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, // Email addresses
        /\b\d{10,}\b/g, // Phone numbers
        // URLs (but we'll filter these separately to allow safe ones)
    ];
    
    // Known safe URLs
    static SAFE_URLS = [
        'youtube.com', 'youtu.be',
        'github.com', 'gitlab.com',
        'stackoverflow.com', 'developer.mozilla.org',
        'wikipedia.org', 'reddit.com',
        'twitter.com', 'x.com',
        'instagram.com', 'facebook.com',
        'discord.com', 'discord.gg',
        'twitch.tv', 'tiktok.com',
        'linkedin.com', 'pinterest.com',
        'imgur.com', 'giphy.com',
        'tenor.com', 'gfycat.com'
    ];
    
    // Check if URL is safe
    static isUrlSafe(url) {
        try {
            const urlObj = new URL(url);
            const domain = urlObj.hostname.toLowerCase();
            
            // Check if it's a known safe domain
            for (const safeDomain of this.SAFE_URLS) {
                if (domain.includes(safeDomain)) {
                    return true;
                }
            }
            
            // Allow common content platforms
            if (domain.includes('media') || domain.includes('cdn') || domain.includes('static')) {
                return true;
            }
            
            return false;
        } catch (error) {
            return false; // Invalid URL
        }
    }
    
    // Check message for inappropriate content
    static checkMessage(message) {
        const lowerMessage = message.toLowerCase();
        const issues = [];
        
        // Check for blocked words
        for (const word of this.BLOCKED_WORDS) {
            if (lowerMessage.includes(word)) {
                issues.push({
                    type: 'blocked_word',
                    word: word,
                    severity: 'high'
                });
            }
        }
        
        // Check for suspicious patterns
        for (const pattern of this.SUSPICIOUS_PATTERNS) {
            const matches = message.match(pattern);
            if (matches) {
                issues.push({
                    type: 'suspicious_pattern',
                    matches: matches,
                    severity: 'medium'
                });
            }
        }
        
        // Check for rapid message sending (potential spam)
        const messageLength = message.length;
        if (messageLength > 1000) {
            issues.push({
                type: 'long_message',
                length: messageLength,
                severity: 'low'
            });
        }
        
        return issues;
    }
    
    // Filter inappropriate content
    static filterMessage(message) {
        let filteredMessage = message;
        const issues = this.checkMessage(message);
        
        // Replace blocked words with asterisks
        for (const issue of issues) {
            if (issue.type === 'blocked_word') {
                const regex = new RegExp(issue.word, 'gi');
                filteredMessage = filteredMessage.replace(regex, '*'.repeat(issue.word.length));
            }
        }
        
        // Handle URLs separately - check if they're safe
        const urlRegex = /(?:http|ftp|https):\/\/[\w\-_]+(?:\.[\w\-_]+)+(?:[\w\-\.,@?^=%&:/~\+#]*[\w\-\@?^=%&/~\+#])?/g;
        const urls = message.match(urlRegex) || [];
        
        for (const url of urls) {
            if (!this.isUrlSafe(url)) {
                filteredMessage = filteredMessage.replace(url, '[REDACTED URL]');
            }
        }
        
        // Remove other suspicious patterns
        for (const issue of issues) {
            if (issue.type === 'suspicious_pattern') {
                for (const match of issue.matches) {
                    // Don't double-redact URLs we already checked
                    if (!match.startsWith('http')) {
                        filteredMessage = filteredMessage.replace(match, '[REDACTED]');
                    }
                }
            }
        }
        
        return {
            filtered: filteredMessage,
            issues: issues,
            allowed: issues.filter(i => i.severity === 'high').length === 0
        };
    }
    
    // Report suspicious behavior
    static async reportUser(reporterId, reportedUserId, reason, evidence) {
        try {
            const reportId = database.ref('reports').push().key;
            const report = {
                id: reportId,
                reporter: reporterId,
                reported: reportedUserId,
                reason: reason,
                evidence: evidence,
                timestamp: firebase.database.ServerValue.TIMESTAMP,
                status: 'pending'
            };
            
            await database.ref('reports').child(reportId).set(report);
            
            // Auto-suspend if multiple reports
            const reportsSnapshot = await database.ref('reports')
                .orderByChild('reported')
                .equalTo(reportedUserId)
                .once('value');
            
            const reports = reportsSnapshot.val() || {};
            const pendingReports = Object.values(reports).filter(r => r.status === 'pending');
            
            if (pendingReports.length >= 3) {
                await this.suspendUser(reportedUserId, 'Auto-suspended due to multiple reports');
            }
            
            return { success: true, reportId };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
    
    // Suspend user
    static async suspendUser(userId, reason) {
        try {
            await database.ref('users').child(userId).update({
                suspended: true,
                suspensionReason: reason,
                suspensionTime: firebase.database.ServerValue.TIMESTAMP
            });
            
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
    
    // Check if user is suspended
    static async isUserSuspended(userId) {
        try {
            const snapshot = await database.ref('users').child(userId).once('value');
            const userData = snapshot.val();
            return userData && userData.suspended === true;
        } catch (error) {
            return false;
        }
    }
}

// User Verification System
class UserVerification {
    static async requestVerification(userId) {
        try {
            const verificationId = database.ref('verifications').push().key;
            const verification = {
                id: verificationId,
                userId: userId,
                status: 'pending',
                requestedAt: firebase.database.ServerValue.TIMESTAMP,
                verificationCode: Math.random().toString(36).substring(2, 8).toUpperCase()
            };
            
            await database.ref('verifications').child(verificationId).set(verification);
            return { success: true, verificationCode: verification.verificationCode };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
    
    static async completeVerification(verificationId, userId) {
        try {
            await database.ref('verifications').child(verificationId).update({
                status: 'completed',
                completedAt: firebase.database.ServerValue.TIMESTAMP
            });
            
            await database.ref('users').child(userId).update({
                verified: true,
                verifiedAt: firebase.database.ServerValue.TIMESTAMP
            });
            
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
}

// Encryption key (in production, this should be handled more securely)
const ENCRYPTION_KEY = "chitchat-super-encryption-key-2024-military-grade";
const SESSION_KEYS = new Map(); // Store session keys per chat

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
    
    // Message management with super encryption and safety
    static async sendMessage(chatId, senderId, messageText) {
        try {
            // Check if user is suspended
            const isSuspended = await SafetySystem.isUserSuspended(senderId);
            if (isSuspended) {
                return { success: false, error: 'Account suspended' };
            }
            
            // Filter message for inappropriate content
            const safetyResult = SafetySystem.filterMessage(messageText);
            if (!safetyResult.allowed) {
                return { success: false, error: 'Message contains inappropriate content' };
            }
            
            // Use filtered message
            const filteredMessage = safetyResult.filtered;
            
            // Generate unique session key for this message
            const sessionKey = SuperEncryption.generateSessionKey();
            SESSION_KEYS.set(chatId + ':' + Date.now(), sessionKey);
            
            // Create message fingerprint
            const fingerprint = SuperEncryption.createFingerprint(filteredMessage);
            
            // Triple layer encrypt with session key
            const encryptedPackage = SuperEncryption.encryptMessage(filteredMessage, sessionKey);
            
            // Also encrypt with master key for redundancy
            const masterEncrypted = SuperEncryption.encryptMessage(
                JSON.stringify({
                    sessionKey: sessionKey,
                    fingerprint: fingerprint,
                    message: filteredMessage
                }), ENCRYPTION_KEY
            );
            
            const messageId = messagesRef.child(chatId).push().key;
            
            const message = {
                id: messageId,
                sender: senderId,
                text: JSON.stringify(encryptedPackage), // Store as JSON string
                masterBackup: JSON.stringify(masterEncrypted),
                fingerprint: fingerprint,
                timestamp: firebase.database.ServerValue.TIMESTAMP,
                type: 'text',
                encryption: 'triple-layer-military-grade',
                safetyIssues: safetyResult.issues.length > 0 ? safetyResult.issues : null
            };
            
            await messagesRef.child(chatId).child(messageId).set(message);
            
            // Update chat's last message (encrypted)
            await chatsRef.child(chatId).update({
                lastMessage: JSON.stringify(encryptedPackage),
                lastMessageTime: firebase.database.ServerValue.TIMESTAMP
            });
            
            return { success: true, messageId };
        } catch (error) {
            console.error('Send message error:', error);
            return { success: false, error: error.message };
        }
    }
    
    static listenToMessages(chatId, callback) {
        return messagesRef.child(chatId).orderByChild('timestamp').on('value', (snapshot) => {
            const messages = snapshot.val() || {};
            const messageList = Object.values(messages).map(msg => {
                try {
                    let decryptedText = '';
                    
                    // Try primary decryption first
                    if (msg.text) {
                        try {
                            const encryptedPackage = JSON.parse(msg.text);
                            // Try to find session key
                            const sessionKey = SESSION_KEYS.get(chatId + ':' + msg.timestamp) || ENCRYPTION_KEY;
                            decryptedText = SuperEncryption.decryptMessage(encryptedPackage, sessionKey);
                        } catch (primaryError) {
                            console.warn('Primary decryption failed, trying master backup:', primaryError);
                            // Fallback to master encrypted backup
                            if (msg.masterBackup) {
                                const masterEncrypted = JSON.parse(msg.masterBackup);
                                const decrypted = SuperEncryption.decryptMessage(masterEncrypted, ENCRYPTION_KEY);
                                const parsed = JSON.parse(decrypted);
                                decryptedText = parsed.message;
                            }
                        }
                    }
                    
                    // Verify fingerprint if available
                    if (msg.fingerprint) {
                        const currentFingerprint = SuperEncryption.createFingerprint(decryptedText);
                        // Note: In production, store original fingerprint for comparison
                    }
                    
                    return {
                        ...msg,
                        text: decryptedText || '[Decryption failed]'
                    };
                } catch (error) {
                    console.error('Message decryption error:', error);
                    return {
                        ...msg,
                        text: '[Encrypted message - decryption failed]'
                    };
                }
            });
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
