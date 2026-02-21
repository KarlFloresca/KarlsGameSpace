// Import the centralized database module
// Note: This assumes database.js is loaded before commission.js in your HTML

// State
let currentUser = null;

// DOM Elements
const navLinks = document.querySelectorAll('.nav-link');
const tabContents = document.querySelectorAll('.tab-content');
const authButtons = document.getElementById('authButtons');
const userMenu = document.getElementById('userMenu');
const userName = document.getElementById('userName');

// Modals
const loginModal = document.getElementById('loginModal');
const signupModal = document.getElementById('signupModal');
const commissionModal = document.getElementById('commissionModal');

// Buttons
const btnLogin = document.getElementById('btnLogin');
const btnSignup = document.getElementById('btnSignup');
const btnLogout = document.getElementById('btnLogout');
const btnNewCommission = document.getElementById('btnNewCommission');
const btnLoginPrompt = document.getElementById('btnLoginPrompt');
const ctaGetStarted = document.getElementById('ctaGetStarted');

// Close buttons
const closeLogin = document.getElementById('closeLogin');
const closeSignup = document.getElementById('closeSignup');
const closeCommission = document.getElementById('closeCommission');

// Switch links
const switchToSignup = document.getElementById('switchToSignup');
const switchToLogin = document.getElementById('switchToLogin');

// Forms
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const commissionForm = document.getElementById('commissionForm');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    setupEventListeners();
});

// Setup Event Listeners
function setupEventListeners() {
    // Keyboard Shortcut for Admin Access (Ctrl+K)
    document.addEventListener('keydown', (e) => {
        // Check if Ctrl+K is pressed (or Cmd+K on Mac)
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault(); // Prevent default browser behavior
            
            // Check if user is logged in and is admin
            if (currentUser && currentUser.role === 'admin') {
                switchTab('admin');
            } else if (!currentUser) {
                alert('Please login as admin to access the admin dashboard.');
            } else {
                alert('Access denied. Admin privileges required.');
            }
        }

        // Keyboard Shortcut for Developer Profile (Ctrl+D)
        if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
            e.preventDefault(); // Prevent default browser behavior
            
            // Check if user is logged in and is a developer
            if (currentUser && (currentUser.role === 'developer' || (currentUser.specialties && currentUser.specialties.length > 0))) {
                switchTab('profile');
            } else if (!currentUser) {
                alert('Please login as a developer to access your profile.');
            } else {
                alert('You need to be an approved developer to access this page. Apply in the "Apply as Dev" tab.');
            }
        }
    });

    // Navigation
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const tab = link.dataset.tab;
            switchTab(tab);
        });
    });

    // Auth buttons
    btnLogin.addEventListener('click', () => openModal(loginModal));
    btnSignup.addEventListener('click', () => openModal(signupModal));
    btnLogout.addEventListener('click', logout);
    btnLoginPrompt.addEventListener('click', () => openModal(loginModal));
    ctaGetStarted.addEventListener('click', () => {
        if (currentUser) {
            switchTab('commissions');
        } else {
            openModal(signupModal);
        }
    });

    // Modal close
    closeLogin.addEventListener('click', () => closeModal(loginModal));
    closeSignup.addEventListener('click', () => closeModal(signupModal));
    closeCommission.addEventListener('click', () => closeModal(commissionModal));

    // Switch between login/signup
    switchToSignup.addEventListener('click', (e) => {
        e.preventDefault();
        closeModal(loginModal);
        openModal(signupModal);
    });

    switchToLogin.addEventListener('click', (e) => {
        e.preventDefault();
        closeModal(signupModal);
        openModal(loginModal);
    });

    // Forms
    loginForm.addEventListener('submit', handleLogin);
    signupForm.addEventListener('submit', handleSignup);
    commissionForm.addEventListener('submit', handleCommissionSubmit);

    // New commission button
    btnNewCommission.addEventListener('click', () => {
        if (currentUser) {
            openModal(commissionModal);
        } else {
            openModal(loginModal);
        }
    });

    // Close modal on outside click
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            closeModal(e.target);
        }
    });
}

// Tab Switching
function switchTab(tabName) {
    navLinks.forEach(link => link.classList.remove('active'));
    tabContents.forEach(content => content.classList.remove('active'));

    const activeLink = document.querySelector(`[data-tab="${tabName}"]`);
    const activeContent = document.getElementById(`${tabName}Section`);

    if (activeLink) activeLink.classList.add('active');
    if (activeContent) activeContent.classList.add('active');

    if (tabName === 'commissions' && currentUser) {
        loadCommissions();
    }

    if (tabName === 'admin' && currentUser && currentUser.role === 'admin') {
        loadAdminDashboard();
    }

    if (tabName === 'profile' && currentUser) {
        loadProfilePage();
    }
}

// Modal Functions
function openModal(modal) {
    modal.classList.add('active');
}

function closeModal(modal) {
    modal.classList.remove('active');
}

// Check Authentication
async function checkAuth() {
    const storedUser = localStorage.getItem('commissionUser');
    if (storedUser) {
        currentUser = JSON.parse(storedUser);
        updateUIForAuth();
    }
}

// Update UI based on auth state
function updateUIForAuth() {
    if (currentUser) {
        authButtons.style.display = 'none';
        userMenu.style.display = 'flex';
        userName.textContent = currentUser.full_name || currentUser.username;
        
        document.getElementById('authRequired').style.display = 'none';
        document.getElementById('commissionsList').style.display = 'block';

        // NEVER show profile tab in navigation - only accessible via Ctrl+D
        document.getElementById('profileTabLink').style.display = 'none';

        // NEVER show admin tab in navigation - only accessible via Ctrl+K
        document.getElementById('adminTabLink').style.display = 'none';
    } else {
        authButtons.style.display = 'flex';
        userMenu.style.display = 'none';
        
        document.getElementById('authRequired').style.display = 'block';
        document.getElementById('commissionsList').style.display = 'none';
        document.getElementById('profileTabLink').style.display = 'none';
        document.getElementById('adminTabLink').style.display = 'none';
    }
}

// Handle Login
async function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;

    try {
        const result = await Database.accounts.login(username, password);

        if (!result.success) {
            alert(result.message);
            return;
        }

        currentUser = result.data;
        localStorage.setItem('commissionUser', JSON.stringify(result.data));

        updateUIForAuth();
        closeModal(loginModal);
        loginForm.reset();
        
        alert('Login successful!');
    } catch (error) {
        console.error('Login error:', error);
        alert('Login failed: ' + error.message);
    }
}

// Handle Signup
async function handleSignup(e) {
    e.preventDefault();
    
    const username = document.getElementById('signupUsername').value;
    const email = document.getElementById('signupEmail').value;
    const fullName = document.getElementById('signupFullName').value;
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('signupConfirmPassword').value;

    if (password !== confirmPassword) {
        alert('Passwords do not match');
        return;
    }

    try {
        const result = await Database.accounts.signup({
            username: username,
            email: email,
            full_name: fullName,
            password: password
        });

        if (!result.success) {
            alert(result.message);
            return;
        }

        currentUser = result.data;
        localStorage.setItem('commissionUser', JSON.stringify(result.data));
        
        updateUIForAuth();
        closeModal(signupModal);
        signupForm.reset();
        
        alert('Account created successfully!');
    } catch (error) {
        console.error('Signup error:', error);
        alert('Signup failed: ' + error.message);
    }
}

// Handle Logout
function logout() {
    currentUser = null;
    localStorage.removeItem('commissionUser');
    updateUIForAuth();
    switchTab('home');
    alert('Logged out successfully');
}

// ============================================================================
// PROFILE PAGE FUNCTIONALITY
// ============================================================================

// Profile Tab Switching
function switchProfileTab(tabName) {
    const tabButtons = document.querySelectorAll('.profile-tab-btn');
    const tabContents = document.querySelectorAll('.profile-content');

    tabButtons.forEach(btn => btn.classList.remove('active'));
    tabContents.forEach(content => content.classList.remove('active'));

    document.querySelector(`[data-profile-tab="${tabName}"]`).classList.add('active');
    document.getElementById(`profile${tabName.charAt(0).toUpperCase() + tabName.slice(1)}Section`).classList.add('active');

    if (tabName === 'work') {
        loadAssignedWork();
    }
}

// Setup Profile Tab Listeners
document.querySelectorAll('.profile-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const tab = btn.dataset.profileTab;
        switchProfileTab(tab);
    });
});

// Load Profile Page
async function loadProfilePage() {
    if (!currentUser) {
        switchTab('home');
        return;
    }

    // Check if user is a developer
    if (currentUser.role !== 'developer' && (!currentUser.specialties || currentUser.specialties.length === 0)) {
        document.getElementById('profileTabs').style.display = 'none';
        document.getElementById('profileInfoSection').style.display = 'none';
        document.getElementById('profileWorkSection').style.display = 'none';
        document.getElementById('profileNotDeveloper').style.display = 'block';
        return;
    }

    document.getElementById('profileTabs').style.display = 'flex';
    document.getElementById('profileNotDeveloper').style.display = 'none';
    
    // Load info section
    loadProfileInfo();
    
    // Switch to info tab by default
    switchProfileTab('info');
}

// Load Profile Info (Read-only)
function loadProfileInfo() {
    const infoDisplay = document.getElementById('profileInfoDisplay');
    
    infoDisplay.innerHTML = `
        <!-- Personal Information -->
        <div class="info-section">
            <h3>Personal Information</h3>
            <div class="info-grid">
                <div class="info-item">
                    <span class="info-label">Full Name</span>
                    <span class="info-value">${currentUser.full_name || 'N/A'}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Email</span>
                    <span class="info-value">${currentUser.contact_email || currentUser.email || 'N/A'}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Phone</span>
                    <span class="info-value">${currentUser.contact_phone || currentUser.phone_number || 'N/A'}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Years of Experience</span>
                    <span class="info-value">${currentUser.years_of_experience || 0} years</span>
                </div>
            </div>
        </div>

        <!-- Professional Links -->
        <div class="info-section">
            <h3>Professional Links</h3>
            <div class="info-grid">
                ${currentUser.linkedin_url ? `
                <div class="info-item">
                    <span class="info-label">LinkedIn</span>
                    <span class="info-value"><a href="${currentUser.linkedin_url}" target="_blank">View Profile</a></span>
                </div>` : ''}
                ${currentUser.github_url ? `
                <div class="info-item">
                    <span class="info-label">GitHub</span>
                    <span class="info-value"><a href="${currentUser.github_url}" target="_blank">View Profile</a></span>
                </div>` : ''}
                ${currentUser.portfolio_url ? `
                <div class="info-item">
                    <span class="info-label">Portfolio</span>
                    <span class="info-value"><a href="${currentUser.portfolio_url}" target="_blank">View Portfolio</a></span>
                </div>` : ''}
                ${currentUser.facebook_url ? `
                <div class="info-item">
                    <span class="info-label">Facebook</span>
                    <span class="info-value"><a href="${currentUser.facebook_url}" target="_blank">View Profile</a></span>
                </div>` : ''}
            </div>
        </div>

        <!-- Specialties -->
        <div class="info-section">
            <h3>Specialties</h3>
            <div class="specialty-tags-display">
                ${currentUser.specialties ? currentUser.specialties.map(s => 
                    `<span class="specialty-tag-info">${s}</span>`
                ).join('') : '<span class="info-value">No specialties listed</span>'}
            </div>
        </div>

        <!-- Work Preferences -->
        <div class="info-section">
            <h3>Work Preferences</h3>
            <div class="info-grid">
                <div class="info-item">
                    <span class="info-label">Availability</span>
                    <span class="info-value">${currentUser.availability || 'N/A'}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Work Type</span>
                    <span class="info-value">${currentUser.preferred_work_type || 'N/A'}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Hourly Rate</span>
                    <span class="info-value">${currentUser.hourly_rate ? '$' + currentUser.hourly_rate : 'N/A'}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Currently Available</span>
                    <span class="info-value">${currentUser.is_available ? 'Yes - Available Now' : 'No - Not Available'}</span>
                </div>
            </div>
        </div>

        <!-- Skills & Education -->
        ${currentUser.skills || currentUser.education || currentUser.certifications || currentUser.languages_spoken ? `
        <div class="info-section">
            <h3>Skills & Education</h3>
            <div class="info-grid">
                ${currentUser.skills ? `
                <div class="info-item" style="grid-column: 1 / -1;">
                    <span class="info-label">Technical Skills</span>
                    <span class="info-value">${currentUser.skills.join(', ')}</span>
                </div>` : ''}
                ${currentUser.education ? `
                <div class="info-item" style="grid-column: 1 / -1;">
                    <span class="info-label">Education</span>
                    <span class="info-value">${currentUser.education}</span>
                </div>` : ''}
                ${currentUser.certifications ? `
                <div class="info-item" style="grid-column: 1 / -1;">
                    <span class="info-label">Certifications</span>
                    <span class="info-value">${currentUser.certifications.join(', ')}</span>
                </div>` : ''}
                ${currentUser.languages_spoken ? `
                <div class="info-item" style="grid-column: 1 / -1;">
                    <span class="info-label">Languages Spoken</span>
                    <span class="info-value">${currentUser.languages_spoken.join(', ')}</span>
                </div>` : ''}
            </div>
        </div>` : ''}

        <!-- Bio -->
        ${currentUser.developer_bio || currentUser.bio ? `
        <div class="info-section">
            <h3>About</h3>
            <p class="info-value">${currentUser.developer_bio || currentUser.bio}</p>
        </div>` : ''}

        <!-- Resume -->
        ${currentUser.resume_url ? `
        <div class="info-section">
            <h3>Resume</h3>
            <a href="${currentUser.resume_url}" target="_blank" class="btn-download-resume">Download Resume</a>
        </div>` : ''}
    `;
}

// Load Assigned Work
async function loadAssignedWork() {
    const workList = document.getElementById('assignedWorkList');
    workList.innerHTML = '<div class="empty-work">Loading assigned projects...</div>';

    try {
        // Get commissions assigned to this developer
        const result = await Database.commissions.getByDeveloperId(currentUser.id);

        if (!result.success) {
            workList.innerHTML = '<div class="empty-work">Failed to load projects</div>';
            return;
        }

        const commissions = result.data;

        if (commissions.length === 0) {
            workList.innerHTML = '<div class="empty-work">No projects assigned yet</div>';
            return;
        }

        workList.innerHTML = commissions.map(commission => `
            <div class="work-card">
                <div class="work-card-header">
                    <div>
                        <h3 class="work-title">${commission.title}</h3>
                        <p class="work-client">Client: ${commission.client_name || 'Unknown'}</p>
                    </div>
                    <span class="status-badge status-${commission.status}">${commission.status}</span>
                </div>
                <p class="work-description">${commission.description || 'No description provided'}</p>
                <div class="work-meta">
                    ${commission.budget ? `<span>Budget: $${commission.budget}</span>` : ''}
                    ${commission.deadline ? `<span>Deadline: ${new Date(commission.deadline).toLocaleDateString()}</span>` : ''}
                    <span>Created: ${new Date(commission.created_at).toLocaleDateString()}</span>
                </div>
                ${commission.status !== 'completed' ? `
                <div class="work-actions">
                    <button class="btn-work-action btn-complete" onclick="markWorkComplete('${commission.id}')">Mark Complete</button>
                    <button class="btn-work-action" onclick="contactClient('${commission.account_id}')">Contact Client</button>
                </div>` : ''}
            </div>
        `).join('');

    } catch (error) {
        console.error('Error loading assigned work:', error);
        workList.innerHTML = '<div class="empty-work">Error loading projects</div>';
    }
}

// Mark Work as Complete
async function markWorkComplete(commissionId) {
    if (!confirm('Mark this project as complete?')) {
        return;
    }

    try {
        const result = await Database.commissions.updateStatus(commissionId, 'completed');

        if (result.success) {
            alert('Project marked as complete!');
            loadAssignedWork(); // Reload list
        } else {
            alert('Failed to update project: ' + result.message);
        }
    } catch (error) {
        console.error('Error marking complete:', error);
        alert('Failed to update project');
    }
}

// Contact Client (placeholder)
function contactClient(accountId) {
    alert(`Contact client feature coming soon! Client ID: ${accountId}`);
}

// Handle Profile Form Submission
const profileForm = document.getElementById('profileForm');
if (profileForm) {
    profileForm.addEventListener('submit', handleProfileUpdate);
}

// File input for profile resume
const profileResumeInput = document.getElementById('profileResume');
if (profileResumeInput) {
    profileResumeInput.addEventListener('change', function() {
        if (this.files && this.files[0]) {
            document.getElementById('profileFileName').textContent = this.files[0].name;
        }
    });
}

async function handleProfileUpdate(e) {
    e.preventDefault();

    if (!currentUser) {
        alert('Please login first');
        return;
    }

    try {
        const submitBtn = e.target.querySelector('.btn-submit-app');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Saving...';
        submitBtn.disabled = true;

        // Get form values
        const fullName = document.getElementById('profileFullName').value;
        const email = document.getElementById('profileEmail').value;
        const phone = document.getElementById('profilePhone').value;
        const experience = parseInt(document.getElementById('profileExperience').value);
        const linkedin = document.getElementById('profileLinkedIn').value;
        const github = document.getElementById('profileGitHub').value;
        const portfolio = document.getElementById('profilePortfolio').value;
        const facebook = document.getElementById('profileFacebook').value;
        const availability = document.getElementById('profileAvailability').value;
        const workType = document.getElementById('profileWorkType').value;
        const hourlyRate = document.getElementById('profileHourlyRate').value;
        const isAvailable = document.getElementById('profileAvailable').value === 'true';
        const bio = document.getElementById('profileBio').value;
        const skills = document.getElementById('profileSkills').value;
        const education = document.getElementById('profileEducation').value;
        const certifications = document.getElementById('profileCertifications').value;
        const languages = document.getElementById('profileLanguages').value;

        // Get selected specialties
        const specialtyCheckboxes = document.querySelectorAll('input[name="profileSpecialty"]:checked');
        const specialties = Array.from(specialtyCheckboxes).map(cb => cb.value);

        if (specialties.length === 0) {
            alert('Please select at least one specialty');
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
            return;
        }

        // Check if resume file was uploaded
        let resumeUrl = currentUser.resume_url;
        const resumeFile = profileResumeInput.files[0];
        if (resumeFile) {
            console.log('Uploading new resume...');
            resumeUrl = await uploadResume(resumeFile);
            console.log('New resume uploaded:', resumeUrl);
        }

        // Prepare update data
        const updateData = {
            full_name: fullName,
            contact_email: email,
            contact_phone: phone || null,
            linkedin_url: linkedin || null,
            github_url: github || null,
            portfolio_url: portfolio || null,
            facebook_url: facebook || null,
            specialties: specialties,
            years_of_experience: experience,
            resume_url: resumeUrl,
            availability: availability,
            hourly_rate: hourlyRate ? parseFloat(hourlyRate) : null,
            preferred_work_type: workType || null,
            developer_bio: bio || null,
            skills: skills ? skills.split(',').map(s => s.trim()) : null,
            education: education || null,
            certifications: certifications ? certifications.split(',').map(c => c.trim()) : null,
            languages_spoken: languages ? languages.split(',').map(l => l.trim()) : null,
            is_available: isAvailable
        };

        // Update account
        const result = await Database.accounts.update(currentUser.id, updateData);

        if (!result.success) {
            throw new Error(result.message);
        }

        // Update currentUser and localStorage
        currentUser = { ...currentUser, ...updateData };
        localStorage.setItem('commissionUser', JSON.stringify(currentUser));

        alert('Profile updated successfully!');
        
        // Reset button
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;

        // Reload profile to show updated data
        loadProfilePage();

    } catch (error) {
        console.error('Profile update error:', error);
        alert('Failed to update profile: ' + error.message);
        
        const submitBtn = e.target.querySelector('.btn-submit-app');
        submitBtn.textContent = 'Save Profile';
        submitBtn.disabled = false;
    }
}

// ============================================================================
// DEVELOPER APPLICATION FUNCTIONALITY
// ============================================================================

// File upload handling
const fileInput = document.getElementById('appResume');
const fileName = document.querySelector('.file-name');
const btnBrowse = document.querySelector('.btn-browse');

if (fileInput) {
    fileInput.addEventListener('change', function() {
        if (this.files && this.files[0]) {
            const file = this.files[0];
            const fileSize = file.size / 1024 / 1024; // Convert to MB
            
            if (fileSize > 5) {
                document.getElementById('resumeError').textContent = 'File size must be less than 5MB';
                document.getElementById('resumeError').style.display = 'block';
                this.value = '';
                fileName.textContent = 'No file chosen';
            } else {
                document.getElementById('resumeError').style.display = 'none';
                fileName.textContent = file.name;
            }
        }
    });
}

// Handle Developer Application Submission
const developerAppForm = document.getElementById('developerApplicationForm');
if (developerAppForm) {
    developerAppForm.addEventListener('submit', handleDeveloperApplication);
}

async function handleDeveloperApplication(e) {
    e.preventDefault();

    // Get form values
    const fullName = document.getElementById('appFullName').value;
    const email = document.getElementById('appEmail').value;
    const phone = document.getElementById('appPhone').value;
    const experience = document.getElementById('appExperience').value;
    const linkedin = document.getElementById('appLinkedIn').value;
    const github = document.getElementById('appGitHub').value;
    const portfolio = document.getElementById('appPortfolio').value;
    const facebook = document.getElementById('appFacebook').value;
    const availability = document.getElementById('appAvailability').value;
    const workType = document.getElementById('appWorkType').value;
    const hourlyRate = document.getElementById('appHourlyRate').value;
    const coverLetter = document.getElementById('appCoverLetter').value;
    const resumeFile = document.getElementById('appResume').files[0];

    // Get selected specialties
    const specialtyCheckboxes = document.querySelectorAll('input[name="specialty"]:checked');
    const specialties = Array.from(specialtyCheckboxes).map(cb => cb.value);

    // Validate specialties
    if (specialties.length === 0) {
        document.getElementById('specialtyError').style.display = 'block';
        document.getElementById('specialtyError').scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
    }
    document.getElementById('specialtyError').style.display = 'none';

    // Validate resume file
    if (!resumeFile) {
        document.getElementById('resumeError').textContent = 'Please upload your resume';
        document.getElementById('resumeError').style.display = 'block';
        return;
    }

    try {
        // Show loading state
        const submitBtn = e.target.querySelector('.btn-submit-app');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Submitting...';
        submitBtn.disabled = true;

        // Upload resume to Supabase Storage
        console.log('Starting resume upload...');
        const resumeUrl = await uploadResume(resumeFile);
        console.log('Resume uploaded successfully:', resumeUrl);

        // Submit application
        const applicationData = {
            account_id: currentUser ? currentUser.id : null,
            full_name: fullName,
            email: email,
            phone_number: phone || null,
            linkedin_url: linkedin || null,
            github_url: github || null,
            portfolio_url: portfolio || null,
            facebook_url: facebook || null,
            specialties: specialties,
            years_of_experience: parseInt(experience),
            resume_url: resumeUrl,
            cover_letter: coverLetter || null,
            availability: availability,
            hourly_rate: hourlyRate ? parseFloat(hourlyRate) : null,
            preferred_work_type: workType
        };

        const result = await Database.developerApplications.create(applicationData);

        if (!result.success) {
            throw new Error(result.message);
        }

        // Show success message
        document.getElementById('developerApplicationForm').style.display = 'none';
        document.getElementById('applicationSuccess').style.display = 'block';
        document.getElementById('confirmEmail').textContent = email;

        // Scroll to success message
        document.getElementById('applicationSuccess').scrollIntoView({ behavior: 'smooth' });

    } catch (error) {
        console.error('Application submission error:', error);
        alert('Failed to submit application: ' + error.message);
        
        // Reset button
        const submitBtn = e.target.querySelector('.btn-submit-app');
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
}

// Upload resume to Supabase Storage
async function uploadResume(file) {
    try {
        const client = Database.getClient();
        const fileExt = file.name.split('.').pop();
        const timestamp = Date.now();
        const randomStr = Math.random().toString(36).substring(7);
        const fileName = `${timestamp}_${randomStr}.${fileExt}`;
        const filePath = `resumes/${fileName}`;

        console.log('Uploading resume to:', filePath);

        // Upload file to storage bucket
        const { data, error } = await client.storage
            .from('developer-applications')
            .upload(filePath, file, {
                cacheControl: '3600',
                upsert: false,
                contentType: file.type
            });

        if (error) {
            console.error('Storage upload error:', error);
            throw new Error(`Failed to upload resume: ${error.message}`);
        }

        console.log('Upload successful:', data);

        // Get public URL
        const { data: urlData } = client.storage
            .from('developer-applications')
            .getPublicUrl(filePath);

        if (!urlData || !urlData.publicUrl) {
            throw new Error('Failed to get public URL for uploaded file');
        }

        console.log('Public URL:', urlData.publicUrl);
        return urlData.publicUrl;

    } catch (error) {
        console.error('Resume upload error:', error);
        throw error; // Re-throw to handle in the calling function
    }
}

// ============================================================================
// ADMIN DASHBOARD FUNCTIONALITY
// ============================================================================

let allApplications = [];
let filteredApplications = [];

// Load Admin Dashboard
async function loadAdminDashboard() {
    try {
        const result = await Database.developerApplications.getAll();
        
        if (result.success) {
            allApplications = result.data;
            filteredApplications = allApplications;
            updateAdminStats();
            displayApplicationsTable(filteredApplications);
        } else {
            console.error('Failed to load applications:', result.message);
            document.getElementById('applicationsTableBody').innerHTML = 
                '<tr><td colspan="7" class="error-row">Failed to load applications</td></tr>';
        }
    } catch (error) {
        console.error('Error loading admin dashboard:', error);
        document.getElementById('applicationsTableBody').innerHTML = 
            '<tr><td colspan="7" class="error-row">Error loading applications</td></tr>';
    }
}

// Update Admin Stats
function updateAdminStats() {
    const pending = allApplications.filter(app => app.status === 'pending').length;
    const approved = allApplications.filter(app => app.status === 'approved').length;
    const rejected = allApplications.filter(app => app.status === 'rejected').length;
    
    document.getElementById('statPending').textContent = pending;
    document.getElementById('statApproved').textContent = approved;
    document.getElementById('statRejected').textContent = rejected;
    document.getElementById('statTotal').textContent = allApplications.length;
}

// Display Applications Table
function displayApplicationsTable(applications) {
    const tbody = document.getElementById('applicationsTableBody');
    
    if (applications.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="empty-row">No applications found</td></tr>';
        return;
    }

    tbody.innerHTML = applications.map(app => `
        <tr data-app-id="${app.id}">
            <td>${app.full_name}</td>
            <td>${app.email}</td>
            <td><div class="specialties-cell">${app.specialties.slice(0, 2).join(', ')}${app.specialties.length > 2 ? '...' : ''}</div></td>
            <td>${app.years_of_experience} yrs</td>
            <td><span class="status-badge status-${app.status}">${app.status}</span></td>
            <td>${new Date(app.created_at).toLocaleDateString()}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn-action btn-view" onclick="viewApplication('${app.id}')">View</button>
                    ${app.status === 'pending' ? `
                        <button class="btn-action btn-approve" onclick="updateApplicationStatus('${app.id}', 'approved')">Approve</button>
                        <button class="btn-action btn-reject" onclick="updateApplicationStatus('${app.id}', 'rejected')">Reject</button>
                    ` : ''}
                </div>
            </td>
        </tr>
    `).join('');
}

// Filter Applications
function filterApplications() {
    const statusFilter = document.getElementById('filterStatus').value;
    const specialtyFilter = document.getElementById('filterSpecialty').value;
    const searchText = document.getElementById('searchApplicants').value.toLowerCase();

    filteredApplications = allApplications.filter(app => {
        const matchesStatus = !statusFilter || app.status === statusFilter;
        const matchesSpecialty = !specialtyFilter || app.specialties.includes(specialtyFilter);
        const matchesSearch = !searchText || 
            app.full_name.toLowerCase().includes(searchText) ||
            app.email.toLowerCase().includes(searchText);
        
        return matchesStatus && matchesSpecialty && matchesSearch;
    });

    displayApplicationsTable(filteredApplications);
}

// View Application Details
async function viewApplication(appId) {
    try {
        const result = await Database.developerApplications.getById(appId);
        
        if (!result.success) {
            alert('Failed to load application details');
            return;
        }

        const app = result.data;
        const detailContent = document.getElementById('applicationDetailContent');
        
        detailContent.innerHTML = `
            <div class="detail-section">
                <h3>Personal Information</h3>
                <div class="detail-grid">
                    <div class="detail-item">
                        <label>Full Name:</label>
                        <span>${app.full_name}</span>
                    </div>
                    <div class="detail-item">
                        <label>Email:</label>
                        <span><a href="mailto:${app.email}">${app.email}</a></span>
                    </div>
                    <div class="detail-item">
                        <label>Phone:</label>
                        <span>${app.phone_number || 'N/A'}</span>
                    </div>
                    <div class="detail-item">
                        <label>Experience:</label>
                        <span>${app.years_of_experience} years</span>
                    </div>
                </div>
            </div>

            <div class="detail-section">
                <h3>Professional Links</h3>
                <div class="detail-grid">
                    ${app.linkedin_url ? `<div class="detail-item"><label>LinkedIn:</label><span><a href="${app.linkedin_url}" target="_blank">View Profile</a></span></div>` : ''}
                    ${app.github_url ? `<div class="detail-item"><label>GitHub:</label><span><a href="${app.github_url}" target="_blank">View Profile</a></span></div>` : ''}
                    ${app.portfolio_url ? `<div class="detail-item"><label>Portfolio:</label><span><a href="${app.portfolio_url}" target="_blank">View Portfolio</a></span></div>` : ''}
                    ${app.facebook_url ? `<div class="detail-item"><label>Facebook:</label><span><a href="${app.facebook_url}" target="_blank">View Profile</a></span></div>` : ''}
                </div>
            </div>

            <div class="detail-section">
                <h3>Specialties</h3>
                <div class="specialty-tags">
                    ${app.specialties.map(s => `<span class="specialty-tag-display">${s}</span>`).join('')}
                </div>
            </div>

            <div class="detail-section">
                <h3>Work Preferences</h3>
                <div class="detail-grid">
                    <div class="detail-item">
                        <label>Availability:</label>
                        <span>${app.availability || 'N/A'}</span>
                    </div>
                    <div class="detail-item">
                        <label>Work Type:</label>
                        <span>${app.preferred_work_type || 'N/A'}</span>
                    </div>
                    <div class="detail-item">
                        <label>Hourly Rate:</label>
                        <span>${app.hourly_rate ? '$' + app.hourly_rate : 'N/A'}</span>
                    </div>
                </div>
            </div>

            ${app.cover_letter ? `
            <div class="detail-section">
                <h3>Cover Letter</h3>
                <p class="cover-letter-text">${app.cover_letter}</p>
            </div>
            ` : ''}

            <div class="detail-section">
                <h3>Resume</h3>
                <a href="${app.resume_url}" target="_blank" class="btn-download-resume">Download Resume</a>
            </div>

            <div class="detail-section">
                <h3>Application Status</h3>
                <div class="detail-grid">
                    <div class="detail-item">
                        <label>Status:</label>
                        <span class="status-badge status-${app.status}">${app.status}</span>
                    </div>
                    <div class="detail-item">
                        <label>Applied:</label>
                        <span>${new Date(app.created_at).toLocaleString()}</span>
                    </div>
                    ${app.reviewed_at ? `
                    <div class="detail-item">
                        <label>Reviewed:</label>
                        <span>${new Date(app.reviewed_at).toLocaleString()}</span>
                    </div>
                    ` : ''}
                </div>
                ${app.admin_notes ? `
                <div class="admin-notes-display">
                    <label>Admin Notes:</label>
                    <p>${app.admin_notes}</p>
                </div>
                ` : ''}
            </div>

            ${app.status === 'pending' ? `
            <div class="detail-actions">
                <button class="btn-action-large btn-approve" onclick="updateApplicationStatusWithNotes('${app.id}', 'approved')">Approve Application</button>
                <button class="btn-action-large btn-interview" onclick="updateApplicationStatusWithNotes('${app.id}', 'interviewing')">Move to Interview</button>
                <button class="btn-action-large btn-reject" onclick="updateApplicationStatusWithNotes('${app.id}', 'rejected')">Reject Application</button>
            </div>
            ` : ''}
        `;

        document.getElementById('applicationDetailModal').classList.add('active');
    } catch (error) {
        console.error('Error viewing application:', error);
        alert('Failed to load application details');
    }
}

// Update Application Status
async function updateApplicationStatus(appId, status) {
    if (!confirm(`Are you sure you want to ${status} this application?`)) {
        return;
    }

    try {
        const result = await Database.developerApplications.updateStatus(
            appId,
            status,
            null,
            currentUser.id
        );

        if (result.success) {
            alert(`Application ${status} successfully!`);
            loadAdminDashboard();
        } else {
            alert('Failed to update application: ' + result.message);
        }
    } catch (error) {
        console.error('Error updating application:', error);
        alert('Failed to update application');
    }
}

// Update Application Status with Notes
async function updateApplicationStatusWithNotes(appId, status) {
    const notes = prompt(`Add admin notes for this ${status} decision (optional):`);
    
    try {
        const result = await Database.developerApplications.updateStatus(
            appId,
            status,
            notes,
            currentUser.id
        );

        if (result.success) {
            alert(`Application ${status} successfully!`);
            document.getElementById('applicationDetailModal').classList.remove('active');
            loadAdminDashboard();
        } else {
            alert('Failed to update application: ' + result.message);
        }
    } catch (error) {
        console.error('Error updating application:', error);
        alert('Failed to update application');
    }
}

// Setup Admin Event Listeners
document.getElementById('filterStatus')?.addEventListener('change', filterApplications);
document.getElementById('filterSpecialty')?.addEventListener('change', filterApplications);
document.getElementById('searchApplicants')?.addEventListener('input', filterApplications);
document.getElementById('btnRefreshApplications')?.addEventListener('click', loadAdminDashboard);
document.getElementById('closeApplicationDetail')?.addEventListener('click', () => {
    document.getElementById('applicationDetailModal').classList.remove('active');
});

// Load Commissions
async function loadCommissions() {
    if (!currentUser) return;

    try {
        const result = await Database.commissions.getByAccountId(currentUser.id);

        if (!result.success) {
            alert(result.message);
            return;
        }

        displayCommissions(result.data);
    } catch (error) {
        console.error('Error loading commissions:', error);
        alert('Failed to load commissions');
    }
}

// Display Commissions
function displayCommissions(commissions) {
    const commissionsList = document.getElementById('commissionsList');
    
    if (commissions.length === 0) {
        commissionsList.innerHTML = '<p style="text-align: center; color: rgba(255,255,255,0.6);">No commissions yet. Create your first one!</p>';
        return;
    }

    commissionsList.innerHTML = commissions.map(commission => `
        <div class="commission-card">
            <div class="commission-header">
                <h3 class="commission-title">${commission.title}</h3>
                <span class="commission-status status-${commission.status}">${commission.status}</span>
            </div>
            <p class="commission-type">${commission.project_type}</p>
            <p class="commission-description">${commission.description || 'No description'}</p>
            <div class="commission-meta">
                ${commission.budget ? `<span>Budget: $${commission.budget}</span>` : ''}
                ${commission.deadline ? `<span>Deadline: ${new Date(commission.deadline).toLocaleDateString()}</span>` : ''}
                <span>Created: ${new Date(commission.created_at).toLocaleDateString()}</span>
            </div>
        </div>
    `).join('');
}

// Handle Commission Submit
async function handleCommissionSubmit(e) {
    e.preventDefault();

    if (!currentUser) {
        alert('Please login first');
        return;
    }

    const title = document.getElementById('commissionTitle').value;
    const projectType = document.getElementById('commissionType').value;
    const description = document.getElementById('commissionDescription').value;
    const budget = document.getElementById('commissionBudget').value;
    const deadline = document.getElementById('commissionDeadline').value;
    const technologies = document.getElementById('commissionTechnologies').value;
    const notes = document.getElementById('commissionNotes').value;

    try {
        const result = await Database.commissions.create({
            account_id: currentUser.id,
            title: title,
            project_type: projectType,
            description: description,
            budget: budget || null,
            deadline: deadline || null,
            technologies: technologies ? technologies.split(',').map(t => t.trim()) : null,
            notes: notes || null,
            status: 'pending',
            priority: 'normal'
        });

        if (!result.success) {
            alert(result.message);
            return;
        }

        closeModal(commissionModal);
        commissionForm.reset();
        loadCommissions();
        
        alert('Commission created successfully!');
    } catch (error) {
        console.error('Error creating commission:', error);
        alert('Failed to create commission: ' + error.message);
    }
}
