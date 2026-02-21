/**
 * Database Module - Centralized Supabase Database Interactions
 * 
 * This module provides a clean interface for all database operations
 * in your portfolio application.
 * 
 * @module Database
 */

// ============================================================================
// CONFIGURATION
// ============================================================================

const DB_CONFIG = {
    url: 'https://mnwrrauhbdpddrokkkrl.supabase.co',
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1ud3JyYXVoYmRwZGRyb2tra3JsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE1ODUyMzcsImV4cCI6MjA4NzE2MTIzN30.nD8WMWY0edlNNg0x809NSnErZAQmUaaljAhti3oKhm0'
};

// ============================================================================
// SUPABASE CLIENT INITIALIZATION
// ============================================================================

let supabaseClient = null;

/**
 * Initialize the Supabase client
 * @returns {Object} Supabase client instance
 */
function getSupabaseClient() {
    if (!supabaseClient) {
        if (typeof window.supabase === 'undefined') {
            throw new Error('Supabase library not loaded. Please include the Supabase CDN script.');
        }
        supabaseClient = window.supabase.createClient(DB_CONFIG.url, DB_CONFIG.anonKey);
    }
    return supabaseClient;
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Handle database errors consistently
 * @param {Error} error - The error object
 * @param {string} operation - Description of the operation that failed
 * @returns {Object} Standardized error response
 */
function handleError(error, operation) {
    console.error(`Database Error [${operation}]:`, error);
    return {
        success: false,
        error: error.message || 'An unknown error occurred',
        operation: operation
    };
}

/**
 * Create a success response
 * @param {*} data - The data to return
 * @param {string} message - Optional success message
 * @returns {Object} Standardized success response
 */
function successResponse(data, message = null) {
    return {
        success: true,
        data: data,
        message: message
    };
}

// ============================================================================
// ACCOUNTS MODULE
// ============================================================================

const Accounts = {
    /**
     * Get an account by username
     * @param {string} username - The username to search for
     * @returns {Promise<Object>} Response object with account data or error
     */
    async getByUsername(username) {
        try {
            const client = getSupabaseClient();
            const { data, error } = await client
                .from('accounts')
                .select('*')
                .eq('username', username)
                .single();

            if (error) throw error;
            return successResponse(data);
        } catch (error) {
            return handleError(error, 'getByUsername');
        }
    },

    /**
     * Get an account by ID
     * @param {string} id - The account UUID
     * @returns {Promise<Object>} Response object with account data or error
     */
    async getById(id) {
        try {
            const client = getSupabaseClient();
            const { data, error } = await client
                .from('accounts')
                .select('*')
                .eq('id', id)
                .single();

            if (error) throw error;
            return successResponse(data);
        } catch (error) {
            return handleError(error, 'getById');
        }
    },

    /**
     * Get an account by email
     * @param {string} email - The email to search for
     * @returns {Promise<Object>} Response object with account data or error
     */
    async getByEmail(email) {
        try {
            const client = getSupabaseClient();
            const { data, error } = await client
                .from('accounts')
                .select('*')
                .eq('email', email)
                .single();

            if (error) throw error;
            return successResponse(data);
        } catch (error) {
            return handleError(error, 'getByEmail');
        }
    },

    /**
     * Check if a username already exists
     * @param {string} username - The username to check
     * @returns {Promise<Object>} Response with exists boolean
     */
    async usernameExists(username) {
        try {
            const client = getSupabaseClient();
            const { data, error } = await client
                .from('accounts')
                .select('username')
                .eq('username', username)
                .maybeSingle();

            if (error) throw error;
            return successResponse({ exists: data !== null });
        } catch (error) {
            return handleError(error, 'usernameExists');
        }
    },

    /**
     * Create a new account
     * NOTE: In production, implement proper password hashing on the server side!
     * Never store plain text passwords.
     * 
     * @param {Object} accountData - The account information
     * @param {string} accountData.username - Username (required, unique)
     * @param {string} accountData.password - Password (required) - SHOULD BE HASHED
     * @param {string} accountData.full_name - Full name (required)
     * @param {string} accountData.email - Email address (optional)
     * @param {string} accountData.phone_number - Phone number (optional)
     * @param {string} accountData.company_name - Company name (optional)
     * @param {string} accountData.website_url - Website URL (optional)
     * @param {string} accountData.bio - Biography (optional)
     * @param {string} accountData.profile_image_url - Profile image URL (optional)
     * @returns {Promise<Object>} Response object with created account or error
     */
    async create(accountData) {
        try {
            const client = getSupabaseClient();
            
            // Validate required fields
            if (!accountData.username || !accountData.password || !accountData.full_name) {
                throw new Error('Username, password, and full_name are required');
            }

            const insertData = {
                username: accountData.username,
                password_hash: accountData.password, // TODO: Implement proper hashing
                full_name: accountData.full_name,
                email: accountData.email || null,
                phone_number: accountData.phone_number || null,
                company_name: accountData.company_name || null,
                website_url: accountData.website_url || null,
                bio: accountData.bio || null,
                profile_image_url: accountData.profile_image_url || null,
                role: accountData.role || 'client',
                is_active: true,
                is_verified: false
            };

            const { data, error } = await client
                .from('accounts')
                .insert([insertData])
                .select()
                .single();

            if (error) throw error;
            return successResponse(data, 'Account created successfully');
        } catch (error) {
            return handleError(error, 'createAccount');
        }
    },

    /**
     * Update an account
     * @param {string} accountId - The account UUID
     * @param {Object} updates - Fields to update
     * @returns {Promise<Object>} Response object with updated account or error
     */
    async update(accountId, updates) {
        try {
            const client = getSupabaseClient();
            
            // Add updated_at timestamp
            updates.updated_at = new Date().toISOString();

            const { data, error } = await client
                .from('accounts')
                .update(updates)
                .eq('id', accountId)
                .select()
                .single();

            if (error) throw error;
            return successResponse(data, 'Account updated successfully');
        } catch (error) {
            return handleError(error, 'updateAccount');
        }
    },

    /**
     * Update last login timestamp
     * @param {string} accountId - The account UUID
     * @returns {Promise<Object>} Response object
     */
    async updateLastLogin(accountId) {
        try {
            const client = getSupabaseClient();
            const { error } = await client
                .from('accounts')
                .update({ last_login_at: new Date().toISOString() })
                .eq('id', accountId);

            if (error) throw error;
            return successResponse(null, 'Last login updated');
        } catch (error) {
            return handleError(error, 'updateLastLogin');
        }
    },

    /**
     * Authenticate a user (login)
     * NOTE: This is a basic implementation. In production:
     * - Use proper password hashing (bcrypt, argon2, etc.)
     * - Implement rate limiting
     * - Add brute force protection
     * - Consider using Supabase Auth instead
     * 
     * @param {string} username - Username
     * @param {string} password - Password (plain text - should be hashed)
     * @returns {Promise<Object>} Response with user data or error
     */
    async authenticate(username, password) {
        try {
            const result = await this.getByUsername(username);
            
            if (!result.success) {
                return handleError(new Error('Invalid username or password'), 'authenticate');
            }

            const user = result.data;

            // WARNING: This is insecure! Implement proper password verification
            if (user.password_hash !== password) {
                return handleError(new Error('Invalid username or password'), 'authenticate');
            }

            // Check if account is active
            if (!user.is_active) {
                return handleError(new Error('Account is inactive'), 'authenticate');
            }

            // Update last login
            await this.updateLastLogin(user.id);

            // Don't return password hash in response
            const { password_hash, ...userWithoutPassword } = user;
            
            return successResponse(userWithoutPassword, 'Authentication successful');
        } catch (error) {
            return handleError(error, 'authenticate');
        }
    },

    /**
     * Login - alias for authenticate
     * @param {string} username - Username
     * @param {string} password - Password
     * @returns {Promise<Object>} Response with user data or error
     */
    async login(username, password) {
        return this.authenticate(username, password);
    },

    /**
     * Signup - create a new account with validation
     * @param {Object} signupData - Signup information
     * @param {string} signupData.username - Username (required)
     * @param {string} signupData.password - Password (required)
     * @param {string} signupData.full_name - Full name (required)
     * @param {string} signupData.email - Email (optional)
     * @returns {Promise<Object>} Response with created account or error
     */
    async signup(signupData) {
        try {
            // Check if username already exists
            const existsResult = await this.usernameExists(signupData.username);
            
            if (existsResult.success && existsResult.data.exists) {
                return handleError(new Error('Username already exists'), 'signup');
            }

            // Create the account
            return await this.create(signupData);
        } catch (error) {
            return handleError(error, 'signup');
        }
    },

    /**
     * Delete an account (soft delete - set is_active to false)
     * @param {string} accountId - The account UUID
     * @returns {Promise<Object>} Response object
     */
    async softDelete(accountId) {
        return this.update(accountId, { is_active: false });
    },

    /**
     * Get all accounts (admin function)
     * @param {Object} filters - Optional filters
     * @returns {Promise<Object>} Response with array of accounts
     */
    async getAll(filters = {}) {
        try {
            const client = getSupabaseClient();
            let query = client.from('accounts').select('*');

            // Apply filters
            if (filters.role) query = query.eq('role', filters.role);
            if (filters.is_active !== undefined) query = query.eq('is_active', filters.is_active);
            if (filters.is_verified !== undefined) query = query.eq('is_verified', filters.is_verified);

            const { data, error } = await query.order('created_at', { ascending: false });

            if (error) throw error;
            
            // Remove password hashes from response
            const safeData = data.map(({ password_hash, ...account }) => account);
            
            return successResponse(safeData);
        } catch (error) {
            return handleError(error, 'getAllAccounts');
        }
    }
};

// ============================================================================
// COMMISSIONS MODULE
// ============================================================================

const Commissions = {
    /**
     * Get a commission by ID
     * @param {string} commissionId - The commission UUID
     * @returns {Promise<Object>} Response object with commission data or error
     */
    async getById(commissionId) {
        try {
            const client = getSupabaseClient();
            const { data, error } = await client
                .from('commissions')
                .select('*')
                .eq('id', commissionId)
                .single();

            if (error) throw error;
            return successResponse(data);
        } catch (error) {
            return handleError(error, 'getCommissionById');
        }
    },

    /**
     * Get all commissions for a specific account (client's commissions)
     * @param {string} accountId - The account UUID
     * @param {Object} options - Query options
     * @param {string} options.status - Filter by status
     * @param {string} options.project_type - Filter by project type
     * @param {boolean} options.ascending - Sort order (default: false - newest first)
     * @returns {Promise<Object>} Response with array of commissions
     */
    async getByAccount(accountId, options = {}) {
        try {
            const client = getSupabaseClient();
            let query = client
                .from('commissions')
                .select('*')
                .eq('account_id', accountId);

            // Apply filters
            if (options.status) query = query.eq('status', options.status);
            if (options.project_type) query = query.eq('project_type', options.project_type);

            // Apply sorting
            const ascending = options.ascending !== undefined ? options.ascending : false;
            query = query.order('created_at', { ascending });

            const { data, error } = await query;

            if (error) throw error;
            return successResponse(data);
        } catch (error) {
            return handleError(error, 'getCommissionsByAccount');
        }
    },

    /**
     * Alias for getByAccount for backward compatibility
     * @param {string} accountId - The account UUID
     * @returns {Promise<Object>} Response with commissions
     */
    async getByAccountId(accountId) {
        return this.getByAccount(accountId);
    },

    /**
     * Get commissions assigned to a specific developer
     * @param {string} developerId - The developer account UUID
     * @returns {Promise<Object>} Response with array of commissions
     */
    async getByDeveloperId(developerId) {
        try {
            const client = getSupabaseClient();
            const { data, error } = await client
                .from('commissions')
                .select('*')
                .eq('developer_id', developerId)
                .order('created_at', { ascending: false });

            if (error) throw error;
            return successResponse(data);
        } catch (error) {
            return handleError(error, 'getCommissionsByDeveloper');
        }
    },

    /**
     * Assign a developer to a commission
     * @param {string} commissionId - The commission UUID
     * @param {string} developerId - The developer account UUID
     * @returns {Promise<Object>} Response object
     */
    async assignDeveloper(commissionId, developerId) {
        try {
            const client = getSupabaseClient();
            const { data, error } = await client
                .from('commissions')
                .update({ 
                    developer_id: developerId,
                    status: 'in_progress',
                    updated_at: new Date().toISOString()
                })
                .eq('id', commissionId)
                .select()
                .single();

            if (error) throw error;
            return successResponse(data, 'Developer assigned successfully');
        } catch (error) {
            return handleError(error, 'assignDeveloper');
        }
    },

    /**
     * Create a new commission
     * @param {Object} commissionData - The commission information
     * @param {string} commissionData.account_id - Account UUID (required)
     * @param {string} commissionData.title - Commission title (required)
     * @param {string} commissionData.project_type - Type of project (required)
     * @param {string} commissionData.description - Project description
     * @param {number} commissionData.budget - Budget amount
     * @param {string} commissionData.deadline - Deadline date (ISO format)
     * @param {Array<string>} commissionData.technologies - Array of technologies
     * @param {string} commissionData.notes - Additional notes
     * @param {string} commissionData.priority - Priority level (default: 'normal')
     * @param {string} commissionData.image_url - Image URL
     * @param {string} commissionData.portfolio_url - Portfolio URL
     * @returns {Promise<Object>} Response object with created commission or error
     */
    async create(commissionData) {
        try {
            const client = getSupabaseClient();
            
            // Validate required fields
            if (!commissionData.account_id || !commissionData.title || !commissionData.project_type) {
                throw new Error('account_id, title, and project_type are required');
            }

            const insertData = {
                account_id: commissionData.account_id,
                title: commissionData.title,
                project_type: commissionData.project_type,
                description: commissionData.description || null,
                budget: commissionData.budget || null,
                deadline: commissionData.deadline || null,
                technologies: commissionData.technologies || null,
                notes: commissionData.notes || null,
                admin_notes: commissionData.admin_notes || null,
                image_url: commissionData.image_url || null,
                portfolio_url: commissionData.portfolio_url || null,
                priority: commissionData.priority || 'normal',
                status: 'pending'
            };

            const { data, error } = await client
                .from('commissions')
                .insert([insertData])
                .select()
                .single();

            if (error) throw error;
            return successResponse(data, 'Commission created successfully');
        } catch (error) {
            return handleError(error, 'createCommission');
        }
    },

    /**
     * Update a commission
     * @param {string} commissionId - The commission UUID
     * @param {Object} updates - Fields to update
     * @returns {Promise<Object>} Response object with updated commission or error
     */
    async update(commissionId, updates) {
        try {
            const client = getSupabaseClient();
            
            // Add updated_at timestamp
            updates.updated_at = new Date().toISOString();

            const { data, error } = await client
                .from('commissions')
                .update(updates)
                .eq('id', commissionId)
                .select()
                .single();

            if (error) throw error;
            return successResponse(data, 'Commission updated successfully');
        } catch (error) {
            return handleError(error, 'updateCommission');
        }
    },

    /**
     * Update commission status
     * @param {string} commissionId - The commission UUID
     * @param {string} status - New status (pending, in_progress, completed, cancelled, etc.)
     * @returns {Promise<Object>} Response object
     */
    async updateStatus(commissionId, status) {
        try {
            const updates = { status };
            
            // If status is completed, set completed_at timestamp
            if (status === 'completed') {
                updates.completed_at = new Date().toISOString();
            }
            
            return await this.update(commissionId, updates);
        } catch (error) {
            return handleError(error, 'updateCommissionStatus');
        }
    },

    /**
     * Delete a commission
     * @param {string} commissionId - The commission UUID
     * @returns {Promise<Object>} Response object
     */
    async delete(commissionId) {
        try {
            const client = getSupabaseClient();
            const { error } = await client
                .from('commissions')
                .delete()
                .eq('id', commissionId);

            if (error) throw error;
            return successResponse(null, 'Commission deleted successfully');
        } catch (error) {
            return handleError(error, 'deleteCommission');
        }
    },

    /**
     * Get all commissions (admin function)
     * @param {Object} filters - Optional filters
     * @returns {Promise<Object>} Response with array of commissions
     */
    async getAll(filters = {}) {
        try {
            const client = getSupabaseClient();
            let query = client.from('commissions').select('*');

            // Apply filters
            if (filters.status) query = query.eq('status', filters.status);
            if (filters.project_type) query = query.eq('project_type', filters.project_type);
            if (filters.priority) query = query.eq('priority', filters.priority);

            const { data, error } = await query.order('created_at', { ascending: false });

            if (error) throw error;
            return successResponse(data);
        } catch (error) {
            return handleError(error, 'getAllCommissions');
        }
    },

    /**
     * Search commissions by text
     * @param {string} searchText - Text to search for in title and description
     * @param {string} accountId - Optional account ID to filter by
     * @returns {Promise<Object>} Response with matching commissions
     */
    async search(searchText, accountId = null) {
        try {
            const client = getSupabaseClient();
            let query = client
                .from('commissions')
                .select('*')
                .or(`title.ilike.%${searchText}%,description.ilike.%${searchText}%`);

            if (accountId) {
                query = query.eq('account_id', accountId);
            }

            const { data, error } = await query.order('created_at', { ascending: false });

            if (error) throw error;
            return successResponse(data);
        } catch (error) {
            return handleError(error, 'searchCommissions');
        }
    }
};

// ============================================================================
// GAMES MODULE
// ============================================================================

const Games = {
    /**
     * Get a game by ID
     * @param {string} gameId - The game UUID
     * @returns {Promise<Object>} Response object with game data or error
     */
    async getById(gameId) {
        try {
            const client = getSupabaseClient();
            const { data, error } = await client
                .from('games')
                .select('*')
                .eq('id', gameId)
                .single();

            if (error) throw error;
            return successResponse(data);
        } catch (error) {
            return handleError(error, 'getGameById');
        }
    },

    /**
     * Get all games
     * @param {Object} options - Query options
     * @param {boolean} options.ascending - Sort order (default: false - newest first)
     * @returns {Promise<Object>} Response with array of games
     */
    async getAll(options = {}) {
        try {
            const client = getSupabaseClient();
            const ascending = options.ascending !== undefined ? options.ascending : false;
            
            const { data, error } = await client
                .from('games')
                .select('*')
                .order('created_at', { ascending });

            if (error) throw error;
            return successResponse(data);
        } catch (error) {
            return handleError(error, 'getAllGames');
        }
    },

    /**
     * Create a new game
     * @param {Object} gameData - The game information
     * @param {string} gameData.game_name - Name of the game (required)
     * @param {string} gameData.description - Game description
     * @param {string} gameData.image_id - Image identifier
     * @returns {Promise<Object>} Response object with created game or error
     */
    async create(gameData) {
        try {
            const client = getSupabaseClient();
            
            if (!gameData.game_name) {
                throw new Error('game_name is required');
            }

            const insertData = {
                game_name: gameData.game_name,
                description: gameData.description || null,
                image_id: gameData.image_id || null
            };

            const { data, error } = await client
                .from('games')
                .insert([insertData])
                .select()
                .single();

            if (error) throw error;
            return successResponse(data, 'Game created successfully');
        } catch (error) {
            return handleError(error, 'createGame');
        }
    },

    /**
     * Update a game
     * @param {string} gameId - The game UUID
     * @param {Object} updates - Fields to update
     * @returns {Promise<Object>} Response object with updated game or error
     */
    async update(gameId, updates) {
        try {
            const client = getSupabaseClient();
            
            // Add updated_at timestamp
            updates.updated_at = new Date().toISOString();

            const { data, error } = await client
                .from('games')
                .update(updates)
                .eq('id', gameId)
                .select()
                .single();

            if (error) throw error;
            return successResponse(data, 'Game updated successfully');
        } catch (error) {
            return handleError(error, 'updateGame');
        }
    },

    /**
     * Delete a game
     * @param {string} gameId - The game UUID
     * @returns {Promise<Object>} Response object
     */
    async delete(gameId) {
        try {
            const client = getSupabaseClient();
            const { error } = await client
                .from('games')
                .delete()
                .eq('id', gameId);

            if (error) throw error;
            return successResponse(null, 'Game deleted successfully');
        } catch (error) {
            return handleError(error, 'deleteGame');
        }
    },

    /**
     * Search games by name
     * @param {string} searchText - Text to search for in game name
     * @returns {Promise<Object>} Response with matching games
     */
    async search(searchText) {
        try {
            const client = getSupabaseClient();
            const { data, error } = await client
                .from('games')
                .select('*')
                .ilike('game_name', `%${searchText}%`)
                .order('game_name', { ascending: true });

            if (error) throw error;
            return successResponse(data);
        } catch (error) {
            return handleError(error, 'searchGames');
        }
    }
};

// ============================================================================
// DEVELOPER PROFILES MODULE
// ============================================================================

const DeveloperProfiles = {
    /**
     * Get a developer profile by ID
     * @param {string} profileId - The profile UUID
     * @returns {Promise<Object>} Response object
     */
    async getById(profileId) {
        try {
            const client = getSupabaseClient();
            const { data, error } = await client
                .from('developer_profiles')
                .select('*')
                .eq('id', profileId)
                .single();

            if (error) throw error;
            return successResponse(data);
        } catch (error) {
            return handleError(error, 'getDeveloperProfileById');
        }
    },

    /**
     * Get a developer profile by account ID
     * @param {string} accountId - The account UUID
     * @returns {Promise<Object>} Response object
     */
    async getByAccountId(accountId) {
        try {
            const client = getSupabaseClient();
            const { data, error } = await client
                .from('developer_profiles')
                .select('*')
                .eq('account_id', accountId)
                .single();

            if (error) throw error;
            return successResponse(data);
        } catch (error) {
            return handleError(error, 'getDeveloperProfileByAccountId');
        }
    },

    /**
     * Get all developer profiles
     * @param {Object} filters - Optional filters
     * @returns {Promise<Object>} Response with array of profiles
     */
    async getAll(filters = {}) {
        try {
            const client = getSupabaseClient();
            let query = client.from('developer_profiles').select('*');

            // Apply filters
            if (filters.status) query = query.eq('status', filters.status);
            if (filters.is_available !== undefined) query = query.eq('is_available', filters.is_available);
            if (filters.specialty) query = query.contains('specialties', [filters.specialty]);

            const { data, error } = await query.order('created_at', { ascending: false });

            if (error) throw error;
            return successResponse(data);
        } catch (error) {
            return handleError(error, 'getAllDeveloperProfiles');
        }
    },

    /**
     * Create a new developer profile
     * @param {Object} profileData - The profile information
     * @returns {Promise<Object>} Response object
     */
    async create(profileData) {
        try {
            const client = getSupabaseClient();
            
            // Validate required fields
            if (!profileData.account_id || !profileData.full_name || !profileData.contact_email) {
                throw new Error('account_id, full_name, and contact_email are required');
            }

            const insertData = {
                account_id: profileData.account_id,
                full_name: profileData.full_name,
                contact_email: profileData.contact_email,
                contact_phone: profileData.contact_phone || null,
                bio: profileData.bio || null,
                profile_image_url: profileData.profile_image_url || null,
                years_of_experience: profileData.years_of_experience || 0,
                specialties: profileData.specialties || [],
                skills: profileData.skills || [],
                linkedin_url: profileData.linkedin_url || null,
                github_url: profileData.github_url || null,
                portfolio_url: profileData.portfolio_url || null,
                facebook_url: profileData.facebook_url || null,
                availability: profileData.availability || null,
                preferred_work_type: profileData.preferred_work_type || null,
                hourly_rate: profileData.hourly_rate || null,
                is_available: profileData.is_available !== undefined ? profileData.is_available : true,
                education: profileData.education || null,
                certifications: profileData.certifications || null,
                languages_spoken: profileData.languages_spoken || ['English'],
                resume_url: profileData.resume_url || null,
                status: profileData.status || 'active',
                approved_by: profileData.approved_by || null,
                approved_at: profileData.approved_at || new Date().toISOString()
            };

            const { data, error } = await client
                .from('developer_profiles')
                .insert([insertData])
                .select()
                .single();

            if (error) throw error;
            return successResponse(data, 'Developer profile created successfully');
        } catch (error) {
            return handleError(error, 'createDeveloperProfile');
        }
    },

    /**
     * Update a developer profile
     * @param {string} profileId - The profile UUID
     * @param {Object} updates - Fields to update
     * @returns {Promise<Object>} Response object
     */
    async update(profileId, updates) {
        try {
            const client = getSupabaseClient();
            
            // Add updated_at timestamp
            updates.updated_at = new Date().toISOString();

            const { data, error } = await client
                .from('developer_profiles')
                .update(updates)
                .eq('id', profileId)
                .select()
                .single();

            if (error) throw error;
            return successResponse(data, 'Developer profile updated successfully');
        } catch (error) {
            return handleError(error, 'updateDeveloperProfile');
        }
    },

    /**
     * Delete a developer profile
     * @param {string} profileId - The profile UUID
     * @returns {Promise<Object>} Response object
     */
    async delete(profileId) {
        try {
            const client = getSupabaseClient();
            const { error } = await client
                .from('developer_profiles')
                .delete()
                .eq('id', profileId);

            if (error) throw error;
            return successResponse(null, 'Developer profile deleted successfully');
        } catch (error) {
            return handleError(error, 'deleteDeveloperProfile');
        }
    }
};

// ============================================================================
// DEVELOPER APPLICATIONS MODULE
// ============================================================================

const DeveloperApplications = {
    /**
     * Submit a new developer application
     * @param {Object} applicationData - The application information
     * @returns {Promise<Object>} Response object
     */
    async create(applicationData) {
        try {
            const client = getSupabaseClient();
            
            // Validate required fields
            if (!applicationData.full_name || !applicationData.email || !applicationData.resume_url || !applicationData.specialties) {
                throw new Error('Full name, email, resume, and at least one specialty are required');
            }

            const insertData = {
                account_id: applicationData.account_id || null,
                full_name: applicationData.full_name,
                email: applicationData.email,
                phone_number: applicationData.phone_number || null,
                linkedin_url: applicationData.linkedin_url || null,
                github_url: applicationData.github_url || null,
                portfolio_url: applicationData.portfolio_url || null,
                facebook_url: applicationData.facebook_url || null,
                specialties: applicationData.specialties,
                years_of_experience: applicationData.years_of_experience || 0,
                resume_url: applicationData.resume_url,
                cover_letter: applicationData.cover_letter || null,
                availability: applicationData.availability || null,
                hourly_rate: applicationData.hourly_rate || null,
                preferred_work_type: applicationData.preferred_work_type || null,
                status: 'pending'
            };

            const { data, error } = await client
                .from('developer_applications')
                .insert([insertData])
                .select()
                .single();

            if (error) throw error;
            return successResponse(data, 'Application submitted successfully');
        } catch (error) {
            return handleError(error, 'createDeveloperApplication');
        }
    },

    /**
     * Get an application by ID
     * @param {string} applicationId - The application UUID
     * @returns {Promise<Object>} Response object
     */
    async getById(applicationId) {
        try {
            const client = getSupabaseClient();
            const { data, error } = await client
                .from('developer_applications')
                .select('*')
                .eq('id', applicationId)
                .single();

            if (error) throw error;
            return successResponse(data);
        } catch (error) {
            return handleError(error, 'getDeveloperApplicationById');
        }
    },

    /**
     * Get applications by account ID
     * @param {string} accountId - The account UUID
     * @returns {Promise<Object>} Response object
     */
    async getByAccountId(accountId) {
        try {
            const client = getSupabaseClient();
            const { data, error } = await client
                .from('developer_applications')
                .select('*')
                .eq('account_id', accountId)
                .order('created_at', { ascending: false });

            if (error) throw error;
            return successResponse(data);
        } catch (error) {
            return handleError(error, 'getDeveloperApplicationsByAccount');
        }
    },

    /**
     * Get all applications with optional filtering
     * @param {Object} filters - Optional filters
     * @returns {Promise<Object>} Response with applications
     */
    async getAll(filters = {}) {
        try {
            const client = getSupabaseClient();
            let query = client.from('developer_applications').select('*');

            // Apply filters
            if (filters.status) query = query.eq('status', filters.status);
            if (filters.specialty) query = query.contains('specialties', [filters.specialty]);
            if (filters.min_experience) query = query.gte('years_of_experience', filters.min_experience);

            const { data, error } = await query.order('created_at', { ascending: false });

            if (error) throw error;
            return successResponse(data);
        } catch (error) {
            return handleError(error, 'getAllDeveloperApplications');
        }
    },

    /**
     * Update application status (admin function)
     * @param {string} applicationId - The application UUID
     * @param {string} status - New status (pending, approved, rejected, interviewing)
     * @param {string} adminNotes - Optional admin notes
     * @param {string} reviewedBy - Admin user ID
     * @returns {Promise<Object>} Response object
     */
    async updateStatus(applicationId, status, adminNotes = null, reviewedBy = null) {
        try {
            const client = getSupabaseClient();
            
            // First, get the application data
            const appResult = await this.getById(applicationId);
            if (!appResult.success) {
                throw new Error('Application not found');
            }
            
            const application = appResult.data;
            
            // Update application status
            const updates = {
                status: status,
                reviewed_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            };

            if (adminNotes) updates.admin_notes = adminNotes;
            if (reviewedBy) updates.reviewed_by = reviewedBy;

            const { data, error } = await client
                .from('developer_applications')
                .update(updates)
                .eq('id', applicationId)
                .select()
                .single();

            if (error) throw error;

            // If approved, update account role and create developer profile
            if (status === 'approved' && application.account_id) {
                // Update account role to developer
                const accountUpdates = {
                    role: 'developer'
                };
                await Accounts.update(application.account_id, accountUpdates);

                // Check if developer profile already exists
                const existingProfile = await DeveloperProfiles.getByAccountId(application.account_id);
                
                if (!existingProfile.success || !existingProfile.data) {
                    // Create developer profile
                    const profileData = {
                        account_id: application.account_id,
                        full_name: application.full_name,
                        contact_email: application.email,
                        contact_phone: application.phone_number,
                        bio: application.cover_letter,
                        years_of_experience: application.years_of_experience,
                        specialties: application.specialties,
                        linkedin_url: application.linkedin_url,
                        github_url: application.github_url,
                        portfolio_url: application.portfolio_url,
                        facebook_url: application.facebook_url,
                        availability: application.availability,
                        preferred_work_type: application.preferred_work_type,
                        hourly_rate: application.hourly_rate,
                        resume_url: application.resume_url,
                        is_available: true,
                        status: 'active',
                        approved_by: reviewedBy,
                        approved_at: new Date().toISOString()
                    };

                    await DeveloperProfiles.create(profileData);
                }
            }

            return successResponse(data, 'Application status updated');
        } catch (error) {
            return handleError(error, 'updateApplicationStatus');
        }
    },

    /**
     * Delete an application
     * @param {string} applicationId - The application UUID
     * @returns {Promise<Object>} Response object
     */
    async delete(applicationId) {
        try {
            const client = getSupabaseClient();
            const { error } = await client
                .from('developer_applications')
                .delete()
                .eq('id', applicationId);

            if (error) throw error;
            return successResponse(null, 'Application deleted successfully');
        } catch (error) {
            return handleError(error, 'deleteDeveloperApplication');
        }
    },

    /**
     * Search applications by name or email
     * @param {string} searchText - Text to search for
     * @returns {Promise<Object>} Response with matching applications
     */
    async search(searchText) {
        try {
            const client = getSupabaseClient();
            const { data, error } = await client
                .from('developer_applications')
                .select('*')
                .or(`full_name.ilike.%${searchText}%,email.ilike.%${searchText}%`)
                .order('created_at', { ascending: false });

            if (error) throw error;
            return successResponse(data);
        } catch (error) {
            return handleError(error, 'searchDeveloperApplications');
        }
    }
};

// ============================================================================
// EXPORTS
// ============================================================================

// ============================================================================
// PROJECTS MODULE
// ============================================================================

const Projects = {
    /**
     * Get all projects
     * @param {Object} options - Query options
     * @param {boolean} options.featuredOnly - Only return featured projects
     * @param {string} options.status - Filter by status
     * @returns {Promise<Object>} Response with projects array
     */
    async getAll(options = {}) {
        try {
            const client = getSupabaseClient();
            let query = client.from('projects').select('*').order('created_at', { ascending: false });
            
            if (options.featuredOnly) {
                query = query.eq('featured', true);
            }
            
            if (options.status) {
                query = query.eq('status', options.status);
            }
            
            const { data, error } = await query;
            
            if (error) throw error;
            return successResponse(data);
        } catch (error) {
            return handleError(error, 'getAll');
        }
    },

    /**
     * Get a project by ID
     * @param {number} id - Project ID
     * @returns {Promise<Object>} Response with project data
     */
    async getById(id) {
        try {
            const client = getSupabaseClient();
            const { data, error } = await client
                .from('projects')
                .select('*')
                .eq('id', id)
                .single();
            
            if (error) throw error;
            return successResponse(data);
        } catch (error) {
            return handleError(error, 'getById');
        }
    },

    /**
     * Create a new project
     * @param {Object} projectData - Project information
     * @returns {Promise<Object>} Response with created project
     */
    async create(projectData) {
        try {
            const client = getSupabaseClient();
            
            if (!projectData.title) {
                throw new Error('Project title is required');
            }
            
            const insertData = {
                title: projectData.title,
                description: projectData.description || null,
                image_url: projectData.image_url || null,
                project_url: projectData.project_url || null,
                technologies: projectData.technologies || null,
                status: projectData.status || 'completed',
                featured: projectData.featured || false
            };
            
            const { data, error } = await client
                .from('projects')
                .insert([insertData])
                .select()
                .single();
            
            if (error) throw error;
            return successResponse(data, 'Project created successfully');
        } catch (error) {
            return handleError(error, 'create');
        }
    },

    /**
     * Update a project
     * @param {number} id - Project ID
     * @param {Object} updates - Fields to update
     * @returns {Promise<Object>} Response with updated project
     */
    async update(id, updates) {
        try {
            const client = getSupabaseClient();
            
            const { data, error } = await client
                .from('projects')
                .update(updates)
                .eq('id', id)
                .select()
                .single();
            
            if (error) throw error;
            return successResponse(data, 'Project updated successfully');
        } catch (error) {
            return handleError(error, 'update');
        }
    },

    /**
     * Delete a project
     * @param {number} id - Project ID
     * @returns {Promise<Object>} Response
     */
    async delete(id) {
        try {
            const client = getSupabaseClient();
            const { error } = await client
                .from('projects')
                .delete()
                .eq('id', id);
            
            if (error) throw error;
            return successResponse(null, 'Project deleted successfully');
        } catch (error) {
            return handleError(error, 'delete');
        }
    },

    /**
     * Get project statistics
     * @returns {Promise<Object>} Response with stats
     */
    async getStats() {
        try {
            const client = getSupabaseClient();
            const { data, error } = await client.from('projects').select('status, featured');
            
            if (error) throw error;
            
            const stats = {
                total: data.length,
                completed: data.filter(p => p.status === 'completed').length,
                inProgress: data.filter(p => p.status === 'in-progress').length,
                planned: data.filter(p => p.status === 'planned').length,
                featured: data.filter(p => p.featured).length
            };
            
            return successResponse(stats);
        } catch (error) {
            return handleError(error, 'getStats');
        }
    }
};

// ============================================================================
// REQUESTS MODULE
// ============================================================================

const Requests = {
    /**
     * Get all requests
     * @param {Object} options - Query options
     * @param {string} options.status - Filter by status
     * @param {string} options.type - Filter by request type
     * @param {string} options.priority - Filter by priority
     * @returns {Promise<Object>} Response with requests array
     */
    async getAll(options = {}) {
        try {
            const client = getSupabaseClient();
            let query = client.from('requests').select('*').order('created_at', { ascending: false });
            
            if (options.status) {
                query = query.eq('status', options.status);
            }
            
            if (options.type) {
                query = query.eq('request_type', options.type);
            }
            
            if (options.priority) {
                query = query.eq('priority', options.priority);
            }
            
            const { data, error } = await query;
            
            if (error) throw error;
            return successResponse(data);
        } catch (error) {
            return handleError(error, 'getAll');
        }
    },

    /**
     * Get a request by ID
     * @param {number} id - Request ID
     * @returns {Promise<Object>} Response with request data
     */
    async getById(id) {
        try {
            const client = getSupabaseClient();
            const { data, error } = await client
                .from('requests')
                .select('*')
                .eq('id', id)
                .single();
            
            if (error) throw error;
            return successResponse(data);
        } catch (error) {
            return handleError(error, 'getById');
        }
    },

    /**
     * Create a new request
     * @param {Object} requestData - Request information
     * @returns {Promise<Object>} Response with created request
     */
    async create(requestData) {
        try {
            const client = getSupabaseClient();
            
            if (!requestData.name || !requestData.email || !requestData.message) {
                throw new Error('Name, email, and message are required');
            }
            
            const insertData = {
                name: requestData.name,
                email: requestData.email,
                subject: requestData.subject || null,
                message: requestData.message,
                request_type: requestData.request_type || 'inquiry',
                priority: requestData.priority || 'medium',
                status: 'pending',
                deadline: requestData.deadline || null,
                offered_price: requestData.offered_price || null
            };
            
            const { data, error } = await client
                .from('requests')
                .insert([insertData])
                .select()
                .single();
            
            if (error) throw error;
            return successResponse(data, 'Request submitted successfully');
        } catch (error) {
            return handleError(error, 'create');
        }
    },

    /**
     * Update a request
     * @param {number} id - Request ID
     * @param {Object} updates - Fields to update
     * @returns {Promise<Object>} Response with updated request
     */
    async update(id, updates) {
        try {
            const client = getSupabaseClient();
            
            const { data, error } = await client
                .from('requests')
                .update(updates)
                .eq('id', id)
                .select()
                .single();
            
            if (error) throw error;
            return successResponse(data, 'Request updated successfully');
        } catch (error) {
            return handleError(error, 'update');
        }
    },

    /**
     * Delete a request
     * @param {number} id - Request ID
     * @returns {Promise<Object>} Response
     */
    async delete(id) {
        try {
            const client = getSupabaseClient();
            const { error } = await client
                .from('requests')
                .delete()
                .eq('id', id);
            
            if (error) throw error;
            return successResponse(null, 'Request deleted successfully');
        } catch (error) {
            return handleError(error, 'delete');
        }
    },

    /**
     * Get request statistics
     * @returns {Promise<Object>} Response with stats
     */
    async getStats() {
        try {
            const client = getSupabaseClient();
            const { data, error } = await client.from('requests').select('status, priority');
            
            if (error) throw error;
            
            const stats = {
                total: data.length,
                pending: data.filter(r => r.status === 'pending').length,
                inReview: data.filter(r => r.status === 'in-review').length,
                responded: data.filter(r => r.status === 'responded').length,
                closed: data.filter(r => r.status === 'closed').length,
                high: data.filter(r => r.priority === 'high').length,
                medium: data.filter(r => r.priority === 'medium').length,
                low: data.filter(r => r.priority === 'low').length
            };
            
            return successResponse(stats);
        } catch (error) {
            return handleError(error, 'getStats');
        }
    }
};

// Export the database module
const Database = {
    // Expose modules (lowercase for easier access)
    accounts: Accounts,
    commissions: Commissions,
    games: Games,
    developerApplications: DeveloperApplications,
    developerProfiles: DeveloperProfiles,
    projects: Projects,
    requests: Requests,
    
    // Also expose with capital letters for preference
    Accounts,
    Commissions,
    Games,
    DeveloperApplications,
    DeveloperProfiles,
    Projects,
    Requests,
    
    // Utility methods
    getClient: getSupabaseClient,
    
    // Configuration
    config: DB_CONFIG
};

// For ES6 modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Database;
}

// For browser global
if (typeof window !== 'undefined') {
    window.Database = Database;
    console.log('✓ Database module loaded successfully', {
        accounts: typeof Database.accounts,
        commissions: typeof Database.commissions,
        games: typeof Database.games,
        developerApplications: typeof Database.developerApplications,
        developerProfiles: typeof Database.developerProfiles,
        hasLogin: typeof Database.accounts?.login === 'function',
        hasSignup: typeof Database.accounts?.signup === 'function'
    });
}
