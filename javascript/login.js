// Xử lý toggle hiện/ẩn mật khẩu
function togglePassword() {
    const passwordInput = document.getElementById('password');
    const toggleIcon = document.getElementById('toggleIcon');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleIcon.classList.remove('fa-eye');
        toggleIcon.classList.add('fa-eye-slash');
    } else {
        passwordInput.type = 'password';
        toggleIcon.classList.remove('fa-eye-slash');
        toggleIcon.classList.add('fa-eye');
    }
}

// Xử lý đăng nhập
function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const remember = document.querySelector('.checkbox-container input')?.checked || false;
    
    // Validation cơ bản
    if (!email || !password) {
        showNotification('Vui lòng nhập đầy đủ thông tin!', 'error');
        return;
    }
    
    if (!isValidEmail(email)) {
        showNotification('Email không hợp lệ!', 'error');
        return;
    }
    
    if (password.length < 6) {
        showNotification('Mật khẩu phải có ít nhất 6 ký tự!', 'error');
        return;
    }
    
    // SỬA: Lấy danh sách users từ 'allUsers' thay vì 'users'
    const allUsers = JSON.parse(localStorage.getItem('allUsers')) || [];
    console.log('Danh sách users:', allUsers);
    
    // Tìm user theo email
    const user = allUsers.find(u => u.email === email);
    
    // Nếu không tìm thấy user
    if (!user) {
        showNotification('Email không tồn tại trong hệ thống!', 'error');
        return;
    }
    
    // Kiểm tra mật khẩu (giải mã base64)
    const enteredPasswordHash = btoa(password);
    if (user.password !== enteredPasswordHash) {
        showNotification('Mật khẩu không chính xác!', 'error');
        return;
    }
    
    // Xử lý remember email
    if (remember) {
        localStorage.setItem('rememberedEmail', email);
    } else {
        localStorage.removeItem('rememberedEmail');
    }
    
    // Cập nhật thời gian đăng nhập và trạng thái
    user.lastLogin = new Date().toISOString();
    user.status = 'online';
    
    // Cập nhật lại mảng allUsers
    const updatedUsers = allUsers.map(u => 
        u.id === user.id ? user : u
    );
    localStorage.setItem('allUsers', JSON.stringify(updatedUsers));
    
    // SỬA: Tạo object user để lưu vào currentUser (bao gồm fullname)
    const currentUser = {
        id: user.id,
        username: user.username,
        fullname: user.fullname || user.name,  // Ưu tiên fullname
        name: user.name,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        avatar: user.avatar || (user.fullname || user.name || 'U').charAt(0).toUpperCase(),
        status: 'online',
        createdAt: user.createdAt,
        lastLogin: user.lastLogin
    };
    
    // Lưu thông tin user hiện tại
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    console.log('Đăng nhập thành công:', currentUser);
    showNotification('Đăng nhập thành công! Đang chuyển hướng...', 'success');
    
    // Chuyển hướng đến trang chat
    setTimeout(() => {
        window.location.href = 'chat.html';
    }, 1500);
}

// Kiểm tra email hợp lệ
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Hiển thị thông báo
function showNotification(message, type = 'info') {
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    
    let icon = 'fa-info-circle';
    if (type === 'success') icon = 'fa-check-circle';
    if (type === 'error') icon = 'fa-exclamation-circle';
    if (type === 'warning') icon = 'fa-exclamation-triangle';
    
    notification.innerHTML = `
        <i class="fas ${icon}"></i>
        <span>${message}</span>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 25px;
        border-radius: 10px;
        background: ${type === 'success' ? '#27ae60' : type === 'error' ? '#e74c3c' : type === 'warning' ? '#f39c12' : '#3498db'};
        color: white;
        font-size: 14px;
        display: flex;
        align-items: center;
        gap: 10px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        z-index: 1000;
        animation: slideInRight 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// THÊM: Hàm khôi phục email đã ghi nhớ
function loadRememberedEmail() {
    const rememberedEmail = localStorage.getItem('rememberedEmail');
    if (rememberedEmail) {
        const emailInput = document.getElementById('email');
        const rememberCheckbox = document.querySelector('.checkbox-container input');
        
        if (emailInput && rememberCheckbox) {
            emailInput.value = rememberedEmail;
            rememberCheckbox.checked = true;
        }
    }
}

// THÊM: Hàm xem danh sách users (debug)
function viewAllUsers() {
    const allUsers = JSON.parse(localStorage.getItem('allUsers')) || [];
    console.log('=== DANH SÁCH USERS ===');
    console.table(allUsers.map(u => ({
        ID: u.id,
        Username: u.username,
        Fullname: u.fullname || u.name,
        Email: u.email,
        Status: u.status,
        Created: new Date(u.createdAt).toLocaleString()
    })));
    return allUsers;
}

// THÊM: Hàm đăng nhập nhanh (dùng để test)
function quickLogin(email, password) {
    document.getElementById('email').value = email;
    document.getElementById('password').value = password;
    handleLogin(new Event('submit'));
}

// Khởi tạo khi trang load
document.addEventListener('DOMContentLoaded', function() {
    console.log('Login page loaded');
    
    // Load email đã ghi nhớ
    loadRememberedEmail();
    
    // Thêm hiệu ứng focus cho input
    document.querySelectorAll('.input-wrapper input').forEach(input => {
        input.addEventListener('focus', function() {
            this.parentElement.style.transform = 'scale(1.02)';
            this.parentElement.style.transition = 'transform 0.3s ease';
        });
        
        input.addEventListener('blur', function() {
            this.parentElement.style.transform = 'scale(1)';
        });
    });
    
    // Xử lý đăng nhập với Enter key
    const passwordInput = document.getElementById('password');
    if (passwordInput) {
        passwordInput.addEventListener('keypress', function(event) {
            if (event.key === 'Enter') {
                handleLogin(event);
            }
        });
    }
    
    // Kiểm tra xem có user nào trong hệ thống không
    const allUsers = JSON.parse(localStorage.getItem('allUsers')) || [];
    if (allUsers.length === 0) {
        console.log('Chưa có user nào trong hệ thống. Vui lòng đăng ký!');
    } else {
        console.log(`Hệ thống có ${allUsers.length} users`);
    }
});

// Thêm animation cho notification
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Export functions ra global để dùng trong console
window.viewAllUsers = viewAllUsers;
window.quickLogin = quickLogin;