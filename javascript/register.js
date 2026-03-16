// Kiểm tra file đã load
console.log("Register.js đã được load!");

// Toggle password visibility
function togglePassword(fieldId) {
    const input = document.getElementById(fieldId);
    let icon;
    
    if (fieldId === 'password') {
        icon = document.getElementById('togglePasswordIcon');
    } else {
        icon = document.getElementById('toggleConfirmIcon');
    }
    
    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

// Đợi DOM load xong
document.addEventListener('DOMContentLoaded', function() {
    console.log("DOM đã load xong!");
    
    // Kiểm tra xem đã có allUsers trong localStorage chưa, nếu chưa thì tạo mảng rỗng
    if (!localStorage.getItem('allUsers')) {
        localStorage.setItem('allUsers', JSON.stringify([]));
        console.log("Đã tạo mảng allUsers trong localStorage");
    }

    // Password match checker
    const confirmPasswordInput = document.getElementById('confirmPassword');
    if (confirmPasswordInput) {
        confirmPasswordInput.addEventListener('input', function() {
            const password = document.getElementById('password').value;
            const confirmPassword = this.value;
            const feedback = document.getElementById('matchFeedback');
            
            if (!feedback) return;
            
            if (confirmPassword.length === 0) {
                feedback.textContent = '';
                feedback.className = 'match-feedback';
            } else if (password === confirmPassword) {
                feedback.textContent = '✓ Mật khẩu khớp';
                feedback.className = 'match-feedback match';
            } else {
                feedback.textContent = '✗ Mật khẩu không khớp';
                feedback.className = 'match-feedback nomatch';
            }
        });
    }

    // Email validation
    const emailInput = document.getElementById('email');
    if (emailInput) {
        emailInput.addEventListener('input', function() {
            const email = this.value;
            const feedback = document.getElementById('emailFeedback');
            
            if (!feedback) return;
            
            if (email.length === 0) {
                feedback.textContent = '';
                this.style.borderColor = '#ecf0f1';
            } else if (isValidEmail(email)) {
                feedback.textContent = '✓ Email hợp lệ';
                feedback.style.color = '#27ae60';
                this.style.borderColor = '#27ae60';
            } else {
                feedback.textContent = '✗ Email không hợp lệ';
                feedback.style.color = '#e74c3c';
                this.style.borderColor = '#e74c3c';
            }
        });
    }
});

// Email validation function
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Handle form submission
function handleRegister(event) {
    event.preventDefault();
    console.log("Form đăng ký được submit!");
    
    // Lấy firstName và lastName
    const firstName = document.getElementById('firstName')?.value.trim() || '';
    const lastName = document.getElementById('lastName')?.value.trim() || '';
    const email = document.getElementById('email')?.value.trim() || '';
    const password = document.getElementById('password')?.value || '';
    const confirmPassword = document.getElementById('confirmPassword')?.value || '';
    const terms = document.getElementById('terms')?.checked || false;
    
    // Validation
    if (!firstName) {
        showNotification('Vui lòng nhập họ!', 'error');
        return;
    }
    
    if (!lastName) {
        showNotification('Vui lòng nhập tên!', 'error');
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
    
    if (password !== confirmPassword) {
        showNotification('Mật khẩu xác nhận không khớp!', 'error');
        return;
    }
    
    if (!terms) {
        showNotification('Vui lòng đồng ý với điều khoản!', 'error');
        return;
    }
    
    // Lấy danh sách users từ localStorage
    let allUsers = JSON.parse(localStorage.getItem('allUsers')) || [];
    
    // Kiểm tra email đã tồn tại chưa
    const existingUser = allUsers.find(u => u.email === email);
    if (existingUser) {
        showNotification('Email đã được đăng ký!', 'error');
        return;
    }
    
    // TẠO FULLNAME từ firstName + lastName
    const fullname = firstName + ' ' + lastName;
    
    // Tạo username từ firstName + lastName (không dấu, viết thường)
    let username = (firstName + lastName).toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '') // Xóa dấu tiếng Việt
        .replace(/đ/g, 'd')
        .replace(/[^a-z0-9]/g, ''); // Chỉ giữ lại chữ và số
    
    // Kiểm tra username đã tồn tại chưa
    let existingUsername = allUsers.find(u => u.username === username);
    let finalUsername = username;
    let counter = 1;
    
    while (existingUsername) {
        finalUsername = username + counter;
        existingUsername = allUsers.find(u => u.username === finalUsername);
        counter++;
    }
    
    showNotification('Đang tạo tài khoản...', 'info');
    
    const registerBtn = document.getElementById('registerBtn');
    if (registerBtn) {
        registerBtn.disabled = true;
        registerBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Đang xử lý...';
    }
    
    // Mã hóa mật khẩu đơn giản (Base64 - chỉ cho demo)
    const hashedPassword = btoa(password);
    
    // Tạo user mới với fullname từ firstName + lastName
    const newUser = {
        id: 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
        username: finalUsername,
        fullname: fullname,           // Fullname từ firstName + lastName
        name: fullname,               // Giữ lại để tương thích
        firstName: firstName,         // Lưu riêng firstName
        lastName: lastName,           // Lưu riêng lastName
        email: email,
        password: hashedPassword,
        avatar: firstName.charAt(0).toUpperCase(), // Avatar từ ký tự đầu của firstName
        status: 'offline',
        createdAt: new Date().toISOString(),
        lastLogin: null
    };
    
    // Thêm user mới vào mảng
    allUsers.push(newUser);
    
    // Lưu lại vào localStorage
    localStorage.setItem('allUsers', JSON.stringify(allUsers));
    
    // Log để kiểm tra
    console.log('User registered:', newUser);
    console.log('Fullname created:', fullname);
    console.log('Total users:', allUsers.length);
    
    // Giả lập thời gian xử lý
    setTimeout(() => {
        showNotification('Đăng ký thành công! Đang chuyển hướng...', 'success');
        
        // Chuyển đến trang đăng nhập
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1500);
    }, 1500);
}

// Notification system
function showNotification(message, type = 'info') {
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    
    const icon = type === 'success' ? 'fa-check-circle' : 
                 type === 'error' ? 'fa-exclamation-circle' : 
                 'fa-info-circle';
    
    notification.innerHTML = `
        <i class="fas ${icon}"></i>
        <span>${message}</span>
    `;
    
    // Style cho notification
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 25px;
        border-radius: 10px;
        background: ${type === 'success' ? '#27ae60' : type === 'error' ? '#e74c3c' : '#3498db'};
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
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Thêm animation CSS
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
    
    .fa-spinner {
        animation: spin 1s linear infinite;
    }
    
    @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
    }
`;
document.head.appendChild(style);

// Hàm xem danh sách users (dùng để debug)
function viewAllUsers() {
    const allUsers = JSON.parse(localStorage.getItem('allUsers')) || [];
    console.log('=== DANH SÁCH USERS ===');
    console.table(allUsers.map(u => ({
        ID: u.id,
        Username: u.username,
        Fullname: u.fullname || u.name,
        FirstName: u.firstName,
        LastName: u.lastName,
        Email: u.email,
        Status: u.status,
        Created: new Date(u.createdAt).toLocaleString()
    })));
    return allUsers;
}

// Hàm xóa tất cả users (cẩn thận khi dùng)
function clearAllUsers() {
    if (confirm('Bạn có chắc muốn xóa tất cả users?')) {
        localStorage.removeItem('allUsers');
        localStorage.setItem('allUsers', JSON.stringify([]));
        showNotification('Đã xóa tất cả users!', 'warning');
        console.log('Đã xóa toàn bộ dữ liệu users');
    }
}

// Export functions ra global để có thể gọi từ console
window.viewAllUsers = viewAllUsers;
window.clearAllUsers = clearAllUsers;