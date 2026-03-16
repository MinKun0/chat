// ==================== STATE MANAGEMENT ====================
let currentUser = null;
let currentChat = null;
let chats = [];
let messages = {};
let activeTab = 'chats';

// Friend Management
let friends = [];
let friendRequests = [];
let pendingRequests = [];

// Settings state
let settings = {
    notifications: true,
    sound: true,
    theme: 'light',
    language: 'vi'
};

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', function() {
    console.log('Chat app initialized');
    
    // Lấy thông tin user từ localStorage
    loadCurrentUser();
    
    // Kiểm tra đăng nhập
    if (!currentUser) {
        window.location.href = 'login.html';
        return;
    }
    
    // Load settings từ localStorage
    loadSettings();
    
    // Load dữ liệu từ localStorage
    loadFriends();
    loadFriendRequests();
    loadChats();
    loadMessages();
    
    // Render giao diện
    renderChatList();
    renderMainArea();
    updateUserInterface();
    updateFriendRequestBadge();
    
    // Bắt đầu kiểm tra tin nhắn mới (mỗi 3 giây)
    startMessageChecker();
});

// Hàm lấy user từ localStorage
function loadCurrentUser() {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        try {
            currentUser = JSON.parse(savedUser);
            console.log('Current user loaded:', currentUser);
        } catch (e) {
            console.error('Error parsing user data:', e);
            currentUser = null;
        }
    } else {
        console.log('No user found');
        currentUser = null;
    }
}

// Load settings từ localStorage
function loadSettings() {
    const savedSettings = localStorage.getItem('chatSettings');
    if (savedSettings) {
        try {
            settings = JSON.parse(savedSettings);
            applyTheme();
        } catch (e) {
            console.error('Error parsing settings:', e);
        }
    }
}

// Save settings to localStorage
function saveSettings() {
    localStorage.setItem('chatSettings', JSON.stringify(settings));
}

// Cập nhật giao diện với thông tin user
function updateUserInterface() {
    if (!currentUser) return;
    
    // Cập nhật avatar trong toolbar
    const toolbarAvatar = document.getElementById('toolbarAvatar');
    if (toolbarAvatar) {
        toolbarAvatar.textContent = (currentUser.fullname || currentUser.username || 'U').charAt(0).toUpperCase();
    }
}

// ==================== USER MANAGEMENT ====================
// Lấy tất cả users từ localStorage (đã đăng ký)
function getAllUsers() {
    const users = localStorage.getItem('allUsers');
    return users ? JSON.parse(users) : [];
}

// Load friends từ localStorage
function loadFriends() {
    const savedFriends = localStorage.getItem('friends_' + currentUser?.id);
    if (savedFriends) {
        try {
            friends = JSON.parse(savedFriends);
        } catch (e) {
            console.error('Error loading friends:', e);
            friends = [];
        }
    } else {
        friends = [];
        saveFriends();
    }
}

// Load friend requests
function loadFriendRequests() {
    const savedRequests = localStorage.getItem('friendRequests_' + currentUser?.id);
    if (savedRequests) {
        try {
            friendRequests = JSON.parse(savedRequests);
            
            // Cập nhật pendingRequests từ friendRequests
            // Chỉ giữ lại các request mà không phải là request đã nhận
            pendingRequests = pendingRequests.filter(p => 
                !friendRequests.some(f => f.id === p.id)
            );
            
        } catch (e) {
            console.error('Error loading friend requests:', e);
            friendRequests = [];
        }
    } else {
        friendRequests = [];
        saveFriendRequests();
    }
}

// Load chats từ localStorage
function loadChats() {
    const savedChats = localStorage.getItem('chats_' + currentUser?.id);
    if (savedChats) {
        try {
            chats = JSON.parse(savedChats);
        } catch (e) {
            console.error('Error loading chats:', e);
            chats = [];
        }
    } else {
        chats = [];
        saveChats();
    }
}

// Load messages từ localStorage
function loadMessages() {
    const savedMessages = localStorage.getItem('messages_' + currentUser?.id);
    if (savedMessages) {
        try {
            messages = JSON.parse(savedMessages);
        } catch (e) {
            console.error('Error loading messages:', e);
            messages = {};
        }
    } else {
        messages = {};
        saveMessages();
    }
}

// Lưu danh sách bạn bè
function saveFriends() {
    localStorage.setItem('friends_' + currentUser?.id, JSON.stringify(friends));
}

// Lưu lời mời kết bạn
function saveFriendRequests() {
    localStorage.setItem('friendRequests_' + currentUser?.id, JSON.stringify(friendRequests));
}

// Lưu danh sách chat
function saveChats() {
    localStorage.setItem('chats_' + currentUser?.id, JSON.stringify(chats));
}

// Lưu tin nhắn
function saveMessages() {
    localStorage.setItem('messages_' + currentUser?.id, JSON.stringify(messages));
}

// Cập nhật badge thông báo lời mời kết bạn
function updateFriendRequestBadge() {
    const toolbarItem = document.querySelector('.toolbar-item[title="Danh bạ"]');
    if (toolbarItem) {
        const pendingCount = friendRequests.filter(req => req.status === 'pending').length;
        const existingBadge = toolbarItem.querySelector('.friend-request-count');
        
        if (pendingCount > 0) {
            if (!existingBadge) {
                const badge = document.createElement('span');
                badge.className = 'friend-request-count';
                badge.textContent = pendingCount;
                toolbarItem.style.position = 'relative';
                toolbarItem.appendChild(badge);
            } else {
                existingBadge.textContent = pendingCount;
            }
        } else {
            if (existingBadge) existingBadge.remove();
        }
    }
}

// ==================== PROFILE ACTIONS ====================
function openProfile() {
    if (!currentUser) {
        showNotification('Vui lòng đăng nhập lại!', 'error');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1500);
        return;
    }
    
    console.log('Opening profile for user:', currentUser);
    
    // Cập nhật thông tin profile
    document.getElementById('profileFullName').textContent = currentUser.fullname || 'Chưa cập nhật';
    document.getElementById('profileUsername').textContent = currentUser.username || 'Chưa cập nhật';
    document.getElementById('profileEmail').textContent = currentUser.email || 'Chưa cập nhật';
    document.getElementById('profileStatus').textContent = 'Đang hoạt động';
    
    // Cập nhật avatar
    const profileAvatar = document.getElementById('profileAvatar');
    if (profileAvatar) {
        profileAvatar.textContent = (currentUser.fullname || currentUser.username || 'U').charAt(0).toUpperCase();
    }
    
    // Hiển thị modal
    document.getElementById('profileModal').classList.add('active');
}

function closeProfileModal() {
    document.getElementById('profileModal').classList.remove('active');
}

// ==================== SETTINGS ACTIONS ====================
function openSettings() {
    if (!currentUser) {
        showNotification('Vui lòng đăng nhập lại!', 'error');
        return;
    }
    
    // Cập nhật trạng thái settings trong UI
    updateSettingsUI();
    
    // Hiển thị modal
    document.getElementById('settingsModal').classList.add('active');
}

function closeSettingsModal() {
    document.getElementById('settingsModal').classList.remove('active');
}

function updateSettingsUI() {
    const notificationToggle = document.getElementById('notificationToggle');
    const soundToggle = document.getElementById('soundToggle');
    const themeValue = document.getElementById('themeValue');
    
    if (notificationToggle) {
        notificationToggle.textContent = settings.notifications ? 'Bật' : 'Tắt';
        notificationToggle.style.color = settings.notifications ? '#27ae60' : '#e74c3c';
    }
    
    if (soundToggle) {
        soundToggle.textContent = settings.sound ? 'Bật' : 'Tắt';
        soundToggle.style.color = settings.sound ? '#27ae60' : '#e74c3c';
    }
    
    if (themeValue) {
        themeValue.textContent = settings.theme === 'light' ? 'Sáng' : 'Tối';
    }
}

function toggleNotification() {
    settings.notifications = !settings.notifications;
    saveSettings();
    updateSettingsUI();
    showNotification(settings.notifications ? 'Đã bật thông báo' : 'Đã tắt thông báo', 'info');
}

function toggleSound() {
    settings.sound = !settings.sound;
    saveSettings();
    updateSettingsUI();
    showNotification(settings.sound ? 'Đã bật âm thanh' : 'Đã tắt âm thanh', 'info');
}

function changeTheme() {
    settings.theme = settings.theme === 'light' ? 'dark' : 'light';
    saveSettings();
    updateSettingsUI();
    applyTheme();
    showNotification('Đã chuyển sang giao diện ' + (settings.theme === 'light' ? 'sáng' : 'tối'), 'success');
}

function applyTheme() {
    const body = document.body;
    if (settings.theme === 'dark') {
        body.classList.add('dark-theme');
    } else {
        body.classList.remove('dark-theme');
    }
}

function clearHistory() {
    if (confirm('Bạn có chắc chắn muốn xóa tất cả lịch sử chat?')) {
        chats = [];
        messages = {};
        saveChats();
        saveMessages();
        renderChatList();
        renderMainArea();
        showNotification('Đã xóa lịch sử chat', 'success');
    }
}

// ==================== LOGOUT ====================
function logout() {
    if (confirm('Bạn có chắc chắn muốn đăng xuất?')) {
        localStorage.removeItem('currentUser');
        
        showNotification('Đã đăng xuất thành công!', 'success');
        
        closeProfileModal();
        closeSettingsModal();
        
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1000);
    }
}

// ==================== RENDER FUNCTIONS ====================
function renderChatList() {
    const chatList = document.getElementById('chatList');
    
    if (!chatList) return;
    
    if (chats.length === 0) {
        chatList.innerHTML = `
            <div class="empty-chat-list">
                <i class="fas fa-comment-slash"></i>
                <h4>Chưa có cuộc trò chuyện</h4>
                <p>Kết bạn và bắt đầu trò chuyện ngay!</p>
                <button class="empty-state-btn" onclick="openAddFriendModal()">
                    <i class="fas fa-user-plus"></i> Thêm bạn bè
                </button>
            </div>
        `;
        return;
    }
    
    chatList.innerHTML = chats.map(chat => `
        <div class="chat-item ${currentChat?.id === chat.id ? 'active' : ''}" 
             onclick="selectChat('${chat.id}')">
            <div class="chat-item-avatar">${chat.avatar}</div>
            <div class="chat-item-info">
                <div class="chat-item-name">
                    ${chat.name}
                    ${chat.unread ? `<span class="unread-badge">${chat.unread}</span>` : ''}
                </div>
                <div class="chat-item-lastmsg">${chat.lastMsg || 'Bắt đầu cuộc trò chuyện'}</div>
            </div>
            <div class="chat-item-time">${chat.time}</div>
        </div>
    `).join('');
}

function renderMainArea() {
    const chatMain = document.getElementById('chatMain');
    
    if (!chatMain) return;
    
    if (!currentChat) {
        chatMain.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-comments"></i>
                <h3>Chưa có cuộc trò chuyện nào được chọn</h3>
                <p>Hãy chọn một cuộc trò chuyện từ danh sách bên trái để bắt đầu nhắn tin</p>
                <button class="empty-state-btn" onclick="openAddFriendModal()">
                    <i class="fas fa-user-plus"></i> Thêm bạn bè
                </button>
            </div>
        `;
        return;
    }
    
    const chatMessages = messages[currentChat.id] || [];
    
    chatMain.innerHTML = `
        <div class="chat-header">
            <div class="chat-header-info">
                <div class="chat-header-avatar">${currentChat.avatar}</div>
                <div class="chat-header-text">
                    <h3>${currentChat.name}</h3>
                    <p><i class="fas fa-circle" style="font-size: 8px; color: #4caf50; margin-right: 5px;"></i>Đang hoạt động</p>
                </div>
            </div>
            <div class="chat-header-actions">
                <i class="fas fa-phone-alt" onclick="makeCall()" title="Gọi thoại"></i>
                <i class="fas fa-video" onclick="makeVideoCall()" title="Gọi video"></i>
                <i class="fas fa-ellipsis-v" onclick="showChatOptions()" title="Tùy chọn"></i>
            </div>
        </div>

        <div class="messages-area" id="messagesArea">
            ${renderMessages(chatMessages)}
        </div>
        
        <div class="chat-input-area">
            <i class="fas fa-paperclip" onclick="attachFile()" title="Đính kèm file"></i>
            <i class="fas fa-smile" onclick="openEmojiPicker()" title="Chọn biểu tượng"></i>
            <input type="text" id="messageInput" placeholder="Nhập tin nhắn..." 
                   onkeypress="handleKeyPress(event)">
            <button class="send-btn" onclick="sendMessage()">
                <i class="fas fa-paper-plane"></i>
            </button>
        </div>
    `;
    
    setTimeout(() => {
        const messagesArea = document.getElementById('messagesArea');
        if (messagesArea) messagesArea.scrollTop = messagesArea.scrollHeight;
    }, 100);
}

function renderMessages(chatMessages) {
    if (!chatMessages || chatMessages.length === 0) {
        return `
            <div style="text-align: center; color: #999; padding: 50px;">
                <i class="fas fa-comment-dots" style="font-size: 40px; margin-bottom: 10px;"></i>
                <p>Chưa có tin nhắn nào. Hãy bắt đầu cuộc trò chuyện!</p>
            </div>
        `;
    }
    
    return chatMessages.map(msg => `
        <div class="message ${msg.sender === 'me' ? 'sent' : 'received'}">
            <div class="message-content">
                ${msg.content}
                <div class="message-time">${msg.time}</div>
            </div>
        </div>
    `).join('');
}

// ==================== CHAT ACTIONS ====================
function selectChat(chatId) {
    currentChat = chats.find(c => c.id === chatId);
    
    if (currentChat) {
        currentChat.unread = 0;
        saveChats();
    }
    
    renderChatList();
    renderMainArea();
}

// Hàm gửi tin nhắn và đồng bộ cho người nhận
function sendMessage() {
    const input = document.getElementById('messageInput');
    const message = input.value.trim();
    
    if (!message || !currentChat || !currentUser) return;
    
    const newMessage = {
        id: 'msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
        sender: 'me',
        senderId: currentUser.id,
        senderName: currentUser.fullname || currentUser.name,
        content: message,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        timestamp: new Date().toISOString()
    };
    
    // Lưu tin nhắn cho người gửi
    if (!messages[currentChat.id]) {
        messages[currentChat.id] = [];
    }
    messages[currentChat.id].push(newMessage);
    
    // Cập nhật last message cho chat hiện tại
    currentChat.lastMsg = message;
    currentChat.time = 'Vừa xong';
    
    // Lưu tin nhắn cho người nhận (nếu là chat với bạn bè)
    if (currentChat.friendId) {
        saveMessageForRecipient(currentChat.friendId, currentUser.id, currentChat.id, newMessage);
    }
    
    input.value = '';
    
    // Lưu dữ liệu
    saveChats();
    saveMessages();
    
    renderMainArea();

    setTimeout(() => {
        document.getElementById('messageInput').focus();
    }, 100);
    
    if (settings.sound) {
        playSendSound();
    }
}

// Hàm lưu tin nhắn cho người nhận
function saveMessageForRecipient(recipientId, senderId, chatId, message) {
    // Lấy dữ liệu của người nhận
    let recipientChats = JSON.parse(localStorage.getItem('chats_' + recipientId)) || [];
    let recipientMessages = JSON.parse(localStorage.getItem('messages_' + recipientId)) || {};
    
    // Tìm chat giữa hai người
    let existingChat = recipientChats.find(chat => chat.friendId === senderId);
    
    if (!existingChat) {
        // Tạo chat mới cho người nhận với cùng chatId
        const newChat = {
            id: chatId, // Dùng chung chatId
            name: currentUser.fullname || currentUser.name,
            avatar: currentUser.avatar || (currentUser.fullname || 'U').charAt(0).toUpperCase(),
            lastMsg: message.content,
            time: 'Vừa xong',
            unread: 1,
            friendId: senderId,
            createdBy: recipientId,
            createdAt: new Date().toISOString()
        };
        recipientChats.push(newChat);
    } else {
        existingChat.lastMsg = message.content;
        existingChat.time = 'Vừa xong';
        existingChat.unread = (existingChat.unread || 0) + 1;
    }
    
    // Lưu tin nhắn cho người nhận
    if (!recipientMessages[chatId]) {
        recipientMessages[chatId] = [];
    }
    
    // Tạo bản sao tin nhắn từ phía người nhận
    const recipientMessage = {
        ...message,
        sender: 'other', // Đánh dấu là tin nhắn từ người khác
        senderId: senderId,
        senderName: currentUser.fullname || currentUser.name
    };
    
    recipientMessages[chatId].push(recipientMessage);
    
    // Lưu lại vào localStorage của người nhận
    localStorage.setItem('chats_' + recipientId, JSON.stringify(recipientChats));
    localStorage.setItem('messages_' + recipientId, JSON.stringify(recipientMessages));
    
    console.log('Đã gửi tin nhắn cho người nhận:', recipientId);
}

// Hàm kiểm tra tin nhắn mới
function checkForNewMessages() {
    if (!currentUser) return;
    
    // Lấy dữ liệu mới nhất từ localStorage
    const latestChats = JSON.parse(localStorage.getItem('chats_' + currentUser.id)) || [];
    const latestMessages = JSON.parse(localStorage.getItem('messages_' + currentUser.id)) || {};
    
    let hasUpdates = false;
    
    // Kiểm tra xem có chat mới không
    if (JSON.stringify(latestChats) !== JSON.stringify(chats)) {
        chats = latestChats;
        hasUpdates = true;
    }
    
    // Kiểm tra xem có tin nhắn mới không
    if (JSON.stringify(latestMessages) !== JSON.stringify(messages)) {
        messages = latestMessages;
        hasUpdates = true;
    }
    
    if (hasUpdates) {
        console.log('Có cập nhật mới từ người khác');
        renderChatList();
        
        // Nếu đang ở trong chat hiện tại, render lại messages
        if (currentChat) {
            const updatedCurrentChat = chats.find(c => c.id === currentChat.id);
            if (updatedCurrentChat) {
                currentChat = updatedCurrentChat;
                renderMainArea();
            }
        }
    }
}

// Bắt đầu kiểm tra tin nhắn định kỳ
function startMessageChecker() {
    setInterval(checkForNewMessages, 3000); // Kiểm tra mỗi 3 giây
}

function playSendSound() {
    console.log('🔊 Play send sound');
}

function playReceiveSound() {
    console.log('🔊 Play receive sound');
}

function handleKeyPress(event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
}

// ==================== TAB ACTIONS ====================
function switchTab(tab) {
    activeTab = tab;
    
    document.querySelectorAll('.toolbar-item').forEach(item => {
        item.classList.remove('active');
    });
    event.currentTarget.classList.add('active');
    
    const titles = {
        'chats': 'Chats',
        'contacts': 'Danh bạ',
        'calls': 'Cuộc gọi',
        'notifications': 'Thông báo'
    };
    document.getElementById('sidebar-title').textContent = titles[tab];
    
    if (tab !== 'chats') {
        currentChat = null;
        renderMainArea();
    }
    
    loadTabData(tab);
}

function loadTabData(tab) {
    const chatList = document.getElementById('chatList');
    
    switch(tab) {
        case 'chats':
            renderChatList();
            break;
        case 'contacts':
            const pendingCount = friendRequests.filter(r => r.status === 'pending').length;
            chatList.innerHTML = `
                <div class="empty-chat-list">
                    <i class="fas fa-address-book"></i>
                    <h4>Quản lý danh bạ</h4>
                    <p>Xem và quản lý bạn bè của bạn</p>
                    <div style="display: flex; gap: 10px; justify-content: center; flex-wrap: wrap;">
                        <button class="empty-state-btn" onclick="openContactsModal()">
                            <i class="fas fa-users"></i> Xem danh bạ (${friends.length})
                        </button>
                        <button class="empty-state-btn" onclick="openFriendRequestsModal()" style="background: #f39c12;">
                            <i class="fas fa-user-friends"></i> Lời mời kết bạn
                            ${pendingCount > 0 ? 
                                `<span style="background: #f44336; color: white; padding: 2px 8px; border-radius: 10px; margin-left: 5px;">
                                    ${pendingCount}
                                </span>` : ''}
                        </button>
                    </div>
                    <div style="margin-top: 10px;">
                        <button class="empty-state-btn" onclick="openAddFriendModal()" style="background: #4caf50;">
                            <i class="fas fa-user-plus"></i> Thêm bạn bè
                        </button>
                    </div>
                </div>
            `;
            break;
        case 'calls':
            chatList.innerHTML = `
                <div class="empty-chat-list">
                    <i class="fas fa-phone-slash"></i>
                    <h4>Chưa có cuộc gọi nào</h4>
                    <p>Lịch sử cuộc gọi sẽ hiển thị ở đây</p>
                </div>
            `;
            break;
        case 'notifications':
            chatList.innerHTML = `
                <div class="empty-chat-list">
                    <i class="fas fa-bell-slash"></i>
                    <h4>Không có thông báo</h4>
                    <p>Bạn sẽ nhận được thông báo khi có tin nhắn mới</p>
                </div>
            `;
            break;
    }
}

// ==================== SEARCH ====================
function handleSearch() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    
    if (activeTab !== 'chats') return;
    
    const filteredChats = chats.filter(chat => 
        chat.name.toLowerCase().includes(searchTerm)
    );
    
    const chatList = document.getElementById('chatList');
    
    if (filteredChats.length === 0) {
        chatList.innerHTML = `
            <div class="empty-chat-list">
                <i class="fas fa-search"></i>
                <h4>Không tìm thấy kết quả</h4>
                <p>Thử tìm kiếm với từ khóa khác</p>
            </div>
        `;
    } else {
        chatList.innerHTML = filteredChats.map(chat => `
            <div class="chat-item" onclick="selectChat('${chat.id}')">
                <div class="chat-item-avatar">${chat.avatar}</div>
                <div class="chat-item-info">
                    <div class="chat-item-name">${chat.name}</div>
                    <div class="chat-item-lastmsg">${chat.lastMsg}</div>
                </div>
                <div class="chat-item-time">${chat.time}</div>
            </div>
        `).join('');
    }
}

// ==================== FRIEND ACTIONS ====================

// Hàm kiểm tra trạng thái kết bạn
function getFriendStatus(userId) {
    // Đã là bạn bè
    if (friends.some(f => f.userId === userId)) {
        return 'friend';
    }
    
    // Đã gửi lời mời
    if (pendingRequests.some(r => r.toUserId === userId)) {
        return 'pending_sent';
    }
    
    // Đã nhận lời mời
    if (friendRequests.some(r => r.fromUserId === userId && r.status === 'pending')) {
        return 'pending_received';
    }
    
    return 'none';
}

// Mở modal thêm bạn
function openAddFriendModal() {
    document.getElementById('addFriendModal').classList.add('active');
    document.getElementById('friendSearchInput').focus();
    searchFriends();
}

function closeAddFriendModal() {
    document.getElementById('addFriendModal').classList.remove('active');
    document.getElementById('friendSearchInput').value = '';
    document.getElementById('friendSearchResults').innerHTML = '';
}

// Tìm kiếm bạn bè
function searchFriends() {
    const searchTerm = document.getElementById('friendSearchInput').value.toLowerCase();
    const allUsers = getAllUsers();
    
    // Lấy tất cả users không phải currentUser
    const otherUsers = allUsers.filter(user => user.id !== currentUser?.id);
    
    // Phân loại users
    const friends_list = [];
    const pending_sent = [];
    const pending_received = [];
    const available = [];
    
    otherUsers.forEach(user => {
        const status = getFriendStatus(user.id);
        const userData = {
            id: user.id,
            name: user.fullname || user.name,
            email: user.email,
            avatar: user.avatar || (user.fullname || 'U').charAt(0),
            fullname: user.fullname
        };
        
        switch(status) {
            case 'friend':
                friends_list.push(userData);
                break;
            case 'pending_sent':
                pending_sent.push(userData);
                break;
            case 'pending_received':
                pending_received.push(userData);
                break;
            default:
                // Kiểm tra searchTerm trước khi thêm vào available
                if (searchTerm === '' || 
                    (user.fullname && user.fullname.toLowerCase().includes(searchTerm)) || 
                    (user.email && user.email.toLowerCase().includes(searchTerm)) ||
                    (user.username && user.username.toLowerCase().includes(searchTerm))) {
                    available.push(userData);
                }
                break;
        }
    });
    
    const resultsDiv = document.getElementById('friendSearchResults');
    let html = '';
    
    // Hiển thị kết quả tìm kiếm
    if (available.length > 0) {
        html += '<h4 style="margin: 10px 0; color: #27ae60;">Có thể kết bạn</h4>';
        html += available.map(user => `
            <div class="friend-item">
                <div class="friend-avatar">${user.avatar}</div>
                <div class="friend-info">
                    <div class="friend-name">${user.name}</div>
                    <div class="friend-email">${user.email}</div>
                </div>
                <div class="friend-actions">
                    <button class="friend-action-btn add" onclick="sendFriendRequest('${user.id}', '${user.name}', '${user.email}', '${user.avatar}')">
                        <i class="fas fa-user-plus"></i> Kết bạn
                    </button>
                </div>
            </div>
        `).join('');
    }
    
    // Hiển thị lời mời đã gửi
    if (pending_sent.length > 0) {
        html += '<h4 style="margin: 20px 0 10px; color: #f39c12;">Đã gửi lời mời</h4>';
        html += pending_sent.map(user => `
            <div class="friend-item" style="opacity: 0.8;">
                <div class="friend-avatar">${user.avatar}</div>
                <div class="friend-info">
                    <div class="friend-name">${user.name}</div>
                    <div class="friend-email">${user.email}</div>
                </div>
                <div class="friend-actions">
                    <span class="friend-badge">Đang chờ</span>
                </div>
            </div>
        `).join('');
    }
    
    // Hiển thị lời mời đã nhận
    if (pending_received.length > 0) {
        html += '<h4 style="margin: 20px 0 10px; color: #e74c3c;">Đã nhận lời mời</h4>';
        html += pending_received.map(user => `
            <div class="friend-item" style="opacity: 0.8;">
                <div class="friend-avatar">${user.avatar}</div>
                <div class="friend-info">
                    <div class="friend-name">${user.name}</div>
                    <div class="friend-email">${user.email}</div>
                </div>
                <div class="friend-actions">
                    <span class="friend-badge">Đã nhận</span>
                </div>
            </div>
        `).join('');
    }
    
    // Hiển thị bạn bè
    if (friends_list.length > 0) {
        html += '<h4 style="margin: 20px 0 10px; color: #27ae60;">Bạn bè</h4>';
        html += friends_list.map(user => `
            <div class="friend-item" style="opacity: 0.8;">
                <div class="friend-avatar">${user.avatar}</div>
                <div class="friend-info">
                    <div class="friend-name">${user.name}</div>
                    <div class="friend-email">${user.email}</div>
                </div>
                <div class="friend-actions">
                    <span class="friend-badge"><i class="fas fa-check"></i> Bạn bè</span>
                </div>
            </div>
        `).join('');
    }
    
    if (html === '') {
        resultsDiv.innerHTML = `
            <div class="no-results">
                <i class="fas fa-user-friends"></i>
                <p>Không tìm thấy người dùng</p>
            </div>
        `;
    } else {
        resultsDiv.innerHTML = html;
    }
}

// Gửi lời mời kết bạn
function sendFriendRequest(userId, userName, userEmail, userAvatar) {
    // Kiểm tra kỹ trước khi gửi
    const status = getFriendStatus(userId);
    
    if (status === 'friend') {
        showNotification('Các bạn đã là bạn bè rồi!', 'warning');
        return;
    }
    
    if (status === 'pending_sent') {
        showNotification('Bạn đã gửi lời mời kết bạn đến người này rồi!', 'warning');
        return;
    }
    
    if (status === 'pending_received') {
        showNotification('Người này đã gửi lời mời kết bạn cho bạn! Hãy kiểm tra mục "Lời mời kết bạn"', 'info');
        return;
    }
    
    const requestId = 'req_' + Date.now() + '_' + Math.random().toString(36).substr(2, 8);
    
    const request = {
        id: requestId,
        fromUserId: currentUser.id,
        fromName: currentUser.fullname || currentUser.name,
        fromEmail: currentUser.email,
        fromAvatar: (currentUser.fullname || currentUser.name || 'U').charAt(0),
        toUserId: userId,
        toName: userName,
        toEmail: userEmail,
        toAvatar: userAvatar,
        status: 'pending',
        sentAt: new Date().toISOString()
    };
    
    // Lưu request cho người nhận
    const recipientRequests = JSON.parse(localStorage.getItem('friendRequests_' + userId)) || [];
    
    // Kiểm tra lần cuối trước khi lưu
    const existingRequest = recipientRequests.find(r => 
        r.fromUserId === currentUser.id && r.status === 'pending'
    );
    
    if (existingRequest) {
        showNotification('Đã có lời mời kết bạn đang chờ!', 'warning');
        return;
    }
    
    recipientRequests.push(request);
    localStorage.setItem('friendRequests_' + userId, JSON.stringify(recipientRequests));
    
    // Lưu vào pending requests của người gửi
    pendingRequests.push(request);
    
    showNotification('Đã gửi lời mời kết bạn!', 'success');
    searchFriends(); // Refresh kết quả tìm kiếm
}

// Mở modal lời mời kết bạn
function openFriendRequestsModal() {
    const requestsList = document.getElementById('friendRequestsList');
    
    // Load lại friend requests từ localStorage để đồng bộ
    loadFriendRequests();
    
    const pendingReqs = friendRequests.filter(req => req.status === 'pending');
    
    if (pendingReqs.length === 0) {
        requestsList.innerHTML = `
            <div class="no-results">
                <i class="fas fa-bell-slash"></i>
                <p>Không có lời mời kết bạn nào</p>
            </div>
        `;
    } else {
        requestsList.innerHTML = pendingReqs.map(req => `
            <div class="friend-item">
                <div class="friend-avatar">${req.fromAvatar}</div>
                <div class="friend-info">
                    <div class="friend-name">${req.fromName}</div>
                    <div class="friend-email">${req.fromEmail}</div>
                    <div class="friend-status">
                        <i class="fas fa-clock"></i> ${new Date(req.sentAt).toLocaleDateString()}
                    </div>
                </div>
                <div class="friend-actions">
                    <button class="friend-action-btn accept" onclick="acceptFriendRequest('${req.id}')">
                        <i class="fas fa-check"></i> Chấp nhận
                    </button>
                    <button class="friend-action-btn reject" onclick="rejectFriendRequest('${req.id}')">
                        <i class="fas fa-times"></i> Từ chối
                    </button>
                </div>
            </div>
        `).join('');
    }
    
    document.getElementById('friendRequestsModal').classList.add('active');
}

function closeFriendRequestsModal() {
    document.getElementById('friendRequestsModal').classList.remove('active');
}

// Chấp nhận lời mời kết bạn
function acceptFriendRequest(requestId) {
    const request = friendRequests.find(r => r.id === requestId);
    if (!request) return;
    
    // Kiểm tra xem đã là bạn chưa
    if (friends.some(f => f.userId === request.fromUserId)) {
        showNotification('Các bạn đã là bạn bè rồi!', 'info');
        
        // Xóa request cũ
        friendRequests = friendRequests.filter(r => r.id !== requestId);
        saveFriendRequests();
        updateFriendRequestBadge();
        openFriendRequestsModal();
        return;
    }
    
    const chatId = 'chat_' + Date.now() + '_' + Math.random().toString(36).substr(2, 8);
    
    // Thêm vào danh sách bạn bè của người hiện tại
    const newFriend = {
        id: 'friend_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
        userId: request.fromUserId,
        name: request.fromName,
        email: request.fromEmail,
        avatar: request.fromAvatar,
        status: 'online',
        addedAt: new Date().toISOString()
    };
    
    friends.push(newFriend);
    saveFriends();
    
    // Tạo chat cho người hiện tại
    const newChat = {
        id: chatId,
        name: request.fromName,
        avatar: request.fromAvatar,
        lastMsg: 'Bắt đầu cuộc trò chuyện',
        time: 'Bây giờ',
        unread: 0,
        friendId: request.fromUserId,
        createdBy: currentUser.id,
        createdAt: new Date().toISOString()
    };
    
    chats.push(newChat);
    messages[chatId] = [];
    
    // Tạo chat cho người kia
    const otherUserChats = JSON.parse(localStorage.getItem('chats_' + request.fromUserId)) || [];
    const otherUserMessages = JSON.parse(localStorage.getItem('messages_' + request.fromUserId)) || {};
    
    const otherUserChat = {
        id: chatId,
        name: currentUser.fullname || currentUser.name,
        avatar: (currentUser.fullname || currentUser.name || 'U').charAt(0),
        lastMsg: 'Bắt đầu cuộc trò chuyện',
        time: 'Bây giờ',
        unread: 0,
        friendId: currentUser.id,
        createdBy: request.fromUserId,
        createdAt: new Date().toISOString()
    };
    
    otherUserChats.push(otherUserChat);
    otherUserMessages[chatId] = [];
    
    // Xóa request
    friendRequests = friendRequests.filter(r => r.id !== requestId);
    saveFriendRequests();
    
    // Lưu chat và messages cho người hiện tại
    saveChats();
    saveMessages();
    
    // Lưu cho người kia
    localStorage.setItem('chats_' + request.fromUserId, JSON.stringify(otherUserChats));
    localStorage.setItem('messages_' + request.fromUserId, JSON.stringify(otherUserMessages));
    
    // Thêm vào danh sách bạn của người kia
    const otherUserFriends = JSON.parse(localStorage.getItem('friends_' + request.fromUserId)) || [];
    
    // Kiểm tra xem đã có chưa
    const alreadyFriend = otherUserFriends.some(f => f.userId === currentUser.id);
    if (!alreadyFriend) {
        otherUserFriends.push({
            id: 'friend_' + Date.now() + '_other_' + Math.random().toString(36).substr(2, 5),
            userId: currentUser.id,
            name: currentUser.fullname || currentUser.name,
            email: currentUser.email,
            avatar: (currentUser.fullname || currentUser.name || 'U').charAt(0),
            status: 'online',
            addedAt: new Date().toISOString()
        });
        localStorage.setItem('friends_' + request.fromUserId, JSON.stringify(otherUserFriends));
    }
    
    // Xóa khỏi pendingRequests nếu có
    pendingRequests = pendingRequests.filter(r => r.id !== requestId);
    
    showNotification('Đã chấp nhận lời mời kết bạn!', 'success');
    updateFriendRequestBadge();
    closeFriendRequestsModal();
    renderChatList();
}

// Từ chối lời mời kết bạn
function rejectFriendRequest(requestId) {
    if (confirm('Bạn có chắc chắn muốn từ chối lời mời này?')) {
        const request = friendRequests.find(r => r.id === requestId);
        
        friendRequests = friendRequests.filter(r => r.id !== requestId);
        saveFriendRequests();
        
        // Xóa khỏi pendingRequests của người gửi
        if (request) {
            const senderPendingRequests = JSON.parse(localStorage.getItem('friendRequests_' + request.fromUserId)) || [];
            const updatedSenderRequests = senderPendingRequests.filter(r => r.id !== requestId);
            localStorage.setItem('friendRequests_' + request.fromUserId, JSON.stringify(updatedSenderRequests));
        }
        
        showNotification('Đã từ chối lời mời kết bạn', 'info');
        updateFriendRequestBadge();
        openFriendRequestsModal();
    }
}

// Mở modal danh bạ
function openContactsModal() {
    const contactsList = document.getElementById('contactsList');
    const onlineCount = friends.filter(f => f.status === 'online').length;
    
    document.getElementById('onlineFriends').textContent = onlineCount;
    
    if (friends.length === 0) {
        contactsList.innerHTML = `
            <div class="no-results">
                <i class="fas fa-address-book"></i>
                <p>Danh bạ trống</p>
                <button class="empty-state-btn" onclick="openAddFriendModal(); closeContactsModal();">
                    <i class="fas fa-user-plus"></i> Thêm bạn bè
                </button>
            </div>
        `;
    } else {
        contactsList.innerHTML = friends.map(friend => `
            <div class="contact-item">
                <div class="contact-avatar">${friend.avatar}</div>
                <div class="contact-info" onclick="startChatWithFriend('${friend.userId}', '${friend.name}', '${friend.avatar}')">
                    <div class="contact-name">${friend.name}</div>
                    <div class="contact-status">
                        <i class="fas fa-circle" style="color: ${friend.status === 'online' ? '#4caf50' : '#999'};"></i>
                        ${friend.status === 'online' ? 'Đang hoạt động' : 'Ngoại tuyến'}
                    </div>
                </div>
                <div class="friend-actions">
                    <button class="friend-action-btn message" onclick="startChatWithFriend('${friend.userId}', '${friend.name}', '${friend.avatar}')">
                        <i class="fas fa-comment"></i>
                    </button>
                    <button class="friend-action-btn remove" onclick="removeFriend('${friend.id}')">
                        <i class="fas fa-user-minus"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }
    
    document.getElementById('contactsModal').classList.add('active');
}

function closeContactsModal() {
    document.getElementById('contactsModal').classList.remove('active');
}

// Bắt đầu chat với bạn
function startChatWithFriend(friendId, friendName, friendAvatar) {
    let existingChat = chats.find(chat => chat.friendId === friendId);
    
    if (!existingChat) {
        // Kiểm tra xem người kia đã tạo chat chưa
        const otherUserChats = JSON.parse(localStorage.getItem('chats_' + friendId)) || [];
        const otherUserChat = otherUserChats.find(chat => chat.friendId === currentUser.id);
        
        if (otherUserChat) {
            // Nếu người kia đã tạo chat, dùng lại chatId đó
            existingChat = {
                id: otherUserChat.id,
                name: friendName,
                avatar: friendAvatar,
                lastMsg: otherUserChat.lastMsg || 'Bắt đầu cuộc trò chuyện',
                time: otherUserChat.time || 'Bây giờ',
                unread: 0,
                friendId: friendId,
                createdBy: currentUser.id,
                createdAt: otherUserChat.createdAt
            };
            chats.push(existingChat);
            messages[existingChat.id] = JSON.parse(localStorage.getItem('messages_' + friendId))[otherUserChat.id] || [];
        } else {
            // Tạo chat mới
            const chatId = 'chat_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
            existingChat = {
                id: chatId,
                name: friendName,
                avatar: friendAvatar,
                lastMsg: 'Bắt đầu cuộc trò chuyện',
                time: 'Bây giờ',
                unread: 0,
                friendId: friendId,
                createdBy: currentUser.id,
                createdAt: new Date().toISOString()
            };
            chats.push(existingChat);
            messages[chatId] = [];
        }
        saveChats();
        saveMessages();
    }
    
    closeContactsModal();
    switchTab('chats');
    selectChat(existingChat.id);
}

// Xóa bạn
function removeFriend(friendId) {
    if (confirm('Bạn có chắc chắn muốn xóa bạn này?')) {
        friends = friends.filter(f => f.id !== friendId);
        saveFriends();
        
        showNotification('Đã xóa bạn', 'info');
        openContactsModal();
        renderChatList();
    }
}

// ==================== CALL ACTIONS ====================
function makeCall() {
    if (!currentChat) {
        showNotification('Vui lòng chọn người để gọi!', 'warning');
        return;
    }
    showNotification('Đang gọi cho ' + currentChat.name + '...', 'info');
}

function makeVideoCall() {
    if (!currentChat) {
        showNotification('Vui lòng chọn người để gọi!', 'warning');
        return;
    }
    showNotification('Đang thực hiện cuộc gọi video...', 'info');
}

function showChatOptions() {
    showNotification('Tính năng đang phát triển', 'info');
}

// ==================== FILE ACTIONS ====================
function attachFile() {
    if (!currentChat) {
        showNotification('Vui lòng chọn cuộc trò chuyện!', 'warning');
        return;
    }
    
    const input = document.createElement('input');
    input.type = 'file';
    input.onchange = (e) => {
        const file = e.target.files[0];
        if (file) {
            showNotification('Đã chọn file: ' + file.name, 'success');
        }
    };
    input.click();
}

function openEmojiPicker() {
    showNotification('Chọn biểu tượng cảm xúc', 'info');
}

// ==================== NOTIFICATION ====================
function showNotification(message, type = 'info') {
    const container = document.getElementById('notificationContainer');
    if (!container) return;
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    
    const icon = type === 'success' ? 'fa-check-circle' : 
                 type === 'error' ? 'fa-exclamation-circle' : 
                 'fa-info-circle';
    
    notification.innerHTML = `
        <i class="fas ${icon}"></i>
        <span>${message}</span>
    `;
    
    container.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}