// Sample user data structure
const defaultUser = {
    surname: "Doe",
    name: "John",
    email: "john.doe@example.com",
    cellphone: "+27 12 345 6789",
    province: "Gauteng"
};

// Load user data from localStorage or use default
let user = JSON.parse(localStorage.getItem("currentUser")) || defaultUser;

// DOM Elements
const profileImage = document.getElementById('profileImage');
const fileUpload = document.getElementById('fileUpload');
const editBtn = document.getElementById('editBtn');
const cancelBtn = document.getElementById('cancelBtn');
const form = document.getElementById('profileForm');
const fields = ['surname', 'name', 'email', 'cellphone', 'province'];
let isEditing = false;

// Initialize the application
function init() {
    loadProfile();
    setupEventListeners();
    
    // If no user in localStorage, save the default
    if (!localStorage.getItem("currentUser")) {
        saveUserData();
    }
}

// Load profile data into form
function loadProfile() {
    if (user) {
        document.getElementById('surname').value = user.surname || '';
        document.getElementById('name').value = user.name || '';
        document.getElementById('email').value = user.email || '';
        document.getElementById('cellphone').value = user.cellphone || '';
        
        const provinceSelect = document.getElementById('province');
        if (user.province) {
            provinceSelect.value = user.province;
        }
        
        // Load profile image if exists
        if (user.profileImage) {
            profileImage.src = user.profileImage;
        }
    }
}

// Set up all event listeners
function setupEventListeners() {
    // Profile image upload
    fileUpload.addEventListener('change', handleImageUpload);
    
    // Edit/Save button
    editBtn.addEventListener('click', toggleEditMode);
    
    // Cancel button
    cancelBtn.addEventListener('click', cancelEdit);
    
    // Form submission prevention
    form.addEventListener('submit', (e) => e.preventDefault());
    
    // Save on Enter key in edit mode
    form.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && isEditing) {
            e.preventDefault();
            saveProfile();
        }
    });
    
    // Save changes when clicking outside while editing — ignore clicks on upload area
    document.addEventListener('click', (e) => {
        if (!isEditing) return;

        const target = e.target;

        // If click is inside the form, on the edit or cancel button, or inside the upload area, do nothing
        if (form.contains(target) || target === editBtn || target === cancelBtn || target.closest && target.closest('.image-upload')) {
            return;
        }

        // Otherwise save the profile
        saveProfile();
    });
}

// Handle profile image upload
function handleImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
        showMessage('Please select an image file', 'error');
        return;
    }
    
    if (file.size > 5 * 1024 * 1024) { // 5MB limit
        showMessage('Image size should be less than 5MB', 'error');
        return;
    }
    
    const reader = new FileReader();
    
    reader.onload = function(e) {
        profileImage.src = e.target.result;
        
        // Save image data to user object
        user.profileImage = e.target.result;
        saveUserData();
        
        showMessage('Profile picture updated successfully!', 'success');
    };
    
    reader.onerror = function() {
        showMessage('Error reading image file', 'error');
    };
    
    reader.readAsDataURL(file);
}

// Toggle between edit and view modes
function toggleEditMode() {
    if (!isEditing) {
        // Enter edit mode
        enableEditing();
        isEditing = true;
        editBtn.textContent = 'Save Changes';
        cancelBtn.style.display = 'block';
        editBtn.classList.remove('edit-btn');
        editBtn.classList.add('save-btn');
    } else {
        // Save changes and exit edit mode
        saveProfile();
    }
}

// Enable editing of form fields
function enableEditing() {
    fields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field.tagName === 'SELECT') {
            field.disabled = false;
        } else {
            field.readOnly = false;
        }
        field.classList.add('editing');
    });
}

// Disable editing of form fields
function disableEditing() {
    fields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field.tagName === 'SELECT') {
            field.disabled = true;
        } else {
            field.readOnly = true;
        }
        field.classList.remove('editing');
    });
}

// Save profile changes
function saveProfile() {
    // Validate form data
    if (!validateForm()) {
        return;
    }
    
    // Update user object
    user = {
        ...user,
        surname: document.getElementById('surname').value.trim(),
        name: document.getElementById('name').value.trim(),
        email: document.getElementById('email').value.trim(),
        cellphone: document.getElementById('cellphone').value.trim(),
        province: document.getElementById('province').value
    };
    
    // Save to localStorage
    saveUserData();
    
    // Exit edit mode
    disableEditing();
    isEditing = false;
    editBtn.textContent = 'Edit Profile';
    cancelBtn.style.display = 'none';
    editBtn.classList.remove('save-btn');
    editBtn.classList.add('edit-btn');
    
    showMessage('Profile updated successfully!', 'success');
}

// Cancel edit mode
function cancelEdit() {
    // Restore original values
    loadProfile();
    
    // Exit edit mode
    disableEditing();
    isEditing = false;
    editBtn.textContent = 'Edit Profile';
    cancelBtn.style.display = 'none';
    editBtn.classList.remove('save-btn');
    editBtn.classList.add('edit-btn');
    
    showMessage('Changes discarded', 'info');
}

// Validate form data
function validateForm() {
    const surname = document.getElementById('surname').value.trim();
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const cellphone = document.getElementById('cellphone').value.trim();
    
    if (!surname || !name || !email || !cellphone) {
        showMessage('All fields are required', 'error');
        return false;
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showMessage('Please enter a valid email address', 'error');
        return false;
    }
    
    // Phone number validation (basic)
    const phoneRegex = /^[\d\s+\-()]+$/;
    if (!phoneRegex.test(cellphone)) {
        showMessage('Please enter a valid phone number', 'error');
        return false;
    }
    
    return true;
}

// Save user data to localStorage
function saveUserData() {
    localStorage.setItem("currentUser", JSON.stringify(user));
    
    // Update in users array
    const users = JSON.parse(localStorage.getItem("users")) || [];
    const userIndex = users.findIndex(u => u.email === user.email);
    if (userIndex !== -1) {
        users[userIndex] = user;
    } else {
        users.push(user);
    }
    localStorage.setItem("users", JSON.stringify(users));
}

// Show notification message
function showMessage(message, type = 'info') {
    // Remove existing message
    const existingMessage = document.querySelector('.success-message');
    if (existingMessage) {
        existingMessage.remove();
    }
    
    // Create new message element
    const messageDiv = document.createElement('div');
    messageDiv.className = `success-message ${type}`;
    messageDiv.textContent = message;
    messageDiv.style.background = type === 'success' ? '#4CAF50' : 
                                  type === 'error' ? '#f44336' : '#2196F3';
    
    document.body.appendChild(messageDiv);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.remove();
        }
    }, 3000);
}

// Additional CSS for editing mode
const style = document.createElement('style');
style.textContent = `
    .editing {
        background: white !important;
        border-color: #667eea !important;
        box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.2) !important;
    }
    
    .save-btn {
        background: linear-gradient(to right, #4CAF50, #45a049) !important;
    }
    
    .save-btn:hover {
        box-shadow: 0 5px 15px rgba(76, 175, 80, 0.4) !important;
    }
`;
document.head.appendChild(style);

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', init);