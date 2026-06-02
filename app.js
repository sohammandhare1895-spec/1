// -------------------- GLOBAL STATE & STORAGE --------------------
let currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
let users = JSON.parse(localStorage.getItem('users') || '[]');
let jobs = JSON.parse(localStorage.getItem('jobs') || '[]');
let chats = JSON.parse(localStorage.getItem('chats') || '[]');
let otpStore = {}; // temporary OTP store for simulation

// Helper Functions
function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i> ${message}`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 4000);
}

function saveAllData() {
    localStorage.setItem('users', JSON.stringify(users));
    localStorage.setItem('jobs', JSON.stringify(jobs));
    localStorage.setItem('chats', JSON.stringify(chats));
    if (currentUser) localStorage.setItem('currentUser', JSON.stringify(currentUser));
    else localStorage.removeItem('currentUser');
}

// -------------------- SAMPLE DATA INIT --------------------
if (users.length === 0) {
    users = [
        { id: 1001, fullName: "Rajesh Kumar", phone: "9876543210", email: "rajesh@example.com", password: "123456", location: "Ludhiana, Punjab", userType: "owner", harvestersCount: 4, experienceYears: 12, rating: 4.9, createdAt: new Date().toISOString() },
        { id: 1002, fullName: "Suresh Singh", phone: "9876543211", email: "suresh@example.com", password: "123456", location: "Meerut, UP", userType: "operator", experienceLevel: "expert", harvesterTypes: "Combine, Tractor", dailyRate: 1200, availability: "available", rating: 4.8, totalJobsCompleted: 210, aadhaarVerified: true },
        { id: 1003, fullName: "Amit Sharma", phone: "9876543212", email: "amit@example.com", password: "123456", location: "Karnal, Haryana", userType: "operator", experienceLevel: "intermediate", harvesterTypes: "Tractor", dailyRate: 900, availability: "available", rating: 4.5, totalJobsCompleted: 78 },
        { id: 1004, fullName: "Gurpreet Kaur", phone: "9876543213", email: "gurpreet@example.com", password: "123456", location: "Amritsar, Punjab", userType: "owner", harvestersCount: 2, experienceYears: 6, rating: 4.7 }
    ];
    jobs = [
        { id: 2001, ownerId: 1001, title: "Wheat Harvest - 25 Acres", cropType: "Wheat", landSize: 25, location: "Ludhiana", startDate: "2026-06-15", endDate: "2026-06-20", dailyWage: 1100, status: "pending", description: "Modern harvester needed. Good farmland." },
        { id: 2002, ownerId: 1001, title: "Paddy Harvest", cropType: "Rice", landSize: 40, location: "Ludhiana", startDate: "2026-07-10", endDate: "2026-07-18", dailyWage: 1300, status: "assigned", operatorId: 1002, description: "Wet paddy field experience required." }
    ];
    chats = [{ id: "chat_1001_1002", participants: [1001, 1002], messages: [{ senderId: 1001, text: "Hello, are you available for wheat harvest?", timestamp: Date.now() }] }];
    saveAllData();
}

// -------------------- AUTH & OTP SIMULATION --------------------
function sendOTP(identifier, type) {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    otpStore[identifier] = { otp, expires: Date.now() + 5 * 60 * 1000 };
    console.log(`Demo OTP for ${identifier}: ${otp}`); // In production, replace with actual SMS/Email API
    showToast(`OTP sent to ${identifier} (Demo: ${otp})`, 'success');
    return true;
}

function verifyOTP(identifier, enteredOtp) {
    const record = otpStore[identifier];
    if (record && record.otp === enteredOtp && Date.now() < record.expires) {
        delete otpStore[identifier];
        return true;
    }
    return false;
}

// -------------------- NAVIGATION & UI HELPERS --------------------
function updateNavBasedOnAuth() {
    const navButtons = document.getElementById('navButtons');
    if (!navButtons) return;
    if (currentUser) {
        navButtons.innerHTML = `<span class="greeting">Hi, ${currentUser.fullName.split(' ')[0]}</span> <a href="dashboard.html" class="btn-outline" style="padding:6px 16px">Dashboard</a> <button onclick="logout()" class="btn-outline" style="border-color:var(--danger); color:var(--danger)">Logout</button>`;
    } else {
        navButtons.innerHTML = `<a href="login.html" class="btn-outline">Login</a> <a href="register.html" class="btn-primary">Register</a>`;
    }
}

function logout() { currentUser = null; saveAllData(); updateNavBasedOnAuth(); window.location.href = 'index.html'; showToast('Logged out successfully'); }

window.logout = logout;
window.sendOTP = sendOTP;
window.verifyOTP = verifyOTP;

// -------------------- DASHBOARD RENDER FUNCTIONS (for dynamic pages) --------------------
function renderDashboardStats() {
    if (!currentUser) return;
    const statsContainer = document.querySelector('.stats-dashboard');
    if (!statsContainer) return;
    const userJobs = jobs.filter(j => (currentUser.userType === 'owner' && j.ownerId === currentUser.id) || (currentUser.userType === 'operator' && j.operatorId === currentUser.id));
    const completed = userJobs.filter(j => j.status === 'completed').length;
    const pending = userJobs.filter(j => j.status === 'pending' || j.status === 'assigned').length;
    statsContainer.innerHTML = `
        <div class="stat-dash-card"><div class="stat-dash-icon"><i class="fas fa-briefcase"></i></div><div><h3>Total Jobs</h3><p class="stat-number">${userJobs.length}</p></div></div>
        <div class="stat-dash-card"><div class="stat-dash-icon"><i class="fas fa-check-circle"></i></div><div><h3>Completed</h3><p class="stat-number">${completed}</p></div></div>
        <div class="stat-dash-card"><div class="stat-dash-icon"><i class="fas fa-clock"></i></div><div><h3>Active / Pending</h3><p class="stat-number">${pending}</p></div></div>
        <div class="stat-dash-card"><div class="stat-dash-icon"><i class="fas fa-star"></i></div><div><h3>Your Rating</h3><p class="stat-number">${currentUser.rating || 'New'}</p></div></div>
    `;
}

// load profile data
function loadProfileData() {
    if (!currentUser) return;
    document.getElementById('profileName').value = currentUser.fullName;
    document.getElementById('profilePhone').value = currentUser.phone;
    document.getElementById('profileEmail').value = currentUser.email;
    document.getElementById('profileLocation').value = currentUser.location;
    if (currentUser.userType === 'operator') {
        document.getElementById('opExperience').value = currentUser.experienceLevel || '';
        document.getElementById('opDailyRate').value = currentUser.dailyRate || '';
        document.getElementById('opAvailability').value = currentUser.availability || 'available';
    } else {
        document.getElementById('ownerHarvesters').value = currentUser.harvestersCount || '';
    }
}

// chat functions
function loadChatUsers() {
    if (!currentUser) return;
    const operators = users.filter(u => u.userType === 'operator');
    const chatListDiv = document.querySelector('.chat-users-list');
    if (chatListDiv) {
        chatListDiv.innerHTML = operators.map(op => `<div class="chat-user-item" data-user-id="${op.id}"><img src="https://randomuser.me/api/portraits/men/${op.id % 60}.jpg" width="40"> <div><strong>${op.fullName}</strong><p>${op.location}</p></div></div>`).join('');
    }
}

// initial calls on pages
document.addEventListener('DOMContentLoaded', () => {
    updateNavBasedOnAuth();
    if (window.location.pathname.includes('dashboard.html')) renderDashboardStats();
    if (window.location.pathname.includes('profile.html')) loadProfileData();
    if (window.location.pathname.includes('chat.html')) loadChatUsers();
    
    // Counter animations
    const counters = document.querySelectorAll('.counter');
    counters.forEach(counter => {
        const target = +counter.getAttribute('data-target');
        const updateCount = () => { const current = +counter.innerText; const increment = target / 50; if (current < target) { counter.innerText = Math.ceil(current + increment); setTimeout(updateCount, 20); } else counter.innerText = target; };
        updateCount();
    });
});