// Enhanced Chit Chat Application - Premium Features
class ChitChatApp {
    constructor() {
        this.currentUser = null;
        this.currentChat = null;
        this.currentServer = null;
        this.chats = {};
        this.servers = {};
        this.listeners = [];
        this.onlineStatusListeners = {};
        this.typingTimeouts = {};
        this.currentTheme = 'dark';
        this.replyingTo = null;
        this.recordingState = false;
        this.messageReactions = {};
        this.settings = {
            compactMode: false,
            showTimestamps: true,
            readReceipts: true,
            typingIndicators: true,
            onlineStatus: true,
            desktopNotifications: true,
            soundNotifications: true
        };
        
        this.initializeEventListeners();
        this.loadSettings();
        this.checkAuthState();
    }
    
    // Safety and moderation methods
    async reportUser(userId, reason) {
        try {
            const result = await SafetySystem.reportUser(
                this.currentUser.uid,
                userId,
                reason,
                `Reported from chat: ${this.currentChat}`
            );
            
            if (result.success) {
                this.showNotification('User Reported', 'Thank you for helping keep our community safe', 'fa-shield-alt');
            } else {
                this.showNotification('Report Failed', result.error, 'fa-exclamation-triangle');
            }
        } catch (error) {
            console.error('Report error:', error);
            this.showNotification('Report Failed', 'Unable to submit report', 'fa-exclamation-triangle');
        }
    }
    
    async requestVerification() {
        try {
            const result = await UserVerification.requestVerification(this.currentUser.uid);
            if (result.success) {
                this.showNotification('Verification Requested', `Your verification code is: ${result.verificationCode}`, 'fa-check-circle');
                // Store verification code for later completion
                this.pendingVerification = result.verificationCode;
            }
        } catch (error) {
            console.error('Verification error:', error);
        }
    }
    
    showSafetyModal(userId, username) {
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-content safety-modal">
                <h3>Safety Options for ${username}</h3>
                <div class="safety-options">
                    <button class="safety-btn report-btn" onclick="app.reportUser('${userId}', 'inappropriate_behavior')">
                        <i class="fas fa-flag"></i> Report Inappropriate Behavior
                    </button>
                    <button class="safety-btn report-btn" onclick="app.reportUser('${userId}', 'harassment')">
                        <i class="fas fa-user-shield"></i> Report Harassment
                    </button>
                    <button class="safety-btn report-btn" onclick="app.reportUser('${userId}', 'spam')">
                        <i class="fas fa-ban"></i> Report Spam
                    </button>
                    <button class="safety-btn block-btn" onclick="app.blockUser('${userId}')">
                        <i class="fas fa-user-slash"></i> Block User
                    </button>
                </div>
                <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">Close</button>
            </div>
        `;
        document.body.appendChild(modal);
    }
    
    async blockUser(userId) {
        try {
            await database.ref('users').child(this.currentUser.uid).child('blocked').child(userId).set(true);
            this.showNotification('User Blocked', 'You will no longer see messages from this user', 'fa-user-slash');
            document.querySelector('.modal-overlay').remove();
        } catch (error) {
            console.error('Block error:', error);
        }
    }
    
    initializeEventListeners() {
        // Auth form switching
        const showRegisterBtn = document.getElementById('showRegister');
        const showLoginBtn = document.getElementById('showLogin');
        const loginFormElement = document.getElementById('loginFormElement');
        const registerFormElement = document.getElementById('registerFormElement');
        
        if (showRegisterBtn) {
            showRegisterBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.showRegisterForm();
            });
        }
        
        if (showLoginBtn) {
            showLoginBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.showLoginForm();
            });
        }
        
        if (loginFormElement) {
            loginFormElement.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }
        
        if (registerFormElement) {
            registerFormElement.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleRegister();
            });
        }
        
        // Theme toggle
        const authThemeToggle = document.getElementById('authThemeToggle');
        if (authThemeToggle) {
            authThemeToggle.addEventListener('click', () => {
                this.toggleTheme();
            });
        }
        
        // Chat actions
        const startChatBtn = document.getElementById('startChatBtn');
        if (startChatBtn) {
            startChatBtn.addEventListener('click', () => {
                this.showStartChatModal();
            });
        }
        
        const createGroupBtn = document.getElementById('createGroupBtn');
        if (createGroupBtn) {
            createGroupBtn.addEventListener('click', () => {
                this.showCreateGroupModal();
            });
        }
        
        const welcomeStartChat = document.getElementById('welcomeStartChat');
        if (welcomeStartChat) {
            welcomeStartChat.addEventListener('click', () => {
                this.showStartChatModal();
            });
        }
        
        const welcomeCreateGroup = document.getElementById('welcomeCreateGroup');
        if (welcomeCreateGroup) {
            welcomeCreateGroup.addEventListener('click', () => {
                this.showCreateGroupModal();
            });
        }
        
        // Settings
        const settingsBtn = document.getElementById('settingsBtn');
        if (settingsBtn) {
            settingsBtn.addEventListener('click', () => {
                this.showUserSettingsModal();
            });
        }
        
        const userSettingsBtn = document.getElementById('userSettingsBtn');
        if (userSettingsBtn) {
            userSettingsBtn.addEventListener('click', () => {
                this.showUserSettingsModal();
            });
        }
        
        // Logout
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                this.handleLogout();
            });
        }
        
        // Modal close buttons
        const closeStartChatModal = document.getElementById('closeStartChatModal');
        if (closeStartChatModal) {
            closeStartChatModal.addEventListener('click', () => {
                this.hideStartChatModal();
            });
        }
        
        const closeCreateGroupModal = document.getElementById('closeCreateGroupModal');
        if (closeCreateGroupModal) {
            closeCreateGroupModal.addEventListener('click', () => {
                this.hideCreateGroupModal();
            });
        }
        
        // Modal forms
        const startChatForm = document.getElementById('startChatForm');
        if (startChatForm) {
            startChatForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleStartChat();
            });
        }
        
        const createGroupForm = document.getElementById('createGroupForm');
        if (createGroupForm) {
            createGroupForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleCreateGroup();
            });
        }
        
        // User search
        const userSearchInput = document.getElementById('userSearchInput');
        if (userSearchInput) {
            userSearchInput.addEventListener('input', (e) => {
                this.searchUsers(e.target.value);
            });
        }
        
        // Enhanced message input functionality
        const messageInput = document.getElementById('messageInput');
        if (messageInput) {
            // Auto-resize textarea
            messageInput.addEventListener('input', () => {
                messageInput.style.height = 'auto';
                messageInput.style.height = messageInput.scrollHeight + 'px';
                this.handleTyping(messageInput.value);
            });
            
            // Rich text formatting shortcuts
            messageInput.addEventListener('keydown', (e) => {
                this.handleMessageFormatting(e);
            });
            
            // Mention system
            messageInput.addEventListener('input', (e) => {
                this.handleMentionInput(e.target.value, e.target.selectionStart);
            });
        }
        
        // GIF button
        const gifBtn = document.getElementById('gifBtn');
        if (gifBtn) {
            gifBtn.addEventListener('click', () => {
                this.showGifPicker();
            });
        }
        
        // Sticker button
        const stickerBtn = document.getElementById('stickerBtn');
        if (stickerBtn) {
            stickerBtn.addEventListener('click', () => {
                this.showStickerPicker();
            });
        }
        
        // Enhanced file attachment
        const attachBtn = document.getElementById('attachBtn');
        if (attachBtn) {
            attachBtn.addEventListener('click', () => {
                this.showFilePicker();
            });
        }
        
        // Emoji picker
        const emojiBtn = document.getElementById('emojiBtn');
        if (emojiBtn) {
            emojiBtn.addEventListener('click', () => {
                this.toggleEmojiPicker();
            });
        }
        
        const closeEmojiPicker = document.getElementById('closeEmojiPicker');
        if (closeEmojiPicker) {
            closeEmojiPicker.addEventListener('click', () => {
                this.hideEmojiPicker();
            });
        }
        
        // Voice recording
        const voiceRecordBtn = document.getElementById('voiceRecordBtn');
        if (voiceRecordBtn) {
            voiceRecordBtn.addEventListener('click', () => {
                this.toggleVoiceRecording();
            });
        }
        
        // Settings tabs
        const tabBtns = document.querySelectorAll('.tab-btn');
        if (tabBtns) {
            tabBtns.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    this.switchSettingsTab(e.target.dataset.tab);
                });
            });
        }
        
        // Avatar change functionality
        const avatarUploadBtn = document.getElementById('avatarUploadBtn');
        const avatarFileInput = document.getElementById('avatarFileInput');
        
        if (avatarUploadBtn && avatarFileInput) {
            avatarUploadBtn.addEventListener('click', () => {
                avatarFileInput.click();
            });
            
            avatarFileInput.addEventListener('change', (e) => {
                this.handleAvatarUpload(e.target.files[0]);
            });
        }
        
        // Background upload functionality
        const bgUploadBtn = document.getElementById('bgUploadBtn');
        const bgFileInput = document.getElementById('bgFileInput');
        
        if (bgUploadBtn && bgFileInput) {
            bgUploadBtn.addEventListener('click', () => {
                bgFileInput.click();
            });
            
            bgFileInput.addEventListener('change', (e) => {
                this.handleBackgroundUpload(e.target.files[0]);
            });
        }
        
        // Voice settings
        const voiceTestBtn = document.getElementById('voiceTestBtn');
        if (voiceTestBtn) {
            voiceTestBtn.addEventListener('click', () => {
                this.testMicrophone();
            });
        }
        
        // Load audio devices
        this.loadAudioDevices();
        
        // User avatar click to open settings
        const userAvatar = document.getElementById('currentUserAvatar');
        if (userAvatar) {
            userAvatar.addEventListener('click', () => {
                this.showUserSettingsModal();
            });
        }
        
        // Theme options
        const themeOptions = document.querySelectorAll('.theme-option');
        if (themeOptions) {
            themeOptions.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    this.setTheme(e.target.dataset.theme);
                });
            });
        }
        
        // Settings checkboxes
        const checkboxes = document.querySelectorAll('.checkbox-label input');
        if (checkboxes) {
            checkboxes.forEach(checkbox => {
                checkbox.addEventListener('change', (e) => {
                    this.updateSetting(e.target.id, e.target.checked);
                });
            });
        }
        
        // Modal close buttons
        const closeUserSettingsModal = document.getElementById('closeUserSettingsModal');
        if (closeUserSettingsModal) {
            closeUserSettingsModal.addEventListener('click', () => {
                this.hideUserSettingsModal();
            });
        }
        
        // Server management
        const addServerBtn = document.getElementById('addServerBtn');
        if (addServerBtn) {
            addServerBtn.addEventListener('click', () => {
                this.showCreateServerModal();
            });
        }
        
        const closeCreateServerModal = document.getElementById('closeCreateServerModal');
        if (closeCreateServerModal) {
            closeCreateServerModal.addEventListener('click', () => {
                this.hideCreateServerModal();
            });
        }
        
        const createServerForm = document.getElementById('createServerForm');
        if (createServerForm) {
            createServerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleCreateServer();
            });
        }
        
        // Server list click
        const homeServer = document.getElementById('homeServer');
        if (homeServer) {
            homeServer.addEventListener('click', () => {
                this.switchToDirectMessages();
            });
        }
        
        // Message reactions and replies
        const closeReactionPicker = document.getElementById('closeReactionPicker');
        if (closeReactionPicker) {
            closeReactionPicker.addEventListener('click', () => {
                this.hideReactionPicker();
            });
        }
        
        const closeMembersBtn = document.getElementById('closeMembersBtn');
        if (closeMembersBtn) {
            closeMembersBtn.addEventListener('click', () => {
                document.getElementById('membersSidebar').classList.add('hidden');
            });
        }
        
        const replyForm = document.getElementById('replyForm');
        if (replyForm) {
            replyForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleSendReply();
            });
        }
        
        // Close modals when clicking outside
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.classList.add('hidden');
            }
        });
    }
    
    // UI Helper Methods
    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        document.getElementById(screenId).classList.add('active');
    }
    
    showLoading() {
        document.getElementById('loadingOverlay').classList.remove('hidden');
    }
    
    hideLoading() {
        document.getElementById('loadingOverlay').classList.add('hidden');
    }
    
    showLoginForm() {
        document.getElementById('loginForm').classList.remove('hidden');
        document.getElementById('registerForm').classList.add('hidden');
    }
    
    showRegisterForm() {
        document.getElementById('registerForm').classList.remove('hidden');
        document.getElementById('loginForm').classList.add('hidden');
    }
    
    showStartChatModal() {
        document.getElementById('startChatModal').classList.remove('hidden');
        document.getElementById('chatUsername').focus();
    }
    
    hideStartChatModal() {
        document.getElementById('startChatModal').classList.add('hidden');
        document.getElementById('startChatForm').reset();
        document.getElementById('userSearchResults').innerHTML = '';
    }
    
    showUserSettingsModal() {
        document.getElementById('userSettingsModal').classList.remove('hidden');
        this.loadUserSettings();
    }
    
    hideUserSettingsModal() {
        document.getElementById('userSettingsModal').classList.add('hidden');
    }
    
    toggleEmojiPicker() {
        const picker = document.getElementById('emojiPicker');
        picker.classList.toggle('hidden');
        if (!picker.classList.contains('hidden')) {
            this.loadEmojis();
        }
    }
    
    hideEmojiPicker() {
        document.getElementById('emojiPicker').classList.add('hidden');
    }
    
    // Theme Management
    toggleTheme() {
        const themes = ['dark', 'light', 'midnight'];
        const currentIndex = themes.indexOf(this.currentTheme);
        const nextIndex = (currentIndex + 1) % themes.length;
        this.setTheme(themes[nextIndex]);
    }
    
    setTheme(theme) {
        this.currentTheme = theme;
        document.body.className = `${theme}-theme`;
        
        // Update theme buttons
        document.querySelectorAll('.theme-option').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-theme="${theme}"]`)?.classList.add('active');
        
        // Update theme toggle icon
        const icon = document.querySelector('#authThemeToggle i');
        if (icon) {
            icon.className = theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
        }
        
        this.saveSettings();
    }
    
    // Settings Management
    loadSettings() {
        const saved = localStorage.getItem('chitchat-settings');
        if (saved) {
            this.settings = { ...this.settings, ...JSON.parse(saved) };
        }
        
        // Apply settings
        document.getElementById('compactMode').checked = this.settings.compactMode;
        document.getElementById('showTimestamps').checked = this.settings.showTimestamps;
        document.getElementById('readReceipts').checked = this.settings.readReceipts;
        document.getElementById('typingIndicators').checked = this.settings.typingIndicators;
        document.getElementById('onlineStatus').checked = this.settings.onlineStatus;
        document.getElementById('desktopNotifications').checked = this.settings.desktopNotifications;
        document.getElementById('soundNotifications').checked = this.settings.soundNotifications;
        
        if (this.settings.compactMode) {
            document.body.classList.add('compact-mode');
        }
    }
    
    saveSettings() {
        localStorage.setItem('chitchat-settings', JSON.stringify(this.settings));
    }
    
    updateSetting(key, value) {
        this.settings[key] = value;
        this.saveSettings();
        
        if (key === 'compactMode') {
            document.body.classList.toggle('compact-mode', value);
        }
    }
    
    loadUserSettings() {
        if (!this.currentUser) return;
        
        // Load user profile data
        usersRef.child(this.currentUser.uid).once('value', (snapshot) => {
            const userData = snapshot.val() || {};
            document.getElementById('settingsUsername').value = this.currentUser.username;
            document.getElementById('settingsStatus').value = userData.statusMessage || '';
            document.getElementById('settingsUserStatus').value = userData.userStatus || 'online';
            
            // Update avatar
            const avatarUrl = userData.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${this.currentUser.username}`;
            document.getElementById('userAvatarImg').src = avatarUrl;
            document.getElementById('settingsAvatarImg').src = avatarUrl;
        });
    }
    
    switchSettingsTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
        
        // Update tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(`${tabName}Tab`).classList.add('active');
    }
    
    // Authentication Methods
    async checkAuthState() {
        auth.onAuthStateChanged(async (user) => {
            if (user) {
                this.showLoading();
                await this.handleUserLoggedIn(user);
                this.hideLoading();
            } else {
                this.handleUserLoggedOut();
            }
        });
    }
    
    async handleUserLoggedIn(user) {
        // Get user data from database
        const userSnapshot = await usersRef.child(user.uid).once('value');
        const userData = userSnapshot.val();
        
        this.currentUser = {
            uid: user.uid,
            username: userData.username,
            email: userData.email,
            avatar: userData.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`,
            background: userData.background,
            status: userData.status || 'online',
            statusText: userData.statusText || 'Online'
        };
        
        // Update UI with user data
        this.updateUserProfile();
        
        // Load custom background if exists
        if (this.currentUser.background) {
            this.loadUserBackground(this.currentUser.background);
        }
        
        // Set online status
        FirebaseService.setOnlineStatus(this.currentUser.uid, true);
        
        // Load user's chats
        this.loadUserChats();
        
        // Show chat screen
        this.showScreen('chatScreen');
        
        // Play notification sound only
    }
    
    // Update user profile UI
    updateUserProfile() {
        if (!this.currentUser) return;
        
        // Update username display
        const currentUsername = document.getElementById('currentUsername');
        if (currentUsername) {
            currentUsername.textContent = this.currentUser.username;
        }
        
        // Update user status text
        const userStatusText = document.getElementById('userStatusText');
        if (userStatusText) {
            userStatusText.textContent = this.currentUser.statusText || 'Online';
        }
        
        // Update user avatar
        const userAvatarImg = document.getElementById('userAvatarImg');
        if (userAvatarImg) {
            userAvatarImg.src = this.currentUser.avatar;
        }
        
        // Update settings modal fields
        const settingsUsername = document.getElementById('settingsUsername');
        if (settingsUsername) {
            settingsUsername.value = this.currentUser.username;
        }
        
        const settingsStatus = document.getElementById('settingsStatus');
        if (settingsStatus) {
            settingsStatus.value = this.currentUser.statusText || '';
        }
        
        const settingsUserStatus = document.getElementById('settingsUserStatus');
        if (settingsUserStatus) {
            settingsUserStatus.value = this.currentUser.status || 'online';
        }
        
        const settingsAvatarImg = document.getElementById('settingsAvatarImg');
        if (settingsAvatarImg) {
            settingsAvatarImg.src = this.currentUser.avatar;
        }
    }
    
    loadUserBackground(bgUrl) {
        // Apply background to chat container
        const chatContainer = document.querySelector('.chat-container');
        if (chatContainer) {
            chatContainer.style.backgroundImage = `url(${bgUrl})`;
            chatContainer.style.backgroundSize = 'cover';
            chatContainer.style.backgroundPosition = 'center';
            chatContainer.style.backgroundAttachment = 'fixed';
        }
        
        // Also apply to main chat area
        const mainChat = document.querySelector('.main-chat');
        if (mainChat) {
            mainChat.style.backgroundImage = `url(${bgUrl})`;
            mainChat.style.backgroundSize = 'cover';
            mainChat.style.backgroundPosition = 'center';
            mainChat.style.backgroundAttachment = 'fixed';
        }
    }
    
        
    handleUserLoggedOut() {
        this.currentUser = null;
        this.currentChat = null;
        this.cleanupListeners();
        this.showScreen('authScreen');
        this.showLoginForm();
    }
    
    async handleLogin() {
        console.log('Login attempt started');
        
        const username = document.getElementById('loginUsername').value.trim();
        const password = document.getElementById('loginPassword').value;
        
        console.log('Username:', username);
        console.log('Password provided:', !!password);
        
        if (!username || !password) {
            this.showError('Please enter both username and password');
            return;
        }
        
        this.showLoading();
        
        console.log('Calling FirebaseService.loginUser...');
        const result = await FirebaseService.loginUser(username, password);
        
        console.log('Login result:', result);
        
        if (result.success) {
            console.log('Login successful, waiting for auth state change...');
            // Auth state change will handle the rest
        } else {
            console.error('Login failed:', result.error);
            this.showError(result.error);
        }
        
        this.hideLoading();
    }
    
    async handleRegister() {
        console.log('Register attempt started');
        
        const username = document.getElementById('registerUsername').value.trim();
        const password = document.getElementById('registerPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        
        console.log('Username:', username);
        console.log('Password provided:', !!password);
        console.log('Confirm password provided:', !!confirmPassword);
        
        if (!username || !password || !confirmPassword) {
            this.showError('Please fill in all fields');
            return;
        }
        
        if (password !== confirmPassword) {
            this.showError('Passwords do not match');
            return;
        }
        
        if (password.length < 6) {
            this.showError('Password must be at least 6 characters long');
            return;
        }
        
        this.showLoading();
        
        console.log('Calling FirebaseService.createUser...');
        const result = await FirebaseService.createUser(username, password);
        
        console.log('Register result:', result);
        
        if (result.success) {
            console.log('Registration successful, waiting for auth state change...');
            // Auth state change will handle the rest
        } else {
            console.error('Registration failed:', result.error);
            this.showError(result.error);
        }
        
        this.hideLoading();
    }
    
    async handleLogout() {
        if (this.currentUser) {
            FirebaseService.setOnlineStatus(this.currentUser.uid, false);
        }
        
        const result = await FirebaseService.logoutUser();
        
        if (!result.success) {
            this.showError(result.error);
        }
    }
    
    // Chat Methods
    async loadUserChats() {
        if (!this.currentUser) return;
        
        const listener = FirebaseService.listenToUserChats(this.currentUser.uid, (chats) => {
            this.chats = chats;
            this.renderChatsList();
        });
        
        this.listeners.push(listener);
    }
    
    renderChatsList() {
        const dmList = document.getElementById('dmList');
        const groupList = document.getElementById('groupList');
        
        dmList.innerHTML = '';
        groupList.innerHTML = '';
        
        if (Object.keys(this.chats).length === 0) {
            dmList.innerHTML = '<div class="no-chats">No direct messages yet</div>';
            groupList.innerHTML = '<div class="no-chats">No group chats yet</div>';
            return;
        }
        
        Object.entries(this.chats).forEach(([chatId, chat]) => {
            const chatItem = this.createChannelItem(chatId, chat);
            if (chat.type === 'private') {
                dmList.appendChild(chatItem);
            } else if (chat.type === 'group') {
                groupList.appendChild(chatItem);
            }
        });
    }
    
    createChannelItem(chatId, chat) {
        const div = document.createElement('div');
        div.className = 'channel-item';
        if (this.currentChat === chatId) {
            div.classList.add('active');
        }
        
        let chatName = 'Unknown Chat';
        let chatIcon = 'fa-comments';
        
        if (chat.type === 'private') {
            const otherUserId = chat.participants.find(id => id !== this.currentUser.uid);
            if (otherUserId) {
                usersRef.child(otherUserId).child('username').once('value', (snapshot) => {
                    const username = snapshot.val();
                    if (username) {
                        div.querySelector('.channel-name').textContent = username;
                    }
                });
            }
            chatIcon = 'fa-user';
        } else if (chat.type === 'group') {
            chatName = chat.name || 'Group Chat';
            chatIcon = 'fa-users';
        }
        
        div.innerHTML = `
            <i class="fas ${chatIcon}"></i>
            <span class="channel-name">${chatName}</span>
            ${chat.unread ? '<div class="unread-indicator"></div>' : ''}
        `;
        
        div.addEventListener('click', () => {
            this.openChat(chatId);
        });
        
        return div;
    }
    
    async openChat(chatId) {
        if (this.currentChat === chatId) return;
        
        this.currentChat = chatId;
        const chat = this.chats[chatId];
        
        // Update UI
        document.getElementById('welcomeScreen').classList.add('hidden');
        document.getElementById('chatWindow').classList.remove('hidden');
        
        // Update chat header
        if (chat.type === 'private') {
            const otherUserId = chat.participants.find(id => id !== this.currentUser.uid);
            if (otherUserId) {
                usersRef.child(otherUserId).once('value', (snapshot) => {
                    const userData = snapshot.val();
                    if (userData) {
                        document.getElementById('chatName').textContent = userData.username;
                        document.getElementById('chatAvatarImg').src = userData.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${userData.username}`;
                        
                        this.listenToUserOnlineStatus(otherUserId);
                    }
                });
            }
            
            // Hide members sidebar for DMs
            document.getElementById('membersSidebar').classList.add('hidden');
        } else if (chat.type === 'group') {
            document.getElementById('chatName').textContent = chat.name || 'Group Chat';
            document.getElementById('chatAvatarImg').src = chat.icon || 'https://api.dicebear.com/7.x/avataaars/svg?seed=group';
            document.getElementById('chatStatus').innerHTML = `<span class="status-dot"></span> ${chat.participants.length} members`;
            
            // Show members sidebar for groups
            document.getElementById('membersSidebar').classList.remove('hidden');
            this.loadGroupMembers(chat);
        }
        
        // Load messages
        this.loadMessages(chatId);
        
        // Update chat list
        this.renderChatsList();
    }
    
    listenToUserOnlineStatus(userId) {
        if (this.onlineStatusListeners[userId]) {
            FirebaseService.stopListening(this.onlineStatusListeners[userId]);
        }
        
        const listener = FirebaseService.listenToOnlineStatus(userId, (status) => {
            const statusElement = document.getElementById('chatStatus');
            const indicatorElement = document.getElementById('chatStatusIndicator');
            
            if (status.online) {
                statusElement.innerHTML = '<span class="status-dot online"></span> Online';
                if (indicatorElement) indicatorElement.className = 'status-indicator online';
            } else {
                const lastSeen = status.lastSeen ? this.formatTime(status.lastSeen) : 'Never';
                statusElement.innerHTML = `<span class="status-dot offline"></span> Last seen ${lastSeen}`;
                if (indicatorElement) indicatorElement.className = 'status-indicator offline';
            }
        });
        
        this.onlineStatusListeners[userId] = listener;
    }
    
    loadGroupMembers(chat) {
        const membersList = document.getElementById('membersList');
        membersList.innerHTML = '';
        
        chat.participants.forEach(async (userId) => {
            const userSnapshot = await usersRef.child(userId).once('value');
            const userData = userSnapshot.val();
            
            if (userData) {
                const memberDiv = document.createElement('div');
                memberDiv.className = 'member-item';
                memberDiv.innerHTML = `
                    <div class="member-avatar">
                        <img src="${userData.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${userData.username}`}" alt="${userData.username}">
                        <div class="status-indicator ${userData.userStatus || 'online'}"></div>
                    </div>
                    <div class="member-info">
                        <div class="member-name">${userData.username}</div>
                        <div class="member-status">${userData.statusMessage || 'Online'}</div>
                    </div>
                `;
                
                membersList.appendChild(memberDiv);
            }
        });
    }
    
    loadMessages(chatId) {
        // Clean up previous message listener
        if (this.messageListener) {
            FirebaseService.stopListening(this.messageListener);
        }
        
        this.messageListener = FirebaseService.listenToMessages(chatId, (messages) => {
            this.renderMessages(messages);
        });
    }
    
    renderMessages(messages) {
        const messagesList = document.getElementById('messagesList');
        messagesList.innerHTML = '';
        
        messages.forEach(message => {
            const messageElement = this.createMessageElement(message);
            messagesList.appendChild(messageElement);
        });
        
        // Scroll to bottom
        messagesList.scrollTop = messagesList.scrollHeight;
    }
    
    createMessageElement(message) {
        const div = document.createElement('div');
        div.className = `message ${message.sender === this.currentUser.uid ? 'own' : ''}`;
        
        const time = this.settings.showTimestamps ? this.formatTime(message.timestamp) : '';
        
        // Check if message is a voice message
        let messageContent = message.text;
        if (message.type === 'voice') {
            const voiceData = JSON.parse(message.text);
            messageContent = `
                <div class="voice-message">
                    <i class="fas fa-microphone"></i>
                    <span>Voice message (${Math.round(voiceData.duration / 1024)}KB)</span>
                    <button class="play-voice-btn" onclick="app.playVoiceMessage('${voiceData.audio}')">
                        <i class="fas fa-play"></i>
                    </button>
                </div>
            `;
        } else {
            messageContent = `<div class="message-text">${this.formatMessageText(message.text)}</div>`;
        }
        
        div.innerHTML = `
            <div class="message-avatar">
                <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=${message.sender}" alt="User">
            </div>
            <div class="message-content">
                ${message.sender !== this.currentUser.uid ? `<div class="message-author">Loading...</div>` : ''}
                ${time ? `<div class="message-time">${time}</div>` : ''}
                <div class="message-bubble">
                    ${messageContent}
                    <div class="message-reactions" id="reactions-${message.id}"></div>
                    <div class="message-actions">
                        <button class="reaction-btn" onclick="app.showReactionPicker('${message.id}')">
                            <i class="fas fa-smile"></i>
                        </button>
                        <button class="reply-btn" onclick="app.replyToMessage('${message.id}', '${message.sender}', '${message.text}')">
                            <i class="fas fa-reply"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>
        `;
        
        // Load sender username for messages from others
        if (message.sender !== this.currentUser.uid) {
            usersRef.child(message.sender).child('username').once('value', (snapshot) => {
                const username = snapshot.val();
                if (username) {
                    div.querySelector('.message-author').textContent = username;
                }
            });
        }
        
        // Load reactions for this message
        this.updateMessageReactions(message.id);
        
        return div;
    }
    
    playVoiceMessage(audioData) {
        const audio = new Audio(audioData);
        audio.play();
        this.showNotification('Playing Voice', 'Voice message playing', 'fa-play');
    }
    
    formatMessageText(text) {
        if (!text) return '';
        
        // Enhanced markdown-like formatting
        return text
            // Bold: **text** -> <strong>text</strong>
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            // Italic: *text* or _text_ -> <em>text</em>
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/_(.*?)_/g, '<em>$1</em>')
            // Strikethrough: ~~text~~ -> <del>text</del>
            .replace(/~~(.*?)~~/g, '<del>$1</del>')
            // Code: `code` -> <code>code</code>
            .replace(/`(.*?)`/g, '<code>$1</code>')
            // Mentions: @username -> <span class="mention">@username</span>
            .replace(/@(\w+)/g, '<span class="mention">@$1</span>')
            // Channels: #channel -> <span class="channel">#channel</span>
            .replace(/#(\w+)/g, '<span class="channel">#$1</span>')
            // URLs: http://... -> <a href="...">...</a>
            .replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank">$1</a>')
            // Enhanced emoji support
            .replace(/:(\w+):/g, (match, emoji) => {
                const emojiMap = {
                    'smile': '😊', 'laugh': '😂', 'heart': '❤️', 'thumbsup': '👍',
                    'sad': '😢', 'angry': '😠', 'cool': '😎', 'wave': '👋',
                    'fire': '🔥', 'clap': '👏', 'pray': '🙏', 'eyes': '👀',
                    'ok_hand': '👌', '100': '💯', 'tada': '🎉', 'confetti': '🎊'
                };
                return emojiMap[emoji] || match;
            });
    }
    
    // Enhanced message formatting and mentions
    handleMessageFormatting(e) {
        const messageInput = e.target;
        const start = messageInput.selectionStart;
        const end = messageInput.selectionEnd;
        const text = messageInput.value;
        
        // Ctrl/Cmd + B for bold
        if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
            e.preventDefault();
            this.wrapSelection(messageInput, start, end, '**', '**');
        }
        
        // Ctrl/Cmd + I for italic
        if ((e.ctrlKey || e.metaKey) && e.key === 'i') {
            e.preventDefault();
            this.wrapSelection(messageInput, start, end, '_', '_');
        }
        
        // Ctrl/Cmd + S for strikethrough
        if ((e.ctrlKey || e.metaKey) && e.key === 's') {
            e.preventDefault();
            this.wrapSelection(messageInput, start, end, '~~', '~~');
        }
        
        // Ctrl/Cmd + E for code
        if ((e.ctrlKey || e.metaKey) && e.key === 'e') {
            e.preventDefault();
            this.wrapSelection(messageInput, start, end, '`', '`');
        }
        
        // Enter to send (Shift+Enter for new line)
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            this.handleSendMessage();
        }
    }
    
    wrapSelection(textarea, start, end, before, after) {
        const text = textarea.value;
        const selectedText = text.substring(start, end);
        const newText = text.substring(0, start) + before + selectedText + after + text.substring(end);
        textarea.value = newText;
        
        // Set cursor position after the inserted text
        const newCursorPos = start + before.length + selectedText.length + after.length;
        textarea.setSelectionRange(newCursorPos, newCursorPos);
        textarea.focus();
    }
    
    handleMentionInput(text, cursorPos) {
        // Check if user is typing a mention
        const beforeCursor = text.substring(0, cursorPos);
        const mentionMatch = beforeCursor.match(/@(\w*)$/);
        
        if (mentionMatch) {
            const query = mentionMatch[1];
            this.showMentionSuggestions(query);
        } else {
            this.hideMentionSuggestions();
        }
    }
    
    showMentionSuggestions(query) {
        // Show user suggestions for mentions
        console.log('Showing mention suggestions for:', query);
        // Implementation would show dropdown with matching users
    }
    
    hideMentionSuggestions() {
        // Hide mention suggestions
        console.log('Hiding mention suggestions');
    }
    
    showGifPicker() {
        // Show GIF picker (would integrate with Giphy API)
        this.showNotification('GIF Picker', 'GIF picker coming soon!', 'fa-film');
    }
    
    showStickerPicker() {
        // Show sticker picker
        this.showNotification('Sticker Picker', 'Sticker picker coming soon!', 'fa-star');
    }
    
    showFilePicker() {
        // Create file input for attachments
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.multiple = true;
        fileInput.accept = 'image/*,video/*,.pdf,.doc,.docx,.txt';
        
        fileInput.addEventListener('change', (e) => {
            this.handleFileAttachments(e.target.files);
        });
        
        fileInput.click();
    }
    
    handleFileAttachments(files) {
        Array.from(files).forEach(file => {
            console.log('File attached:', file.name);
            // Handle file upload and preview
        });
        
        this.showNotification('Files Attached', `${files.length} file(s) attached`, 'fa-paperclip');
    }
    
    async handleSendMessage() {
        const messageInput = document.getElementById('messageInput');
        const messageText = messageInput.value.trim();
        
        if (!messageText || !this.currentChat) return;
        
        const result = await FirebaseService.sendMessage(
            this.currentChat,
            this.currentUser.uid,
            messageText
        );
        
        if (result.success) {
            messageInput.value = '';
            // this.playNotificationSound(); // Disabled to prevent browser alerts
        } else {
            this.showError('Failed to send message: ' + result.error);
        }
    }
    
    handleTyping(text) {
        if (!this.settings.typingIndicators || !this.currentChat) return;
        
        const isTyping = text.length > 0;
        
        // Clear existing timeout
        if (this.typingTimeouts[this.currentChat]) {
            clearTimeout(this.typingTimeouts[this.currentChat]);
        }
        
        if (isTyping) {
            // Set typing status
            database.ref(`typing/${this.currentChat}/${this.currentUser.uid}`).set({
                username: this.currentUser.username,
                timestamp: firebase.database.ServerValue.TIMESTAMP
            });
            
            // Clear typing status after 3 seconds
            this.typingTimeouts[this.currentChat] = setTimeout(() => {
                database.ref(`typing/${this.currentChat}/${this.currentUser.uid}`).remove();
            }, 3000);
        } else {
            // Clear typing status immediately
            database.ref(`typing/${this.currentChat}/${this.currentUser.uid}`).remove();
        }
    }
    
    async handleStartChat() {
        const username = document.getElementById('chatUsername').value.trim();
        
        if (!username) {
            this.showError('Please enter a username');
            return;
        }
        
        if (username === this.currentUser.username) {
            this.showError('You cannot chat with yourself');
            return;
        }
        
        this.showLoading();
        
        // Find user
        const userResult = await FirebaseService.getUserByUsername(username);
        
        if (!userResult.success) {
            this.showError('User not found');
            this.hideLoading();
            return;
        }
        
        const otherUser = userResult.user;
        
        // Check if chat already exists
        const existingChat = await FirebaseService.getPrivateChat(this.currentUser.uid, otherUser.uid);
        
        if (existingChat.success) {
            // Open existing chat
            this.openChat(existingChat.chatId);
        } else {
            // Create new chat
            const createResult = await FirebaseService.createPrivateChat(this.currentUser.uid, otherUser.uid);
            
            if (createResult.success) {
                this.openChat(createResult.chatId);
            } else {
                this.showError('Failed to create chat: ' + createResult.error);
            }
        }
        
        this.hideLoading();
        this.hideStartChatModal();
    }
    
    async handleCreateGroup() {
        const groupName = document.getElementById('groupName').value.trim();
        const groupIcon = document.getElementById('groupIcon').value.trim();
        const membersInput = document.getElementById('groupMembers').value.trim();
        
        if (!groupName) {
            this.showError('Please enter a group name');
            return;
        }
        
        this.showLoading();
        
        let participantIds = [];
        
        if (membersInput) {
            const usernames = membersInput.split(',').map(u => u.trim()).filter(u => u);
            
            for (const username of usernames) {
                if (username === this.currentUser.username) continue;
                
                const userResult = await FirebaseService.getUserByUsername(username);
                if (userResult.success) {
                    participantIds.push(userResult.user.uid);
                }
            }
        }
        
        const createResult = await FirebaseService.createGroupChat(
            groupName,
            this.currentUser.uid,
            participantIds,
            groupIcon
        );
        
        if (createResult.success) {
            this.openChat(createResult.chatId);
        } else {
            this.showError('Failed to create group: ' + createResult.error);
        }
        
        this.hideLoading();
        this.hideCreateGroupModal();
    }
    
    async searchUsers(query) {
        if (!query) {
            document.getElementById('userSearchResults').innerHTML = '';
            return;
        }
        
        // Simple search implementation - in production, use Firebase queries or Algolia
        const allUsers = await usersRef.once('value');
        const users = allUsers.val() || {};
        
        const results = Object.entries(users)
            .filter(([uid, user]) => 
                user.username && 
                user.username.toLowerCase().includes(query.toLowerCase()) &&
                uid !== this.currentUser.uid
            )
            .slice(0, 5); // Limit to 5 results
        
        const resultsDiv = document.getElementById('userSearchResults');
        resultsDiv.innerHTML = '';
        
        if (results.length === 0) {
            resultsDiv.innerHTML = '<div class="no-results">No users found</div>';
            return;
        }
        
        results.forEach(([uid, user]) => {
            const resultDiv = document.createElement('div');
            resultDiv.className = 'user-result-item';
            resultDiv.innerHTML = `
                <img src="${user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`}" alt="${user.username}" class="user-result-avatar">
                <div class="user-result-info">
                    <div class="user-result-name">${user.username}</div>
                    <div class="user-result-status">${user.statusMessage || 'Available'}</div>
                </div>
            `;
            
            resultDiv.addEventListener('click', () => {
                document.getElementById('chatUsername').value = user.username;
                document.getElementById('userSearchResults').innerHTML = '';
            });
            
            resultsDiv.appendChild(resultDiv);
        });
    }
    
    // Image upload functionality
    handleAvatarUpload(file) {
        if (!file || !file.type.startsWith('image/')) {
            this.showError('Please select a valid image file');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = (e) => {
            const avatarUrl = e.target.result;
            
            // Update avatar in settings modal
            const settingsAvatarImg = document.getElementById('settingsAvatarImg');
            if (settingsAvatarImg) {
                settingsAvatarImg.src = avatarUrl;
            }
            
            // Update avatar in chat sidebar
            const userAvatarImg = document.getElementById('userAvatarImg');
            if (userAvatarImg) {
                userAvatarImg.src = avatarUrl;
            }
            
            // Save avatar URL to Firebase
            if (this.currentUser) {
                usersRef.child(this.currentUser.uid).update({
                    avatar: avatarUrl
                });
            }
            
            this.showNotification('Avatar Updated', 'Your avatar has been changed successfully!', 'fa-user');
        };
        reader.readAsDataURL(file);
    }
    
    handleBackgroundUpload(file) {
        if (!file || !file.type.startsWith('image/')) {
            this.showError('Please select a valid image file');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = (e) => {
            const bgUrl = e.target.result;
            
            // Update background preview
            const bgPreviewImg = document.getElementById('backgroundPreviewImg');
            if (bgPreviewImg) {
                bgPreviewImg.src = bgUrl;
                bgPreviewImg.style.display = 'block';
            }
            
            // Hide upload button
            const bgUploadBtn = document.getElementById('bgUploadBtn');
            if (bgUploadBtn) {
                bgUploadBtn.style.display = 'none';
            }
            
            // Apply background to chat container only, not entire body
            const chatContainer = document.querySelector('.chat-container');
            if (chatContainer) {
                chatContainer.style.backgroundImage = `url(${bgUrl})`;
                chatContainer.style.backgroundSize = 'cover';
                chatContainer.style.backgroundPosition = 'center';
                chatContainer.style.backgroundAttachment = 'fixed';
            }
            
            // Also apply to main chat area
            const mainChat = document.querySelector('.main-chat');
            if (mainChat) {
                mainChat.style.backgroundImage = `url(${bgUrl})`;
                mainChat.style.backgroundSize = 'cover';
                mainChat.style.backgroundPosition = 'center';
                mainChat.style.backgroundAttachment = 'fixed';
            }
            
            // Save background URL to Firebase
            if (this.currentUser) {
                usersRef.child(this.currentUser.uid).update({
                    background: bgUrl
                });
            }
            
            this.showNotification('Background Updated', 'Your background has been changed successfully!', 'fa-image');
        };
        reader.readAsDataURL(file);
    }
    
    // Voice functionality
    async loadAudioDevices() {
        try {
            const devices = await navigator.mediaDevices.enumerateDevices();
            
            const inputSelect = document.getElementById('voiceInputDevice');
            const outputSelect = document.getElementById('voiceOutputDevice');
            
            if (inputSelect) {
                inputSelect.innerHTML = '<option value="">Default</option>';
                devices.filter(device => device.kind === 'audioinput').forEach(device => {
                    const option = document.createElement('option');
                    option.value = device.deviceId;
                    option.text = device.label || `Microphone ${inputSelect.length}`;
                    inputSelect.appendChild(option);
                });
            }
            
            if (outputSelect) {
                outputSelect.innerHTML = '<option value="">Default</option>';
                devices.filter(device => device.kind === 'audiooutput').forEach(device => {
                    const option = document.createElement('option');
                    option.value = device.deviceId;
                    option.text = device.label || `Speaker ${outputSelect.length}`;
                    outputSelect.appendChild(option);
                });
            }
        } catch (error) {
            console.error('Error loading audio devices:', error);
        }
    }
    
    async testMicrophone() {
        const voiceIndicator = document.getElementById('voiceIndicator');
        const indicatorDot = voiceIndicator?.querySelector('.indicator-dot');
        const indicatorText = voiceIndicator?.querySelector('.indicator-text');
        
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            
            if (indicatorDot) {
                indicatorDot.style.backgroundColor = '#3ba55c';
            }
            if (indicatorText) {
                indicatorText.textContent = 'Recording...';
            }
            
            // Create audio context to analyze microphone input
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const analyser = audioContext.createAnalyser();
            const microphone = audioContext.createMediaStreamSource(stream);
            const dataArray = new Uint8Array(analyser.frequencyBinCount);
            
            microphone.connect(analyser);
            
            const checkAudioLevel = () => {
                analyser.getByteFrequencyData(dataArray);
                const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
                
                if (indicatorDot) {
                    const intensity = Math.min(average / 128, 1);
                    indicatorDot.style.opacity = 0.3 + (intensity * 0.7);
                }
                
                if (stream.active) {
                    requestAnimationFrame(checkAudioLevel);
                }
            };
            
            checkAudioLevel();
            
            // Stop recording after 5 seconds
            setTimeout(() => {
                stream.getTracks().forEach(track => track.stop());
                
                if (indicatorDot) {
                    indicatorDot.style.backgroundColor = '#faa61a';
                    indicatorDot.style.opacity = '1';
                }
                if (indicatorText) {
                    indicatorText.textContent = 'Test Complete';
                }
                
                this.showNotification('Microphone Test', 'Microphone test completed successfully!', 'fa-microphone');
            }, 5000);
            
        } catch (error) {
            console.error('Microphone test failed:', error);
            
            if (indicatorDot) {
                indicatorDot.style.backgroundColor = '#ed4245';
            }
            if (indicatorText) {
                indicatorText.textContent = 'Test Failed';
            }
            
            this.showError('Microphone test failed. Please check your permissions.');
        }
    }
    
    // Enhanced voice recording with better functionality
    async toggleVoiceRecording() {
        const voiceRecordBtn = document.getElementById('voiceRecordBtn');
        
        if (!this.recordingState) {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                this.mediaRecorder = new MediaRecorder(stream);
                this.audioChunks = [];
                
                this.mediaRecorder.ondataavailable = (event) => {
                    this.audioChunks.push(event.data);
                };
                
                this.mediaRecorder.onstop = () => {
                    const audioBlob = new Blob(this.audioChunks, { type: 'audio/wav' });
                    this.sendVoiceMessage(audioBlob);
                };
                
                this.mediaRecorder.start();
                this.recordingState = true;
                
                if (voiceRecordBtn) {
                    voiceRecordBtn.classList.add('recording');
                    voiceRecordBtn.innerHTML = '<i class="fas fa-stop"></i>';
                }
                
                this.showNotification('Recording', 'Voice recording started', 'fa-microphone');
                
            } catch (error) {
                console.error('Failed to access microphone:', error);
                this.showError('Failed to access microphone: ' + error.message);
            }
        } else {
            this.mediaRecorder.stop();
            this.recordingState = false;
            
            if (voiceRecordBtn) {
                voiceRecordBtn.classList.remove('recording');
                voiceRecordBtn.innerHTML = '<i class="fas fa-microphone"></i>';
            }
            
            this.showNotification('Recording Stopped', 'Voice recording saved', 'fa-stop');
        }
    }
    
    // Avatar change functionality (legacy)
    changeAvatar() {
        // Generate random avatar seed
        const randomSeed = Math.random().toString(36).substring(7);
        const newAvatarUrl = `https://api.dicebear.com/7.x/avataaars/svg?seed=${randomSeed}`;
        
        // Update avatar in settings modal
        const settingsAvatarImg = document.getElementById('settingsAvatarImg');
        if (settingsAvatarImg) {
            settingsAvatarImg.src = newAvatarUrl;
        }
        
        // Update avatar in chat sidebar
        const userAvatarImg = document.getElementById('userAvatarImg');
        if (userAvatarImg) {
            userAvatarImg.src = newAvatarUrl;
        }
        
        // Save avatar URL to Firebase
        if (this.currentUser) {
            usersRef.child(this.currentUser.uid).update({
                avatar: newAvatarUrl
            });
        }
        
        this.showNotification('Avatar Updated', 'Your avatar has been changed successfully!', 'fa-user');
    }
    
    // Emoji functionality
    loadEmojis() {
        const emojiGrid = document.getElementById('emojiGrid');
        const emojis = [
            '😀', '😃', '😄', '😁', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘',
            '😗', '😙', '😚', '😋', '😛', '😜', '🤪', '😝', '🤗', '🤭', '🤫', '🤔', '🤐', '🤨', '😐',
            '😑', '😶', '😏', '😒', '🙄', '😬', '🤥', '😔', '😪', '🤤', '😴', '😷', '🤒', '🤕', '🤢', '🤮',
            '👍', '👎', '👌', '✌️', '🤞', '🤟', '🤘', '🤙', '👈', '👉', '👆', '🖕', '👇', '☝️', '✋', '🤚',
            '❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '❣️', '💕', '💞', '💓', '💗', '💖',
            '🎉', '🎊', '🎈', '🎁', '🎀', '🎗️', '🎟️', '🎫', '🎖️', '🏆', '🥇', '🥈', '🥉', '⚽', '🏀', '🏈', '⚾',
            '🎉', '🎊', '🎈', '🎁', '🎀', '🎗️', '🎟️', '🎫', '🎖️', '🏆', '🥇', '🥈', '🥉', '⚽', '🏀', '🏈', '⚾'
        ];
        
        emojiGrid.innerHTML = '';
        emojis.forEach(emoji => {
            const emojiBtn = document.createElement('button');
            emojiBtn.className = 'emoji-btn';
            emojiBtn.textContent = emoji;
            emojiBtn.addEventListener('click', () => {
                this.insertEmoji(emoji);
            });
            emojiGrid.appendChild(emojiBtn);
        });
    }
    
    insertEmoji(emoji) {
        const input = document.getElementById('messageInput');
        const start = input.selectionStart;
        const end = input.selectionEnd;
        const text = input.value;
        
        input.value = text.substring(0, start) + emoji + text.substring(end);
        input.selectionStart = input.selectionEnd = start + emoji.length;
        input.focus();
        
        this.hideEmojiPicker();
    }
    
    showCreateServerModal() {
        document.getElementById('createServerModal').classList.remove('hidden');
        document.getElementById('serverName').focus();
    }
    
    hideCreateServerModal() {
        document.getElementById('createServerModal').classList.add('hidden');
        document.getElementById('createServerForm').reset();
    }
    
    async handleCreateServer() {
        const serverName = document.getElementById('serverName').value.trim();
        const serverIcon = document.getElementById('serverIcon').value.trim();
        const serverDescription = document.getElementById('serverDescription').value.trim();
        
        if (!serverName) {
            this.showError('Please enter a server name');
            return;
        }
        
        this.showLoading();
        
        const serverId = serversRef.push().key;
        const serverData = {
            name: serverName,
            icon: serverIcon || `https://api.dicebear.com/7.x/avataaars/svg?seed=${serverName}`,
            description: serverDescription,
            creator: this.currentUser.uid,
            createdAt: firebase.database.ServerValue.TIMESTAMP,
            members: [this.currentUser.uid]
        };
        
        await serversRef.child(serverId).set(serverData);
        
        // Add server to sidebar
        this.addServerToSidebar(serverId, serverData);
        
        this.hideLoading();
        this.hideCreateServerModal();
        this.showNotification('Server Created', `${serverName} server created successfully!`, 'fa-server');
    }
    
    addServerToSidebar(serverId, serverData) {
        const serverList = document.getElementById('serverList');
        const serverBtn = document.createElement('button');
        serverBtn.className = 'server-btn';
        serverBtn.title = serverData.name;
        serverBtn.innerHTML = `
            <img src="${serverData.icon}" alt="${serverData.name}" class="server-icon">
            <span class="server-tooltip">${serverData.name}</span>
        `;
        
        serverBtn.addEventListener('click', () => {
            this.switchToServer(serverId, serverData);
        });
        
        serverList.appendChild(serverBtn);
    }
    
    switchToServer(serverId, serverData) {
        this.currentServer = serverId;
        
        // Update active state
        document.querySelectorAll('.server-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        event.target.closest('.server-btn').classList.add('active');
        
        // Update server name in header
        document.getElementById('serverName').textContent = serverData.name;
        
        // Load server channels
        this.loadServerChannels(serverId);
    }
    
    switchToDirectMessages() {
        this.currentServer = null;
        document.querySelectorAll('.server-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.getElementById('homeServer').classList.add('active');
        document.getElementById('serverName').textContent = 'Direct Messages';
        
        // Load direct messages
        this.loadUserChats();
    }
    
    async loadServerChannels(serverId) {
        const serverSnapshot = await serversRef.child(serverId).once('value');
        const serverData = serverSnapshot.val();
        
        // Clear existing channels
        const channelList = document.getElementById('dmList');
        channelList.innerHTML = '<h3>Text Channels</h3><div id="channelListContainer"></div>';
        
        // Load server channels (simplified for now)
        if (serverData.channels) {
            Object.entries(serverData.channels).forEach(([channelId, channel]) => {
                this.addChannelToList(channelId, channel);
            });
        }
    }
    
    addChannelToList(channelId, channel) {
        const channelListContainer = document.getElementById('channelListContainer');
        const channelDiv = document.createElement('div');
        channelDiv.className = 'channel-item';
        channelDiv.innerHTML = `
            <i class="fas fa-hashtag"></i>
            <span class="channel-name">${channel.name}</span>
        `;
        
        channelDiv.addEventListener('click', () => {
            this.openServerChannel(channelId, channel);
        });
        
        channelListContainer.appendChild(channelDiv);
    }
    
    openServerChannel(channelId, channel) {
        // Implementation for server channels
        this.showNotification('Channel Selected', `Opened #${channel.name}`, 'fa-hashtag');
    }
    
    // Message reactions and replies
    showReactionPicker(messageId) {
        this.currentReactionMessage = messageId;
        document.getElementById('reactionPickerModal').classList.remove('hidden');
    }
    
    hideReactionPicker() {
        document.getElementById('reactionPickerModal').classList.add('hidden');
        this.currentReactionMessage = null;
    }
    
    async addReaction(emoji) {
        if (!this.currentReactionMessage || !this.currentChat) return;
        
        const reactionData = {
            emoji: emoji,
            userId: this.currentUser.uid,
            timestamp: firebase.database.ServerValue.TIMESTAMP
        };
        
        await messagesRef.child(`${this.currentChat}/${this.currentReactionMessage}/reactions`).push(reactionData);
        
        this.updateMessageReactions(this.currentReactionMessage);
        this.hideReactionPicker();
    }
    
    async updateMessageReactions(messageId) {
        const reactionsSnapshot = await messagesRef.child(`${this.currentChat}/${messageId}/reactions`).once('value');
        const reactions = reactionsSnapshot.val() || {};
        
        const reactionsContainer = document.getElementById(`reactions-${messageId}`);
        if (reactionsContainer) {
            const reactionCounts = {};
            Object.values(reactions).forEach(reaction => {
                reactionCounts[reaction.emoji] = (reactionCounts[reaction.emoji] || 0) + 1;
            });
            
            reactionsContainer.innerHTML = Object.entries(reactionCounts)
                .map(([emoji, count]) => `<span class="reaction-item">${emoji} ${count}</span>`)
                .join(' ');
        }
    }
    
    replyToMessage(messageId, sender, messageText) {
        this.replyingTo = messageId;
        const replyContainer = document.getElementById('replyContainer');
        const replyInput = document.getElementById('replyInput');
        
        // Set reply context
        document.getElementById('replyToUser').textContent = `@${sender}`;
        replyInput.value = '';
        replyInput.placeholder = `Replying to message: "${messageText.substring(0, 50)}${messageText.length > 50 ? '...' : ''}"`;
        
        replyContainer.classList.remove('hidden');
        replyInput.focus();
    }
    
    cancelReply() {
        this.replyingTo = null;
        document.getElementById('replyContainer').classList.add('hidden');
        document.getElementById('replyInput').value = '';
    }
    
    async handleSendReply() {
        const replyText = document.getElementById('replyInput').value.trim();
        
        if (!replyText || !this.currentChat || !this.replyingTo) return;
        
        const replyMessage = `> **Reply to message:** ${this.getReplyContext(this.replyingTo)}\n\n${replyText}`;
        
        const result = await FirebaseService.sendMessage(
            this.currentChat,
            this.currentUser.uid,
            replyMessage
        );
        
        if (result.success) {
            this.cancelReply();
            // this.playNotificationSound(); // Disabled to prevent browser alerts
        } else {
            this.showError('Failed to send reply: ' + result.error);
        }
    }
    
    async getReplyContext(messageId) {
        const messageSnapshot = await messagesRef.child(`${this.currentChat}/${messageId}`).once('value');
        const message = messageSnapshot.val();
        return message ? message.text : 'Original message not found';
    }
    
    // Enhanced voice recording
    toggleVoiceRecording() {
        const btn = document.getElementById('voiceRecordBtn');
        const isRecording = btn.classList.contains('recording');
        
        if (isRecording) {
            this.stopVoiceRecording();
        } else {
            this.startVoiceRecording();
        }
    }
    
    async startVoiceRecording() {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            this.showError('Voice recording is not supported in this browser');
            return;
        }
        
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            this.mediaRecorder = new MediaRecorder(stream);
            this.audioChunks = [];
            
            this.mediaRecorder.ondataavailable = (event) => {
                this.audioChunks.push(event.data);
            };
            
            this.mediaRecorder.onstop = () => {
                const audioBlob = new Blob(this.audioChunks, { type: 'audio/wav' });
                this.audioChunks = [];
                this.uploadVoiceMessage(audioBlob);
            };
            
            this.mediaRecorder.start();
            this.recordingState = true;
            
            const btn = document.getElementById('voiceRecordBtn');
            btn.classList.add('recording');
            btn.innerHTML = '<i class="fas fa-stop"></i>';
            
            this.showNotification('Recording', 'Voice recording started', 'fa-microphone');
        } catch (error) {
            this.showError('Failed to access microphone: ' + error.message);
        }
    }
    
    stopVoiceRecording() {
        if (this.mediaRecorder && this.recordingState) {
            this.mediaRecorder.stop();
            this.recordingState = false;
            
            const btn = document.getElementById('voiceRecordBtn');
            btn.classList.remove('recording');
            btn.innerHTML = '<i class="fas fa-microphone"></i>';
            
            this.showNotification('Recording Stopped', 'Voice recording saved', 'fa-stop');
        }
    }
    
    async uploadVoiceMessage(audioBlob) {
        // Convert blob to base64 for storage
        const reader = new FileReader();
        reader.onloadend = async () => {
            const base64Audio = reader.result;
            
            const voiceMessage = {
                type: 'voice',
                audio: base64Audio,
                duration: audioBlob.size,
                timestamp: firebase.database.ServerValue.TIMESTAMP
            };
            
            await FirebaseService.sendMessage(
                this.currentChat,
                this.currentUser.uid,
                JSON.stringify(voiceMessage)
            );
        };
        reader.readAsDataURL(audioBlob);
    }
    
    // Notification system
    showNotification(title, text, icon = 'fa-bell') {
        // Only show in-app notifications, not browser notifications
        const toast = document.getElementById('notificationToast');
        if (toast) {
            document.getElementById('toastTitle').textContent = title;
            document.getElementById('toastText').textContent = text;
            document.querySelector('.toast-icon i').className = `fas ${icon}`;
            
            toast.classList.remove('hidden');
            
            // Auto-hide after 5 seconds
            setTimeout(() => {
                toast.classList.add('hidden');
            }, 5000);
        }
        
        // Disable sound notifications to prevent browser alerts
        // if (this.settings.soundNotifications) {
        //     this.playNotificationSound();
        // }
    }
    
    playNotificationSound() {
        // Create a simple notification sound
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.1);
    }
    
    showError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--danger);
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 3000;
            max-width: 300px;
            font-family: var(--font-family);
        `;
        errorDiv.textContent = message;
        
        document.body.appendChild(errorDiv);
        
        setTimeout(() => {
            if (errorDiv.parentNode) {
                errorDiv.parentNode.removeChild(errorDiv);
            }
        }, 5000);
    }
    
    cleanupListeners() {
        this.listeners.forEach(listener => {
            FirebaseService.stopListening(listener);
        });
        
        Object.values(this.onlineStatusListeners).forEach(listener => {
            FirebaseService.stopListening(listener);
        });
        
        if (this.messageListener) {
            FirebaseService.stopListening(this.messageListener);
        }
        
        // Clear typing indicators
        Object.keys(this.typingTimeouts).forEach(chatId => {
            clearTimeout(this.typingTimeouts[chatId]);
            database.ref(`typing/${chatId}/${this.currentUser.uid}`).remove();
        });
        
        this.listeners = [];
        this.onlineStatusListeners = {};
        this.messageListener = null;
        this.typingTimeouts = {};
        
        if (this.currentUser) {
            FirebaseService.setOnlineStatus(this.currentUser.uid, false);
        }
    }
    
    // Utility Methods
    formatTime(timestamp) {
        if (!timestamp) return '';
        
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);
        
        if (diffMins < 1) return 'just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        
        return date.toLocaleDateString();
    }
    
    showError(message) {
        // Create a simple error notification
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #f44336;
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 3000;
            max-width: 300px;
        `;
        errorDiv.textContent = message;
        
        document.body.appendChild(errorDiv);
        
        setTimeout(() => {
            if (errorDiv.parentNode) {
                errorDiv.parentNode.removeChild(errorDiv);
            }
        }, 5000);
    }
    
    cleanupListeners() {
        // Clean up all Firebase listeners
        this.listeners.forEach(listener => {
            FirebaseService.stopListening(listener);
        });
        
        Object.values(this.onlineStatusListeners).forEach(listener => {
            FirebaseService.stopListening(listener);
        });
        
        if (this.messageListener) {
            FirebaseService.stopListening(this.messageListener);
        }
        
        // Clear typing indicators
        Object.keys(this.typingTimeouts).forEach(chatId => {
            clearTimeout(this.typingTimeouts[chatId]);
            database.ref(`typing/${chatId}/${this.currentUser.uid}`).remove();
        });
        
        this.listeners = [];
        this.onlineStatusListeners = {};
        this.messageListener = null;
        this.typingTimeouts = {};
        
        // Set offline status
        if (this.currentUser) {
            FirebaseService.setOnlineStatus(this.currentUser.uid, false);
        }
    }
}

// Handle page visibility change for online status
document.addEventListener('visibilitychange', () => {
    if (typeof app !== 'undefined' && app.currentUser) {
        if (document.hidden) {
            FirebaseService.setOnlineStatus(app.currentUser.uid, false);
        } else {
            FirebaseService.setOnlineStatus(app.currentUser.uid, true);
        }
    }
});

// Handle page unload
window.addEventListener('beforeunload', () => {
    if (typeof app !== 'undefined' && app.currentUser) {
        FirebaseService.setOnlineStatus(app.currentUser.uid, false);
    }
});

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing app...');
    
    try {
        window.app = new ChitChatApp();
        console.log('App initialized successfully');
        
        // Debug: Check if forms are properly hidden
        setTimeout(() => {
            const loginForm = document.getElementById('loginForm');
            const registerForm = document.getElementById('registerForm');
            console.log('Login form classes:', loginForm?.className);
            console.log('Register form classes:', registerForm?.className);
            console.log('Login form visible:', loginForm && !loginForm.classList.contains('hidden'));
            console.log('Register form visible:', registerForm && !registerForm.classList.contains('hidden'));
            
            // Check Firebase initialization
            if (typeof firebase !== 'undefined') {
                console.log('Firebase initialized');
            } else {
                console.error('Firebase not loaded');
            }
        }, 1000);
    } catch (error) {
        console.error('Error initializing app:', error);
    }
});
