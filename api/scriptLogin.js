class CredentialManager {
    constructor() {
       this.credentials = [];
        this.init();
    }

    init() {
       this.bindEvents();
     this.loadCredentialsFromBackend();
    }
    
    bindEvents() {
        
        // Modal events
        document.getElementById('addNewBtn').addEventListener('click', () => this.showForm());
        // document.getElementById('addNewBtn').addEventListener('click', () => this.openModal());
        document.getElementById('cancelBtn').addEventListener('click', () => this.closeModal());
        document.getElementById('modalOverlay').addEventListener('click', (e) => {
            if (e.target.id === 'modalOverlay') this.closeModal();
        });

        // Add credential pair button
        document.getElementById('addCredentialBtn').addEventListener('click', () => this.addCredentialPair());

        // Form submission
        document.getElementById('credentialForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addCredential();
        });

        // Search functionality
        document.querySelector('.search-bar').addEventListener('input', (e) => {
            this.filterCredentials(e.target.value);
        });

        // Escape key to close modal
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') this.closeModal();
        });

       document.getElementById('credentialsList').addEventListener('click', function(e) {
    if (e.target.classList.contains('remove-credential-btn')) {
        const pair = e.target.closest('.credential-pair');
        if (this.children.length > 1) {
            pair.remove();
            credentialManager.updateRemoveButtons();
        }
    }
});
    }

    openModal() {
        document.getElementById('modalOverlay').classList.add('active');
        document.getElementById('title').focus();
    }

    closeModal() {
        document.getElementById('modalOverlay').classList.remove('active');
        document.getElementById('credentialForm').reset();
        this.resetCredentialPairs();
    }

    addCredentialPair() {
        const credentialsList = document.getElementById('credentialsList');
        const pairCount = credentialsList.children.length;
        
        const newPair = document.createElement('div');
        newPair.className = 'credential-pair';
        newPair.innerHTML = `
            <div class="form-row">
                <div class="form-group">
                    <label>Username</label>
                    <input type="text" name="usernames[]" required>
                </div>
                <div class="form-group">
                    <label>Password</label>
                    <input type="password" name="passwords[]" required>
                </div>
                <button type="button" class="remove-credential-btn" onclick="removeCredentialPair(this)">×</button>
            </div>
        `;
        
        credentialsList.appendChild(newPair);
        this.updateRemoveButtons();
    }

    updateRemoveButtons() {
        const pairs = document.querySelectorAll('.credential-pair');
        pairs.forEach((pair, index) => {
            const removeBtn = pair.querySelector('.remove-credential-btn');
            if (pairs.length > 1) {
                removeBtn.style.display = 'flex';
            } else {
                removeBtn.style.display = 'none';
            }
        });
    }

    resetCredentialPairs() {
        const credentialsList = document.getElementById('credentialsList');
        credentialsList.innerHTML = `
            <div class="credential-pair">
                <div class="form-row">
                    <div class="form-group">
                        <label>Username</label>
                        <input type="text" name="usernames[]" required>
                    </div>
                    <div class="form-group">
                        <label>Password</label>
                        <input type="password" name="passwords[]" required>
                    </div>
                    <button type="button" class="remove-credential-btn" onclick="removeCredentialPair(this)" style="display: none;">×</button>
                </div>
            </div>
        `;
    }
 

     async addCredential() {
    const formData = new FormData(document.getElementById('credentialForm'));

    // Pick single username/password
    const mainUsername = formData.get('username');
    const mainPassword = formData.get('password');

    // Pick multiple pairs
    const usernames = formData.getAll('usernames[]');
    const passwords = formData.getAll('passwords[]');

    // Merge them together
    const credentials = [];

    if (mainUsername && mainPassword) {
        credentials.push({ username: mainUsername, password: mainPassword });
    }

    usernames.forEach((u, i) => {
        if (u && passwords[i]) {
            credentials.push({ username: u, password: passwords[i] });
        }
    });

    const credential = {
        title: formData.get('title'),
        credentials: credentials,
        website: formData.get('website'),
        notes: formData.get('notes')
    };

    try {
        const response = await fetch('/api/CSCampaignManager/save_credentials.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(credential)
        });
        const data = await response.json();
        if (data.success) {
            this.showNotification('Credential added successfully!');
            this.closeModal();
            this.loadCredentialsFromBackend(); // reload
        } else {
            this.showNotification('Failed to add credential2', 'error');
        }
    } catch (error) {
        this.showNotification('Failed to add credential1', 'error');
        console.error(error);
    }
}

   async deleteCredential(id) {
    if (!confirm('Are you sure you want to delete this credential?')) return;

    console.log('Deleting credential with ID:', id); // Debugging log

    try {
        const res = await fetch('/api/CSCampaignManager/delete_credential.php', {
            method: 'POST', // Assuming POST is used for delete action
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        });

        const result = await res.json();
        console.log('Delete Response:', result); // Debugging log

        if (result.success) {
            this.showNotification('Credential deleted successfully!');
            this.loadCredentialsFromBackend(); // Reload data
        } else {
            this.showNotification(result.message || 'Failed to delete credential', 'error');
        }
    } catch (e) {
        console.error('Delete error:', e);
        this.showNotification('Failed to delete credential', 'error');
    }
}

    editCredential(id) {
        const credential = this.credentials.find(cred => cred.id === id);
        if (credential) {
            document.getElementById('title').value = credential.title;
            document.getElementById('website').value = credential.website || '';
            document.getElementById('notes').value = credential.notes || '';
            
            // Populate multiple credentials
            this.populateCredentialPairs(credential.credentials || [{ username: credential.username || '', password: credential.password || '' }]);
            
            // Change form to edit mode
            const form = document.getElementById('credentialForm');
            form.dataset.editId = id;
            document.querySelector('.modal h2').textContent = 'EDIT CREDENTIALS';
            document.querySelector('.submit-btn').textContent = 'Update';
            
            this.openModal();
        }
    }

    populateCredentialPairs(credentials) {
        const credentialsList = document.getElementById('credentialsList');
        credentialsList.innerHTML = '';
        
        credentials.forEach((cred, index) => {
            const pair = document.createElement('div');
            pair.className = 'credential-pair';
            pair.innerHTML = `
                <div class="form-row">
                    <div class="form-group">
                        <label>Username</label>
                        <input type="text" name="usernames[]" value="${this.escapeHtml(cred.username)}" required>
                    </div>
                    <div class="form-group">
                        <label>Password</label>
                        <input type="password" name="passwords[]" value="${this.escapeHtml(cred.password)}" required>
                    </div>
                    <button type="button" class="remove-credential-btn" onclick="removeCredentialPair(this)" ${credentials.length === 1 ? 'style="display: none;"' : ''}>×</button>
                </div>
            `;
            credentialsList.appendChild(pair);
        });
    }

    copyToClipboard(text) {
        navigator.clipboard.writeText(text).then(() => {
            this.showNotification('Copied to clipboard!');
        }).catch(() => {
            this.showNotification('Failed to copy to clipboard', 'error');
        });
    }

    filterCredentials(searchTerm) {
        const cards = document.querySelectorAll('.credential-card');
        cards.forEach(card => {
            const title = card.querySelector('.credential-title').textContent.toLowerCase();
            const credentialItems = card.querySelectorAll('.credential-item');
            let hasMatch = title.includes(searchTerm.toLowerCase());
            
            // Check if any username matches
            credentialItems.forEach(item => {
                const username = item.querySelector('.info-value').textContent.toLowerCase();
                if (username.includes(searchTerm.toLowerCase())) {
                    hasMatch = true;
                }
            });
            
            if (hasMatch) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    }

    renderCredentials() {
        const grid = document.getElementById('credentialsGrid');
        grid.innerHTML = '';

        if (this.credentials.length === 0) {
            grid.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 2rem; color: #666;">
                    <p>No credentials saved yet. Click "ADD NEW" to get started!</p>
                </div>
            `;
            return;
        }

        this.credentials.forEach(credential => {
            const card = document.createElement('div');
            card.className = 'credential-card';
            card.innerHTML = `
                <div class="credential-header">
                    <div class="credential-title">${this.escapeHtml(credential.title)}</div>
                    <div class="credential-actions">
                        <button class="action-btn" onclick="credentialManager.editCredential(${credential.id})" title="Edit">
                            ✏️
                        </button>
                        <button class="action-btn" onclick="credentialManager.deleteCredential(${credential.id})" title="Delete">
                            🗑️
                        </button>
                    </div>
                </div>
                <div class="credential-info">
                    <div class="multiple-credentials">
                        ${this.renderCredentialPairs(credential)}
                    </div>
                    ${credential.website ? `
                    <div class="info-row">
                        <span class="info-label">Website</span>
                        <span class="info-value" onclick="window.open('${this.escapeHtml(credential.website)}', '_blank')" title="Click to open">
                            ${this.escapeHtml(credential.website)}
                        </span>
                    </div>
                    ` : ''}
                    ${credential.notes ? `
                    <div class="info-row">
                        <span class="info-label">Notes</span>
                        <span class="info-value">${this.escapeHtml(credential.notes)}</span>
                    </div>
                    ` : ''}
                </div>
            `;
            grid.appendChild(card);
        });
    }

    renderCredentialPairs(credential) {
        const credentials = credential.credentials || [{ username: credential.username || '', password: credential.password || '' }];
        
        return credentials.map((cred, index) => `
            <div class="credential-item">
                <div style="display: flex; align-items: center; gap: 1rem; flex: 1;">
                    <div style="display: flex; align-items: center; gap: 0.5rem;">
                        <span class="info-label">Username:</span>
                        <span class="info-value" onclick="credentialManager.copyToClipboard('${this.escapeHtml(cred.username)}')" title="Click to copy">
                            ${this.escapeHtml(cred.username)}
                        </span>
                    </div>
                    <div style="display: flex; align-items: center; gap: 0.5rem;">
                        <span class="info-label">Password:</span>
                        <span class="info-value password-value" 
                              onclick="credentialManager.copyToClipboard('${this.escapeHtml(cred.password).replace(/'/g, '&#39;')}')" 
                              title="Click to copy password">
                            ${this.escapeHtml(cred.password)}
                        </span>
                        <button class="copy-btn" onclick="credentialManager.copyToClipboard('${this.escapeHtml(cred.password).replace(/'/g, '&#39;')}')" title="Copy password">
                            📋
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    showNotification(message, type = 'success') {
        // Create notification element
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 1.5rem;
            background-color: ${type === 'success' ? '#4CAF50' : '#f44336'};
            color: white;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
            z-index: 10000;
            animation: slideIn 0.3s ease;
        `;
        notification.textContent = message;

        // Add animation styles
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(style);

        document.body.appendChild(notification);

        // Remove notification after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideIn 0.3s ease reverse';
            setTimeout(() => {
                document.body.removeChild(notification);
                document.head.removeChild(style);
            }, 300);
        }, 3000);
    }

  async loadCredentialsFromBackend() {
    try {
        const res = await fetch('/api/CSCampaignManager/get_credentials.php'); 
        this.credentials = await res.json();
        this.renderCredentials();
    } catch (e) {
        this.showNotification('Failed to load credentials from backend', 'error');
    }
}

    saveCredentials() {
        try {
            localStorage.setItem('credentials', JSON.stringify(this.credentials));
        } catch (error) {
            console.error('Error saving credentials:', error);
        }
    }

    getDefaultCredentials() {
        return [
            {
                id: 1,
                title: 'Gmail Account',
                credentials: [
                    { username: 'user@gmail.com', password: 'mySecurePassword123' },
                    { username: 'backup@gmail.com', password: 'backupPass456' }
                ],
                website: 'https://gmail.com',
                notes: 'Personal email account',
                createdAt: new Date().toISOString()
            },
            {
                id: 2,
                title: 'Facebook',
                credentials: [
                    { username: 'john.doe', password: 'facebookPass456' }
                ],
                website: 'https://facebook.com',
                notes: 'Social media account',
                createdAt: new Date().toISOString()
            },
            {
                id: 3,
                title: 'Work Portal',
                credentials: [
                    { username: 'employee001', password: 'workPassword789' },
                    { username: 'admin001', password: 'adminPass999' },
                    { username: 'temp001', password: 'tempPass111' }
                ],
                website: 'https://company-portal.com',
                notes: 'Company internal portal',
                createdAt: new Date().toISOString()
            },
            {
                id: 4,
                title: 'Online Banking',
                credentials: [
                    { username: 'account-holder', password: 'bankingSecure999' }
                ],
                website: 'https://bank.com',
                notes: 'Primary bank account',
                createdAt: new Date().toISOString()
            },
            {
                id: 5,
                title: 'Netflix',
                credentials: [
                    { username: 'streaminguser', password: 'netflixPass555' },
                    { username: 'family.member', password: 'familyPass777' }
                ],
                website: 'https://netflix.com',
                notes: 'Family streaming account',
                createdAt: new Date().toISOString()
            },
            {
                id: 6,
                title: 'GitHub',
                credentials: [
                    { username: 'developer123', password: 'codePassword333' }
                ],
                website: 'https://github.com',
                notes: 'Code repository access',
                createdAt: new Date().toISOString()
            }
        ];
    }
   showForm() {
    // Reset form fields
    document.getElementById('credentialForm').reset();
    this.resetCredentialPairs();

    // Set modal title and button text for "create" mode
    const modalTitle = document.querySelector('.modal h2');
    if (modalTitle) {
        modalTitle.textContent ="Add New Credential";
    } else {
        console.warn('Modal title (.modal h2) not found');
    }

    const submitBtn = document.querySelector('.submit-btn');
    if (submitBtn) {
        submitBtn.textContent = 'Submit';
    } else {
        console.warn('Submit button (.submit-btn) not found');
    }

    // Remove edit mode flag
    delete document.getElementById('credentialForm').dataset.editId;

    this.openModal();
}
}


// Global function for removing credential pairs
function removeCredentialPair(button) {
    const pair = button.closest('.credential-pair');
    const credentialsList = document.getElementById('credentialsList');
    
    if (credentialsList.children.length > 1) {
        pair.remove();
        credentialManager.updateRemoveButtons();
    }
    
}
// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    const credentialManager = new CredentialManager();
});