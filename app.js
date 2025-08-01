// Simple Application State
let users = [
    {
        id: 1,
        username: "admin",
        password: "Admin123!",
        role: "admin",
        createdDate: "2025-07-31"
    },
    {
        id: 2,
        username: "john_student",
        password: "Student123!",
        role: "student",
        createdDate: "2025-07-31"
    }
];

let currentUser = null;
let nextUserId = 3;

// Show/Hide Pages
function showPage(pageId) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    
    // Show target page
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
        targetPage.classList.add('active');
    }
    
    // Handle navbar
    const navbar = document.getElementById('navbar');
    if (pageId === 'loginPage' || pageId === 'registerPage') {
        navbar.classList.add('hidden');
    } else {
        navbar.classList.remove('hidden');
        updateNavbar();
    }
}

function updateNavbar() {
    const currentUserElement = document.getElementById('currentUser');
    if (currentUser) {
        currentUserElement.textContent = `${currentUser.username} (${currentUser.role})`;
    }
}

// Show Messages
function showMessage(message, type) {
    const messageContainer = document.getElementById('messageContainer');
    const messageElement = document.createElement('div');
    messageElement.className = `message message--${type || 'success'}`;
    messageElement.textContent = message;
    
    messageContainer.appendChild(messageElement);
    
    setTimeout(() => {
        if (messageElement.parentNode) {
            messageElement.remove();
        }
    }, 5000);
}

// Authentication Functions
function attemptLogin(username, password) {
    console.log('Attempting login:', username);
    
    const user = users.find(u => u.username === username && u.password === password);
    
    if (user) {
        currentUser = user;
        showMessage('Login successful!', 'success');
        
        if (user.role === 'admin') {
            showPage('adminDashboard');
            renderUsersTable();
        } else {
            showPage('studentWelcome');
        }
        return true;
    } else {
        showMessage('Invalid username or password', 'error');
        return false;
    }
}

function attemptLogout() {
    currentUser = null;
    showMessage('Logged out successfully', 'success');
    showPage('loginPage');
}

// Password validation
function validatePassword(password) {
    const errors = [];
    
    if (password.length < 8) {
        errors.push('Password must be at least 8 characters long');
    }
    if (!/[A-Z]/.test(password)) {
        errors.push('Password must contain at least one uppercase letter');
    }
    if (!/[a-z]/.test(password)) {
        errors.push('Password must contain at least one lowercase letter');
    }
    if (!/\d/.test(password)) {
        errors.push('Password must contain at least one number');
    }
    if (!/[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password)) {
        errors.push('Password must contain at least one special character');
    }
    
    return errors;
}

// User management
function renderUsersTable() {
    const tbody = document.getElementById('usersTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    users.forEach(user => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${user.id}</td>
            <td>${user.username}</td>
            <td><span class="role-badge role-badge--${user.role}">${user.role}</span></td>
            <td>${user.createdDate}</td>
            <td>
                ${user.id !== currentUser.id ? 
                    `<button class="delete-btn" onclick="deleteUser(${user.id})">Delete</button>` : 
                    '<span style="color: var(--color-text-secondary);">Current User</span>'
                }
            </td>
        `;
        tbody.appendChild(row);
    });
}

function deleteUser(userId) {
    const user = users.find(u => u.id === userId);
    if (user && confirm(`Are you sure you want to delete user "${user.username}"?`)) {
        users = users.filter(u => u.id !== userId);
        showMessage('User deleted successfully', 'success');
        renderUsersTable();
    }
}

function createNewUser(username, password, role) {
    // Check if username exists
    if (users.find(u => u.username === username)) {
        showMessage('Username already exists', 'error');
        return false;
    }
    
    // Validate password
    const passwordErrors = validatePassword(password);
    if (passwordErrors.length > 0) {
        passwordErrors.forEach(error => showMessage(error, 'error'));
        return false;
    }
    
    // Create user
    const newUser = {
        id: nextUserId++,
        username: username,
        password: password,
        role: role,
        createdDate: new Date().toISOString().split('T')[0]
    };
    
    users.push(newUser);
    showMessage('User created successfully!', 'success');
    return true;
}

function registerStudent(username, password, confirmPassword) {
    if (password !== confirmPassword) {
        showMessage('Passwords do not match', 'error');
        return false;
    }
    
    if (createNewUser(username, password, 'student')) {
        showMessage('Registration successful! Please log in.', 'success');
        showPage('loginPage');
        return true;
    }
    return false;
}

function changeUserPassword(currentPassword, newPassword, confirmPassword) {
    if (!currentUser) {
        showMessage('Not authenticated', 'error');
        return false;
    }
    
    if (currentUser.password !== currentPassword) {
        showMessage('Current password is incorrect', 'error');
        return false;
    }
    
    if (newPassword !== confirmPassword) {
        showMessage('New passwords do not match', 'error');
        return false;
    }
    
    const passwordErrors = validatePassword(newPassword);
    if (passwordErrors.length > 0) {
        passwordErrors.forEach(error => showMessage(error, 'error'));
        return false;
    }
    
    currentUser.password = newPassword;
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex !== -1) {
        users[userIndex].password = newPassword;
    }
    
    showMessage('Password changed successfully!', 'success');
    return true;
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, setting up event handlers');
    
    // Login form handler
    document.getElementById('loginForm').onsubmit = function(e) {
        e.preventDefault();
        console.log('Login form submitted');
        
        const username = document.getElementById('loginUsername').value.trim();
        const password = document.getElementById('loginPassword').value;
        
        console.log('Login attempt:', username);
        attemptLogin(username, password);
    };
    
    // Register navigation
    document.getElementById('showRegisterBtn').onclick = function(e) {
        e.preventDefault();
        console.log('Showing register page');
        showPage('registerPage');
    };
    
    // Back to login
    document.getElementById('showLoginBtn').onclick = function(e) {
        e.preventDefault();
        showPage('loginPage');
    };
    
    // Registration form
    document.getElementById('registerForm').onsubmit = function(e) {
        e.preventDefault();
        
        const username = document.getElementById('registerUsername').value.trim();
        const password = document.getElementById('registerPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        
        registerStudent(username, password, confirmPassword);
        
        if (registerStudent(username, password, confirmPassword)) {
            document.getElementById('registerForm').reset();
        }
    };
    
    // Logout button
    document.getElementById('logoutBtn').onclick = function() {
        attemptLogout();
    };
    
    // Change password navigation
    document.getElementById('changePasswordBtn').onclick = function() {
        showPage('changePasswordPage');
    };
    
    // Change password form
    document.getElementById('changePasswordForm').onsubmit = function(e) {
        e.preventDefault();
        
        const currentPassword = document.getElementById('currentPassword').value;
        const newPassword = document.getElementById('newPassword').value;
        const confirmNewPassword = document.getElementById('confirmNewPassword').value;
        
        if (changeUserPassword(currentPassword, newPassword, confirmNewPassword)) {
            document.getElementById('changePasswordForm').reset();
            if (currentUser.role === 'admin') {
                showPage('adminDashboard');
                renderUsersTable();
            } else {
                showPage('studentWelcome');
            }
        }
    };
    
    // Cancel change password
    document.getElementById('cancelChangePasswordBtn').onclick = function(e) {
        e.preventDefault();
        if (currentUser.role === 'admin') {
            showPage('adminDashboard');
            renderUsersTable();
        } else {
            showPage('studentWelcome');
        }
    };
    
    // Create user modal
    document.getElementById('showCreateUserBtn').onclick = function() {
        document.getElementById('createUserModal').classList.remove('hidden');
    };
    
    document.getElementById('closeCreateUserModal').onclick = function() {
        document.getElementById('createUserModal').classList.add('hidden');
    };
    
    // Create user form
    document.getElementById('createUserForm').onsubmit = function(e) {
        e.preventDefault();
        
        const username = document.getElementById('newUsername').value.trim();
        const password = document.getElementById('newUserPassword').value;
        const role = document.getElementById('newUserRole').value;
        
        if (createNewUser(username, password, role)) {
            document.getElementById('createUserForm').reset();
            document.getElementById('createUserModal').classList.add('hidden');
            renderUsersTable();
        }
    };
    
    // Close modal when clicking outside
    document.getElementById('createUserModal').onclick = function(e) {
        if (e.target === e.currentTarget) {
            e.currentTarget.classList.add('hidden');
        }
    };
    
    // Initialize page
    showPage('loginPage');
    
    console.log('Application initialized successfully');
});