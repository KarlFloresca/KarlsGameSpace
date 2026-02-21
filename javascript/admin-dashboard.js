// Admin Dashboard JavaScript
const ACCESS_CODE = 'smackattack';
const CODE_STORAGE_KEY = 'admin_access_code';
const AUTH_STORAGE_KEY = 'admin_authenticated';

// DOM Elements
const accessModal = document.getElementById('accessModal');
const dashboardContainer = document.getElementById('dashboardContainer');
const accessCodeInput = document.getElementById('accessCode');
const submitCodeBtn = document.getElementById('submitCode');
const errorMessage = document.getElementById('errorMessage');
const logoutBtn = document.getElementById('logoutBtn');

// Navigation
const navItems = document.querySelectorAll('.nav-item');
const contentSections = document.querySelectorAll('.content-section');
const sectionTitle = document.getElementById('sectionTitle');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    checkAuthentication();
    setupEventListeners();
});

// Check if user is authenticated
function checkAuthentication() {
    const isAuthenticated = sessionStorage.getItem(AUTH_STORAGE_KEY);
    
    if (isAuthenticated === 'true') {
        showDashboard();
    } else {
        showAccessModal();
    }
}

// Show access modal
function showAccessModal() {
    accessModal.style.display = 'flex';
    dashboardContainer.style.display = 'none';
    accessCodeInput.focus();
}

// Show dashboard
function showDashboard() {
    accessModal.style.display = 'none';
    dashboardContainer.style.display = 'flex';
    loadDashboardData();
}

// Setup event listeners
function setupEventListeners() {
    // Access code submission
    submitCodeBtn.addEventListener('click', handleAccessCodeSubmit);
    accessCodeInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleAccessCodeSubmit();
        }
    });

    // Logout
    logoutBtn.addEventListener('click', handleLogout);

    // Navigation
    navItems.forEach(item => {
        item.addEventListener('click', handleNavigation);
    });

    // Project management
    document.getElementById('addProjectBtn').addEventListener('click', () => openProjectModal());
    document.getElementById('closeProjectModal').addEventListener('click', closeProjectModal);
    document.getElementById('cancelProjectBtn').addEventListener('click', closeProjectModal);
    document.getElementById('projectForm').addEventListener('submit', handleProjectSubmit);

    // Image upload handlers
    const imageFileInput = document.getElementById('projectImageFile');
    const imageUrlInput = document.getElementById('projectImage');
    
    imageFileInput.addEventListener('change', handleImageFileUpload);
    imageUrlInput.addEventListener('input', handleImageUrlInput);

    // Request management
    document.getElementById('closeRequestModal').addEventListener('click', closeRequestModal);
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', handleRequestFilter);
    });

    // Settings
    document.getElementById('changeCodeBtn').addEventListener('click', handleChangeCode);
}

// Handle access code submission
function handleAccessCodeSubmit() {
    const code = accessCodeInput.value.trim();
    const storedCode = localStorage.getItem(CODE_STORAGE_KEY) || ACCESS_CODE;

    if (code === storedCode) {
        sessionStorage.setItem(AUTH_STORAGE_KEY, 'true');
        errorMessage.textContent = '';
        accessCodeInput.value = '';
        showDashboard();
    } else {
        errorMessage.textContent = 'Invalid access code. Please try again.';
        accessCodeInput.value = '';
        accessCodeInput.focus();
    }
}

// Handle logout
function handleLogout() {
    sessionStorage.removeItem(AUTH_STORAGE_KEY);
    showAccessModal();
}

// Handle navigation
function handleNavigation(e) {
    e.preventDefault();
    const targetSection = this.dataset.section;

    // Update active nav item
    navItems.forEach(item => item.classList.remove('active'));
    this.classList.add('active');

    // Show corresponding section
    contentSections.forEach(section => section.classList.remove('active'));
    document.getElementById(`${targetSection}-section`).classList.add('active');

    // Update section title
    const titles = {
        'overview': 'Dashboard Overview',
        'projects': 'Manage Projects',
        'requests': 'Manage Requests',
        'settings': 'Settings'
    };
    sectionTitle.textContent = titles[targetSection];
}

// Load dashboard data
function loadDashboardData() {
    loadStats();
    loadProjects();
    loadRequests();
    loadCalendar();
}

// Load statistics
async function loadStats() {
    try {
        // Load actual data from database
        const projectStats = await Database.projects.getStats();
        const requestStats = await Database.requests.getStats();

        if (projectStats.success && requestStats.success) {
            document.getElementById('totalProjects').textContent = projectStats.data.total;
            document.getElementById('totalRequests').textContent = requestStats.data.total;
            document.getElementById('pendingRequests').textContent = requestStats.data.pending;
            document.getElementById('featuredProjects').textContent = projectStats.data.featured;
        } else {
            console.error('Error loading stats:', projectStats.error, requestStats.error);
            // Show default values on error
            document.getElementById('totalProjects').textContent = '0';
            document.getElementById('totalRequests').textContent = '0';
            document.getElementById('pendingRequests').textContent = '0';
            document.getElementById('featuredProjects').textContent = '0';
        }
    } catch (error) {
        console.error('Error loading stats:', error);
    }

    loadRecentActivity();
}

// Load recent activity - Show incomplete projects
async function loadRecentActivity() {
    const activityList = document.getElementById('activityList');
    
    try {
        // Get incomplete projects (in-progress and planned)
        const result = await Database.projects.getAll();
        
        if (!result.success) {
            throw new Error(result.error);
        }
        
        const incompleteProjects = result.data
            .filter(project => project.status === 'in-progress' || project.status === 'planned')
            .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
            .slice(0, 5); // Show only 5 most recent

        if (incompleteProjects.length === 0) {
            activityList.innerHTML = '<p class="no-data">No incomplete projects</p>';
            return;
        }

        activityList.innerHTML = incompleteProjects.map(project => {
            const statusIcon = project.status === 'in-progress' ? '🔨' : '📋';
            const statusText = project.status === 'in-progress' ? 'In Progress' : 'Planned';
            const timeAgo = getTimeAgo(project.created_at);
            
            return `
                <div class="activity-item">
                    <strong>${statusIcon} ${project.title}</strong>
                    <p>Status: ${statusText} • ${timeAgo}</p>
                </div>
            `;
        }).join('');
    } catch (error) {
        console.error('Error loading recent activity:', error);
        activityList.innerHTML = '<p class="no-data">Error loading activity</p>';
    }
}

// Helper function to calculate time ago
function getTimeAgo(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);
    
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`;
    if (seconds < 2592000) return `${Math.floor(seconds / 604800)} weeks ago`;
    return `${Math.floor(seconds / 2592000)} months ago`;
}

// Load projects
async function loadProjects() {
    const tableBody = document.getElementById('projectsTableBody');
    
    try {
        // Load actual data from database
        const result = await Database.projects.getAll();

        if (!result.success) {
            throw new Error(result.error);
        }

        const projects = result.data;

        if (projects.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="7" class="no-data">No projects found</td></tr>';
            return;
        }

        tableBody.innerHTML = projects.map(project => `
            <tr>
                <td>${project.id}</td>
                <td>${project.title}</td>
                <td><span class="status-badge status-${project.status}">${formatStatus(project.status)}</span></td>
                <td>${project.featured ? '⭐ Yes' : 'No'}</td>
                <td>${project.technologies || 'N/A'}</td>
                <td>${formatDate(project.created_at)}</td>
                <td>
                    <button class="action-btn btn-edit" onclick="editProject(${project.id})">Edit</button>
                    <button class="action-btn btn-delete" onclick="deleteProject(${project.id})">Delete</button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading projects:', error);
        tableBody.innerHTML = '<tr><td colspan="7" class="no-data">Error loading projects</td></tr>';
    }
}

// Load requests
async function loadRequests(filter = 'all') {
    const tableBody = document.getElementById('requestsTableBody');
    
    try {
        // Load actual data from database
        const options = filter !== 'all' ? { status: filter } : {};
        const result = await Database.requests.getAll(options);

        if (!result.success) {
            throw new Error(result.error);
        }

        const requests = result.data;

        if (requests.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="10" class="no-data">No requests found</td></tr>';
            return;
        }

        tableBody.innerHTML = requests.map(request => `
            <tr>
                <td>${request.id}</td>
                <td>${request.name}</td>
                <td>${request.email}</td>
                <td>${formatStatus(request.request_type)}</td>
                <td>${request.deadline ? formatDate(request.deadline) : 'N/A'}</td>
                <td>${request.offered_price ? '$' + parseFloat(request.offered_price).toFixed(2) : 'N/A'}</td>
                <td><span class="status-badge status-${request.status}">${formatStatus(request.status)}</span></td>
                <td class="priority-${request.priority}">● ${formatStatus(request.priority)}</td>
                <td>${formatDate(request.created_at)}</td>
                <td>
                    <button class="action-btn btn-view" onclick="viewRequest(${request.id})">View</button>
                    <button class="action-btn btn-delete" onclick="deleteRequest(${request.id})">Delete</button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading requests:', error);
        tableBody.innerHTML = '<tr><td colspan="8" class="no-data">Error loading requests</td></tr>';
    }
}

// Handle request filter
function handleRequestFilter(e) {
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    this.classList.add('active');
    
    const filter = this.dataset.filter;
    loadRequests(filter);
}

// Project Modal functions
let currentProjectId = null;

function openProjectModal(projectId = null) {
    currentProjectId = projectId;
    const modal = document.getElementById('projectModal');
    const title = document.getElementById('projectModalTitle');
    
    if (projectId) {
        title.textContent = 'Edit Project';
        // Load project data - replace with actual database call
        // For now, just open empty
    } else {
        title.textContent = 'Add Project';
        document.getElementById('projectForm').reset();
    }
    
    modal.classList.add('active');
}

function closeProjectModal() {
    document.getElementById('projectModal').classList.remove('active');
    document.getElementById('projectForm').reset();
    clearImagePreview();
    currentProjectId = null;
}

// Image Upload Handlers
async function handleImageFileUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
        alert('Image size must be less than 5MB');
        return;
    }

    // Show loading state
    const preview = document.getElementById('imagePreview');
    preview.innerHTML = '<i class="fas fa-spinner fa-spin" style="font-size: 3rem;"></i><p>Uploading...</p>';

    try {
        // Upload to Supabase Storage
        const imageUrl = await uploadImageToStorage(file);
        
        // Update preview and input
        updateImagePreview(imageUrl);
        document.getElementById('projectImage').value = imageUrl;
        
        alert('Image uploaded successfully!');
    } catch (error) {
        console.error('Upload error:', error);
        alert('Failed to upload image: ' + error.message);
        clearImagePreview();
    }
}

async function uploadImageToStorage(file) {
    const supabase = getSupabaseClient();
    
    // Generate unique filename
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    const fileExt = file.name.split('.').pop();
    const fileName = `${timestamp}_${randomString}.${fileExt}`;

    // Upload file to Supabase Storage bucket 'projects'
    const { data, error } = await supabase.storage
        .from('projects')
        .upload(fileName, file, {
            cacheControl: '3600',
            upsert: false
        });

    if (error) {
        throw new Error(error.message);
    }

    // Get public URL
    const { data: urlData } = supabase.storage
        .from('projects')
        .getPublicUrl(fileName);

    return urlData.publicUrl;
}

function handleImageUrlInput(e) {
    const url = e.target.value.trim();
    if (url) {
        updateImagePreview(url);
    } else {
        clearImagePreview();
    }
}

function updateImagePreview(imageUrl) {
    const preview = document.getElementById('imagePreview');
    preview.classList.add('has-image');
    
    // Remove existing image if any
    const existingImg = preview.querySelector('img');
    if (existingImg) {
        existingImg.remove();
    }
    
    // Add new image
    const img = document.createElement('img');
    img.src = imageUrl;
    img.onerror = function() {
        clearImagePreview();
        alert('Failed to load image. Please check the URL or try a different image.');
    };
    preview.appendChild(img);
}

function clearImagePreview() {
    const preview = document.getElementById('imagePreview');
    preview.classList.remove('has-image');
    
    const existingImg = preview.querySelector('img');
    if (existingImg) {
        existingImg.remove();
    }
    
    // Restore placeholder
    preview.innerHTML = '<i class="fas fa-image"></i><p>No image selected</p>';
    
    document.getElementById('projectImageFile').value = '';
}

async function handleProjectSubmit(e) {
    e.preventDefault();
    
    const projectData = {
        title: document.getElementById('projectTitle').value,
        description: document.getElementById('projectDescription').value,
        image_url: document.getElementById('projectImage').value,
        project_url: document.getElementById('projectUrl').value,
        technologies: document.getElementById('projectTech').value,
        status: document.getElementById('projectStatus').value,
        featured: document.getElementById('projectFeatured').checked
    };

    try {
        let result;
        if (currentProjectId) {
            result = await Database.projects.update(currentProjectId, projectData);
        } else {
            result = await Database.projects.create(projectData);
        }

        if (result.success) {
            closeProjectModal();
            loadProjects();
            loadStats();
            alert(currentProjectId ? 'Project updated successfully!' : 'Project added successfully!');
        } else {
            throw new Error(result.error);
        }
    } catch (error) {
        console.error('Error saving project:', error);
        alert('Error saving project: ' + error.message);
    }
}

async function editProject(id) {
    currentProjectId = id;
    
    try {
        // Load project data from database
        const result = await Database.projects.getById(id);
        
        if (!result.success) {
            throw new Error(result.error);
        }
        
        const project = result.data;
        
        // Populate form with project data
        document.getElementById('projectTitle').value = project.title;
        document.getElementById('projectDescription').value = project.description || '';
        document.getElementById('projectImage').value = project.image_url || '';
        document.getElementById('projectUrl').value = project.project_url || '';
        document.getElementById('projectTech').value = project.technologies || '';
        document.getElementById('projectStatus').value = project.status;
        document.getElementById('projectFeatured').checked = project.featured;
        
        // Load image preview if image exists
        if (project.image_url) {
            updateImagePreview(project.image_url);
        }
        
        // Open modal
        const modal = document.getElementById('projectModal');
        const title = document.getElementById('projectModalTitle');
        title.textContent = 'Edit Project';
        modal.classList.add('active');
    } catch (error) {
        console.error('Error loading project:', error);
        alert('Error loading project: ' + error.message);
    }
}

async function deleteProject(id) {
    if (confirm('Are you sure you want to delete this project?')) {
        try {
            const result = await Database.projects.delete(id);
            
            if (result.success) {
                loadProjects();
                loadStats();
                alert('Project deleted successfully!');
            } else {
                throw new Error(result.error);
            }
        } catch (error) {
            console.error('Error deleting project:', error);
            alert('Error deleting project: ' + error.message);
        }
    }
}

// Request Modal functions
async function viewRequest(id) {
    const modal = document.getElementById('requestModal');
    const detailsDiv = document.getElementById('requestDetails');
    
    try {
        // Load actual data from database
        const result = await Database.requests.getById(id);
        
        if (!result.success) {
            throw new Error(result.error);
        }
        
        const request = result.data;

        detailsDiv.innerHTML = `
            <div class="detail-row">
                <strong>Name:</strong>
                <p>${request.name}</p>
            </div>
            <div class="detail-row">
                <strong>Email:</strong>
                <p>${request.email}</p>
            </div>
            <div class="detail-row">
                <strong>Subject:</strong>
                <p>${request.subject || 'N/A'}</p>
            </div>
            <div class="detail-row">
                <strong>Type:</strong>
                <p>${formatStatus(request.request_type)}</p>
            </div>
            <div class="detail-row">
                <strong>Priority:</strong>
                <p class="priority-${request.priority}">${formatStatus(request.priority)}</p>
            </div>
            <div class="detail-row">
                <strong>Deadline:</strong>
                <p>${request.deadline ? formatDate(request.deadline) : 'Not specified'}</p>
            </div>
            <div class="detail-row">
                <strong>Offered Price:</strong>
                <p>${request.offered_price ? '$' + parseFloat(request.offered_price).toFixed(2) : 'Not specified'}</p>
            </div>
            <div class="detail-row">
                <strong>Submitted:</strong>
                <p>${formatDate(request.created_at)}</p>
            </div>
            <div class="detail-row">
                <strong>Message:</strong>
                <p>${request.message}</p>
            </div>
        `;

        document.getElementById('requestStatusUpdate').value = request.status;
        modal.classList.add('active');
        
        // Store current request ID and status for updates
        modal.dataset.requestId = id;
        modal.dataset.previousStatus = request.status;
    } catch (error) {
        console.error('Error loading request:', error);
        alert('Error loading request details: ' + error.message);
    }
}

function closeRequestModal() {
    document.getElementById('requestModal').classList.remove('active');
}

// Update request status
async function updateRequestStatus() {
    const modal = document.getElementById('requestModal');
    const requestId = parseInt(modal.dataset.requestId);
    const newStatus = document.getElementById('requestStatusUpdate').value;
    const previousStatus = modal.dataset.previousStatus;
    
    try {
        const result = await Database.requests.update(requestId, { status: newStatus });
        
        if (result.success) {
            const requestData = await Database.requests.getById(requestId);
            
            if (newStatus === 'approved' && previousStatus !== 'approved') {
                if (requestData.success) {
                    const emailResult = await EmailService.sendApprovalEmail(requestData.data);
                    
                    if (emailResult.success) {
                        alert('Request approved successfully!\n\n✅ Approval email has been sent to ' + requestData.data.email);
                    } else {
                        alert('Request status updated, but email failed to send.\nPlease contact the client manually.\n\nError: ' + emailResult.error);
                    }
                } else {
                    alert('Request status updated successfully!');
                }
            } else if (newStatus === 'under-negotiation' && previousStatus !== 'under-negotiation') {
                if (requestData.success) {
                    const emailResult = await EmailService.sendNegotiationEmail(requestData.data);
                    
                    if (emailResult.success) {
                        alert('Request moved to Under Negotiation!\n\n🔍 Negotiation email has been sent to ' + requestData.data.email);
                    } else {
                        alert('Request status updated, but email failed to send.\nPlease contact the client manually.\n\nError: ' + emailResult.error);
                    }
                } else {
                    alert('Request status updated successfully!');
                }
            } else if (newStatus === 'rejected' && previousStatus !== 'rejected') {
                if (requestData.success) {
                    const emailResult = await EmailService.sendRejectedEmail(requestData.data);
                    
                    if (emailResult.success) {
                        alert('Request rejected.\n\n📧 Polite rejection email has been sent to ' + requestData.data.email);
                    } else {
                        alert('Request status updated, but email failed to send.\nPlease contact the client manually.\n\nError: ' + emailResult.error);
                    }
                } else {
                    alert('Request status updated successfully!');
                }
            } else {
                alert('Request status updated successfully!');
            }
            
            closeRequestModal();
            loadRequests();
            loadStats();
            loadCalendar(); // Refresh calendar if approved
        } else {
            throw new Error(result.error);
        }
    } catch (error) {
        console.error('Error updating request:', error);
        alert('Error updating request: ' + error.message);
    }
}

// Delete request from modal
async function deleteRequestFromModal() {
    const modal = document.getElementById('requestModal');
    const requestId = parseInt(modal.dataset.requestId);
    
    if (confirm('Are you sure you want to delete this request?')) {
        try {
            const result = await Database.requests.delete(requestId);
            
            if (result.success) {
                alert('Request deleted successfully!');
                closeRequestModal();
                loadRequests();
                loadStats();
            } else {
                throw new Error(result.error);
            }
        } catch (error) {
            console.error('Error deleting request:', error);
            alert('Error deleting request: ' + error.message);
        }
    }
}

async function deleteRequest(id) {
    if (confirm('Are you sure you want to delete this request?')) {
        try {
            const result = await Database.requests.delete(id);
            
            if (result.success) {
                loadRequests();
                loadStats();
                alert('Request deleted successfully!');
            } else {
                throw new Error(result.error);
            }
        } catch (error) {
            console.error('Error deleting request:', error);
            alert('Error deleting request: ' + error.message);
        }
    }
}

// Settings functions
function handleChangeCode() {
    const currentCode = document.getElementById('currentCode').value;
    const newCode = document.getElementById('newCode').value;
    const confirmCode = document.getElementById('confirmCode').value;

    const storedCode = localStorage.getItem(CODE_STORAGE_KEY) || ACCESS_CODE;

    if (!currentCode || !newCode || !confirmCode) {
        alert('Please fill in all fields');
        return;
    }

    if (currentCode !== storedCode) {
        alert('Current code is incorrect');
        return;
    }

    if (newCode !== confirmCode) {
        alert('New codes do not match');
        return;
    }

    if (newCode.length < 6) {
        alert('New code must be at least 6 characters long');
        return;
    }

    localStorage.setItem(CODE_STORAGE_KEY, newCode);
    alert('Access code updated successfully!');
    
    // Clear form
    document.getElementById('currentCode').value = '';
    document.getElementById('newCode').value = '';
    document.getElementById('confirmCode').value = '';
}

// Calendar functionality
let currentCalendarDate = new Date();

async function loadCalendar() {
    await renderCalendar(currentCalendarDate);
    
    document.getElementById('prevMonth').addEventListener('click', () => {
        currentCalendarDate.setMonth(currentCalendarDate.getMonth() - 1);
        renderCalendar(currentCalendarDate);
    });
    
    document.getElementById('nextMonth').addEventListener('click', () => {
        currentCalendarDate.setMonth(currentCalendarDate.getMonth() + 1);
        renderCalendar(currentCalendarDate);
    });
}

async function renderCalendar(date) {
    const year = date.getFullYear();
    const month = date.getMonth();
    
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                        'July', 'August', 'September', 'October', 'November', 'December'];
    document.getElementById('currentMonth').textContent = `${monthNames[month]} ${year}`;
    
    const approvedResult = await Database.requests.getAll({ status: 'approved' });
    const approvedRequests = approvedResult.success ? approvedResult.data : [];
    
    const calendarGrid = document.getElementById('calendarGrid');
    calendarGrid.innerHTML = '';
    
    const dayHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    dayHeaders.forEach(day => {
        const header = document.createElement('div');
        header.className = 'calendar-day-header';
        header.textContent = day;
        calendarGrid.appendChild(header);
    });
    
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();
    
    for (let i = firstDay - 1; i >= 0; i--) {
        const dayDiv = createCalendarDay(daysInPrevMonth - i, true, null, null);
        calendarGrid.appendChild(dayDiv);
    }
    
    const today = new Date();
    for (let day = 1; day <= daysInMonth; day++) {
        const currentDate = new Date(year, month, day);
        const isToday = currentDate.toDateString() === today.toDateString();
        
        const requestsOnThisDay = approvedRequests.filter(req => {
            const createdDate = new Date(req.created_at);
            return createdDate.getDate() === day && 
                   createdDate.getMonth() === month && 
                   createdDate.getFullYear() === year;
        });
        
        const deadlinesOnThisDay = approvedRequests.filter(req => {
            if (!req.deadline) return false;
            const deadlineDate = new Date(req.deadline);
            return deadlineDate.getDate() === day && 
                   deadlineDate.getMonth() === month && 
                   deadlineDate.getFullYear() === year;
        });
        
        const dayDiv = createCalendarDay(day, false, requestsOnThisDay, deadlinesOnThisDay);
        if (isToday) {
            dayDiv.classList.add('today');
        }
        calendarGrid.appendChild(dayDiv);
    }
    
    const totalCells = firstDay + daysInMonth;
    const remainingCells = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
    for (let i = 1; i <= remainingCells; i++) {
        const dayDiv = createCalendarDay(i, true, null, null);
        calendarGrid.appendChild(dayDiv);
    }
}

function createCalendarDay(day, isOtherMonth, requests, deadlines) {
    const dayDiv = document.createElement('div');
    dayDiv.className = 'calendar-day';
    
    if (isOtherMonth) {
        dayDiv.classList.add('other-month');
    }
    
    const dayNumber = document.createElement('span');
    dayNumber.className = 'calendar-day-number';
    dayNumber.textContent = day;
    dayDiv.appendChild(dayNumber);
    
    if (!isOtherMonth && requests && deadlines) {
        if (deadlines.length > 0) {
            dayDiv.classList.add('has-deadline');
            dayDiv.title = `${deadlines.length} deadline(s) on this day`;
            
            dayDiv.addEventListener('click', () => {
                showDayDetails(day, deadlines, 'deadline');
            });
        } else if (requests.length > 0) {
            dayDiv.classList.add('has-request');
            dayDiv.title = `${requests.length} approved request(s) on this day`;
            
            dayDiv.addEventListener('click', () => {
                showDayDetails(day, requests, 'request');
            });
        }
        
        if (requests.length > 0 || deadlines.length > 0) {
            const dot = document.createElement('span');
            dot.className = 'calendar-day-dot';
            dayDiv.appendChild(dot);
        }
    }
    
    return dayDiv;
}

function showDayDetails(day, items, type) {
    const title = type === 'deadline' ? 'Deadlines' : 'Approved Requests';
    const details = items.map(item => {
        return `• ${item.name} - ${item.subject || 'No subject'}${item.offered_price ? ' ($' + parseFloat(item.offered_price).toFixed(2) + ')' : ''}`;
    }).join('\n');
    
    alert(`${title} on Day ${day}:\n\n${details}`);
}

// Utility functions
function formatStatus(status) {
    return status.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}
