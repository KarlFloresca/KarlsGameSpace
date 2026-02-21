# Database Module Usage Guide

## Overview

The `database.js` module provides a centralized, organized way to interact with your Supabase database. All database operations are grouped by entity (Accounts, Commissions, Games) with consistent error handling and response formatting.

## Setup

### 1. Include Required Scripts

Add these scripts to your HTML file in this order:

```html
<!-- Supabase Client Library -->
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>

<!-- Your Database Module -->
<script src="./javascript/database.js"></script>

<!-- Your Application Code -->
<script src="./javascript/commission.js"></script>
```

### 2. Access the Database Module

The module is available globally as `Database` (or via `window.Database`).

---

## Response Format

All database methods return a **consistent response format**:

### Success Response
```javascript
{
    success: true,
    data: { /* your data */ },
    message: "Optional success message"
}
```

### Error Response
```javascript
{
    success: false,
    error: "Error message",
    operation: "operationName"
}
```

### Usage Pattern
```javascript
const result = await Database.Accounts.getById(userId);

if (result.success) {
    console.log('User data:', result.data);
} else {
    console.error('Error:', result.error);
}
```

---

## Accounts Module

### Authentication

#### Login (Authenticate)
```javascript
const result = await Database.Accounts.authenticate(username, password);

if (result.success) {
    const user = result.data;
    localStorage.setItem('user', JSON.stringify(user));
    console.log('Logged in:', user);
} else {
    alert('Login failed: ' + result.error);
}
```

#### Create Account (Signup)
```javascript
const result = await Database.Accounts.create({
    username: 'johndoe',
    password: 'password123', // TODO: Hash properly
    full_name: 'John Doe',
    email: 'john@example.com',
    phone_number: '+1234567890',
    company_name: 'Acme Inc',
    bio: 'Software developer'
});

if (result.success) {
    console.log('Account created:', result.data);
} else {
    alert('Signup failed: ' + result.error);
}
```

#### Check Username Availability
```javascript
const result = await Database.Accounts.usernameExists('johndoe');

if (result.success) {
    if (result.data.exists) {
        alert('Username already taken');
    } else {
        console.log('Username available');
    }
}
```

### Retrieve Account Data

#### Get Account by ID
```javascript
const result = await Database.Accounts.getById(accountId);
if (result.success) {
    console.log('Account:', result.data);
}
```

#### Get Account by Username
```javascript
const result = await Database.Accounts.getByUsername('johndoe');
if (result.success) {
    console.log('Account:', result.data);
}
```

#### Get Account by Email
```javascript
const result = await Database.Accounts.getByEmail('john@example.com');
if (result.success) {
    console.log('Account:', result.data);
}
```

#### Get All Accounts (Admin)
```javascript
// Get all accounts
const result = await Database.Accounts.getAll();

// Filter by role
const result = await Database.Accounts.getAll({ role: 'client' });

// Filter by active status
const result = await Database.Accounts.getAll({ is_active: true });
```

### Update Account

#### Update Account Details
```javascript
const result = await Database.Accounts.update(accountId, {
    full_name: 'John Updated Doe',
    bio: 'New bio text',
    company_name: 'New Company'
});

if (result.success) {
    console.log('Updated account:', result.data);
}
```

#### Update Last Login (automatic on authentication)
```javascript
await Database.Accounts.updateLastLogin(accountId);
```

#### Deactivate Account (Soft Delete)
```javascript
const result = await Database.Accounts.softDelete(accountId);
if (result.success) {
    console.log('Account deactivated');
}
```

---

## Commissions Module

### Retrieve Commissions

#### Get Commission by ID
```javascript
const result = await Database.Commissions.getById(commissionId);
if (result.success) {
    console.log('Commission:', result.data);
}
```

#### Get All Commissions for a User
```javascript
// Get all commissions for current user
const result = await Database.Commissions.getByAccount(currentUser.id);

// With filters
const result = await Database.Commissions.getByAccount(currentUser.id, {
    status: 'pending',
    project_type: 'web_design',
    ascending: false // newest first (default)
});

if (result.success) {
    displayCommissions(result.data);
}
```

#### Get All Commissions (Admin)
```javascript
// Get all commissions
const result = await Database.Commissions.getAll();

// With filters
const result = await Database.Commissions.getAll({
    status: 'completed',
    priority: 'high'
});
```

#### Search Commissions
```javascript
// Search in title and description
const result = await Database.Commissions.search('website design');

// Search for a specific user
const result = await Database.Commissions.search('website', userId);

if (result.success) {
    console.log('Found commissions:', result.data);
}
```

### Create Commission

```javascript
const result = await Database.Commissions.create({
    account_id: currentUser.id,
    title: 'Portfolio Website',
    project_type: 'web_design',
    description: 'Need a modern portfolio website',
    budget: 1500,
    deadline: '2024-12-31',
    technologies: ['HTML', 'CSS', 'JavaScript', 'React'],
    notes: 'Prefer dark theme',
    priority: 'high'
});

if (result.success) {
    console.log('Commission created:', result.data);
    loadCommissions(); // Refresh list
}
```

### Update Commission

#### Update Any Fields
```javascript
const result = await Database.Commissions.update(commissionId, {
    title: 'Updated Title',
    description: 'Updated description',
    budget: 2000
});
```

#### Update Status
```javascript
// This automatically sets completed_at if status is 'completed'
const result = await Database.Commissions.updateStatus(commissionId, 'completed');

if (result.success) {
    console.log('Status updated');
}
```

### Delete Commission

```javascript
const result = await Database.Commissions.delete(commissionId);
if (result.success) {
    console.log('Commission deleted');
    loadCommissions(); // Refresh list
}
```

---

## Games Module

### Retrieve Games

#### Get All Games
```javascript
const result = await Database.Games.getAll();

if (result.success) {
    result.data.forEach(game => {
        console.log(game.game_name);
    });
}
```

#### Get Game by ID
```javascript
const result = await Database.Games.getById(gameId);
if (result.success) {
    console.log('Game:', result.data);
}
```

#### Search Games by Name
```javascript
const result = await Database.Games.search('mario');
if (result.success) {
    console.log('Found games:', result.data);
}
```

### Create Game

```javascript
const result = await Database.Games.create({
    game_name: 'Asteroid Shooter',
    description: 'A classic arcade game',
    image_id: 'game_123'
});

if (result.success) {
    console.log('Game created:', result.data);
}
```

### Update Game

```javascript
const result = await Database.Games.update(gameId, {
    game_name: 'Updated Game Name',
    description: 'New description'
});
```

### Delete Game

```javascript
const result = await Database.Games.delete(gameId);
if (result.success) {
    console.log('Game deleted');
}
```

---

## Advanced Usage

### Direct Supabase Client Access

If you need to perform custom queries not covered by the module:

```javascript
const client = Database.getClient();

const { data, error } = await client
    .from('your_table')
    .select('*')
    .custom_query();
```

### Error Handling Best Practices

```javascript
async function loadUserData(userId) {
    const result = await Database.Accounts.getById(userId);
    
    if (!result.success) {
        // Show user-friendly error
        showNotification('Error loading user data', 'error');
        
        // Log detailed error for debugging
        console.error(`Failed to load user ${userId}:`, result.error);
        
        return null;
    }
    
    return result.data;
}
```

### Chaining Operations

```javascript
async function createUserWithCommission(userData, commissionData) {
    // Create user
    const userResult = await Database.Accounts.create(userData);
    
    if (!userResult.success) {
        return { success: false, error: 'Failed to create user' };
    }
    
    // Create commission for the new user
    commissionData.account_id = userResult.data.id;
    const commissionResult = await Database.Commissions.create(commissionData);
    
    if (!commissionResult.success) {
        return { success: false, error: 'User created but commission failed' };
    }
    
    return {
        success: true,
        user: userResult.data,
        commission: commissionResult.data
    };
}
```

---

## Security Considerations

### ⚠️ IMPORTANT: Password Security

**The current implementation stores passwords in plain text - this is INSECURE!**

For production, implement proper password hashing:

#### Server-side (Recommended)
Use Supabase Edge Functions or a backend service to hash passwords with bcrypt/argon2:

```javascript
// Edge Function example
import { hash } from 'bcrypt';

const hashedPassword = await hash(password, 10);
```

#### Client-side (Less secure but better than nothing)
```javascript
// Use a library like crypto-js
import CryptoJS from 'crypto-js';

const hashedPassword = CryptoJS.SHA256(password).toString();
```

### Recommendations

1. **Use Supabase Auth** - Consider using Supabase's built-in authentication instead of custom auth
2. **Implement rate limiting** - Prevent brute force attacks
3. **Use HTTPS** - Always use secure connections
4. **Validate inputs** - Sanitize all user inputs
5. **Use RLS (Row Level Security)** - Configure Supabase policies

---

## Migration Guide

To migrate your existing code to use the Database module:

### Before (Old Code)
```javascript
const { data, error } = await supabase
    .from('commissions')
    .select('*')
    .eq('account_id', userId);

if (error) {
    console.error(error);
    alert('Error loading commissions');
    return;
}

displayCommissions(data);
```

### After (New Code)
```javascript
const result = await Database.Commissions.getByAccount(userId);

if (!result.success) {
    alert('Error loading commissions: ' + result.error);
    return;
}

displayCommissions(result.data);
```

---

## Configuration

The database configuration is stored in the module. To change it:

```javascript
// Access current config
console.log(Database.config.url);
console.log(Database.config.anonKey);
```

For security, consider moving credentials to environment variables in production.

---

## Testing Examples

```javascript
// Test account creation
async function testAccountCreation() {
    const result = await Database.Accounts.create({
        username: 'testuser',
        password: 'test123',
        full_name: 'Test User',
        email: 'test@example.com'
    });
    
    console.log('Account creation test:', result);
}

// Test commission flow
async function testCommissionFlow() {
    // Login
    const loginResult = await Database.Accounts.authenticate('testuser', 'test123');
    if (!loginResult.success) return;
    
    const user = loginResult.data;
    
    // Create commission
    const commResult = await Database.Commissions.create({
        account_id: user.id,
        title: 'Test Project',
        project_type: 'web_design',
        description: 'Test description'
    });
    
    console.log('Commission creation test:', commResult);
    
    // Load commissions
    const loadResult = await Database.Commissions.getByAccount(user.id);
    console.log('Load commissions test:', loadResult);
}
```

---

## Common Patterns

### Loading Data on Page Load
```javascript
document.addEventListener('DOMContentLoaded', async () => {
    const userId = getCurrentUserId();
    
    if (userId) {
        const result = await Database.Commissions.getByAccount(userId);
        if (result.success) {
            renderCommissions(result.data);
        }
    }
});
```

### Form Submission with Validation
```javascript
async function handleFormSubmit(e) {
    e.preventDefault();
    
    const formData = getFormData();
    
    // Validate
    if (!validateFormData(formData)) {
        showError('Please fill all required fields');
        return;
    }
    
    // Submit
    const result = await Database.Commissions.create(formData);
    
    if (result.success) {
        showSuccess(result.message);
        resetForm();
        refreshCommissionsList();
    } else {
        showError(result.error);
    }
}
```

---

## Support

For issues or questions:
- Check the console for detailed error messages
- Verify your Supabase credentials and permissions
- Ensure the Supabase client library is loaded before the Database module
- Review the SQL schema in `src/database/Sql.txt`

## Next Steps

1. Replace `commission.js` with `commission-refactored.js`
2. Test all authentication flows
3. Test commission CRUD operations
4. Implement proper password hashing
5. Add input validation
6. Consider implementing Supabase Auth for better security
