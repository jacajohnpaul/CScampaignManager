// script.backend.js
// Drop-in replacement for existing script.js that uses a PHP backend instead of localStorage.

class CampaignManager {
    constructor() {
        this.apiBase = '/api/campaigns.php'; // adjust if your api path differs
        this.campaigns = [];
        this.currentEditId = null;
        this.currentView = 'list';
        this.init();
    }

    async init() {
        await this.fetchAndRender();
        this.attachEventListeners();
    }

    attachEventListeners() {
        document.getElementById('campaignFormElement').addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.saveCampaign();
        });

        const searchInput = document.getElementById('searchInput');
        searchInput.addEventListener('input', (e) => this.searchCampaigns(e.target.value));
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.searchCampaigns(e.target.value);
        });
    }

    // Backend calls
    async fetchCampaigns(query = '') {
        const url = query ? `${this.apiBase}?q=${encodeURIComponent(query)}` : this.apiBase;
        const res = await fetch(url);
        if (!res.ok) throw new Error('Failed to fetch campaigns');
        return await res.json();
    }

    async fetchAndRender(query = '') {
        this.campaigns = await this.fetchCampaigns(query);
        this.renderCampaigns();
    }

    async createCampaign(data) {
        const res = await fetch(this.apiBase, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.error || 'Failed to create');
        }
        return await res.json();
    }

    async updateCampaign(id, data) {
        const res = await fetch(`${this.apiBase}?id=${encodeURIComponent(id)}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.error || 'Failed to update');
        }
        return await res.json();
    }

    async deleteCampaign(id) {
        const res = await fetch(`${this.apiBase}?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
        if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.error || 'Failed to delete');
        }
        return await res.json();
    }

    // Form + validation (mirrors the original file)
    async saveCampaign() {
        const formData = this.getFormData();
        if (!this.validateForm(formData)) return;

        try {
            if (this.currentEditId) {
                await this.updateCampaign(this.currentEditId, formData);
                this.showNotification('Campaign updated successfully!', 'success');
            } else {
                await this.createCampaign(formData);
                this.showNotification('Campaign created successfully!', 'success');
            }
            this.resetForm();
            this.showCampaignList();
            await this.fetchAndRender();
        } catch (e) {
            this.showNotification(e.message, 'error');
        }
    }

    getFormData() {
        const form = document.getElementById('campaignFormElement');
        const fd = new FormData(form);
        const d = {};
        for (let [k,v] of fd.entries()) d[k] = v.trim();
        return d;
    }

    validateForm(data) {
        const required = ['campaignName','companyName','productName','platform','vendorSlug','category','tfn',];
        for (let f of required) {
            if (!data[f] || data[f].trim() === '') {
                this.showNotification(`${this.getFieldLabel(f)} is required!`, 'error');
                return false;
            }
        }
        // if (data.emailWorkmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.emailWorkmail)) {
        //     this.showNotification('Please enter a valid email address!', 'error');
        //     return false;
        // }
        return true;
    }

    getFieldLabel(fieldName) {
        const labels = {
            'campaignName': 'Campaign Name',
            'companyName': 'Company Name',
            'productName': 'Product Name',
            'platform': 'Platform',
            'vendorSlug': 'Vendor ID/Slug',
            'category': 'Category',
            'tfn': 'TFN',
            'emailWorkmail': 'Email/Workmail'
        };
        return labels[fieldName] || fieldName;
    }

    resetForm() {
        document.getElementById('campaignFormElement').reset();
        document.getElementById('campaignId').value = '';
        this.currentEditId = null;
    }

    fillForm(campaign) {
        const map = {
            id: 'campaignId',
            campaignName: 'campaignName',
            companyName: 'companyName',
            productName: 'productName',
            platform: 'platform',
            vendorSlug: 'vendorSlug',
            category: 'category',
            tfn: 'tfn',
            reshipment: 'reshipment',
            fulfillment: 'fulfillment',
            websiteLinks: 'websiteLinks',
            emailWorkmail: 'emailWorkmail',
            notes: 'notes'
        };
        Object.keys(map).forEach(key => {
            const el = document.getElementById(map[key]);
            if (!el) return;
            if (el.type === 'radio') {
                const radio = document.querySelector(`input[name="reshipment"][value="${campaign.reshipment}"]`);
                if (radio) radio.checked = true;
            } else {
                el.value = campaign[key] || '';
            }
        });
        this.currentEditId = campaign.id;
    }

    showCreateForm() {
        this.resetForm();
        document.getElementById('formTitle').textContent = 'Create new Campaign';
        document.getElementById('campaignList').classList.add('hidden');
        document.getElementById('campaignForm').classList.remove('hidden');
        this.currentView = 'form';
    }

    showEditForm(id) {
        const campaign = this.campaigns.find(c => String(c.id) === String(id));
        if (campaign) {
            this.fillForm(campaign);
            document.getElementById('formTitle').textContent = 'Edit Campaign';
            document.getElementById('campaignList').classList.add('hidden');
            document.getElementById('campaignForm').classList.remove('hidden');
            this.currentView = 'form';
        }
    }

    showCampaignList() {
        document.getElementById('campaignForm').classList.add('hidden');
        document.getElementById('campaignList').classList.remove('hidden');
        this.currentView = 'list';
        document.getElementById('searchInput').value = '';
    }

    async searchCampaigns(query) {
        await this.fetchAndRender(query.trim());
    }

    renderCampaigns(campaignsToRender = null) {
        const campaigns = campaignsToRender || this.campaigns;
        const container = document.getElementById('campaignsContainer');
        if (!campaigns || campaigns.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <h3>No campaigns found</h3>
                    <p>Click "ADD CAMPAIGN" to create your first campaign.</p>
                </div>`;
            return;
        }
        container.innerHTML = campaigns.map(c => this.createCampaignCard(c)).join('');
    }

    createCampaignCard(c) {
    // Helper function to split fields into multi-line display
    const formatMultiLine = (value) => {
        if (!value) return 'N/A';
        return value
            .split(/[,;]+/)            // split on comma/semicolon
            .map(v => v.trim())        // clean whitespace
            .filter(v => v.length > 0) // ignore empty entries
            .join('<br>');             // join with line breaks
    };

    let emails       = formatMultiLine(c.emailWorkmail);
    let notes        = formatMultiLine(c.notes);
    let vendorSlug   = formatMultiLine(c.vendorSlug);
    let tfn          = formatMultiLine(c.tfn);
    let category     = formatMultiLine(c.category);
    let fulfillment  = formatMultiLine(c.fulfillment);
    let websiteLinks = formatMultiLine(c.websiteLinks);

    return `
        <div class="campaign-card" data-id="${c.id}">
            <div class="campaign-header">
                <div class="campaign-title">Campaign name: ${c.campaignName}</div>
                <div class="campaign-actions">
                    <button onclick="campaignManager.showDeleteConfirm('${c.id}')" class="btn btn-delete">DELETE</button>
                    <button onclick="campaignManager.showEditForm('${c.id}')" class="btn btn-edit">EDIT</button>
                </div>
            </div>
            <div class="campaign-content">
                <div class="campaign-details">
                    <div class="detail-item"><span class="detail-label">Company Name</span><span class="detail-value">${c.companyName || 'N/A'}</span></div>
                    <div class="detail-item"><span class="detail-label">Product Name</span><span class="detail-value">${c.productName || 'N/A'}</span></div>
                    <div class="detail-item"><span class="detail-label">Platform</span><span class="detail-value">${c.platform || 'N/A'}</span></div>
                    <div class="detail-item"><span class="detail-label">Category</span><span class="detail-value">${category}</span></div>
                    <div class="detail-item"><span class="detail-label">TFN</span><span class="detail-value">${tfn}</span></div>
                    <div class="detail-item"><span class="detail-label">Do you offer reshipment?</span><span class="detail-value">${c.reshipment ? c.reshipment[0].toUpperCase()+c.reshipment.slice(1) : 'N/A'}</span></div>
                    <div class="detail-item"><span class="detail-label">Email/Workmail</span><span class="detail-value">${emails}</span></div>
                    <div class="detail-item"><span class="detail-label">Vendor ID/Slug</span><span class="detail-value">${vendorSlug}</span></div>
                    ${c.fulfillment ? `<div class="detail-item"><span class="detail-label">Fulfillment</span><span class="detail-value">${fulfillment}</span></div>` : ''}
                    ${c.websiteLinks ? `<div class="detail-item"><span class="detail-label">Website Links</span><span class="detail-value">${websiteLinks}</span></div>` : ''}
                    ${c.notes ? `<div class="detail-item"><span class="detail-label">SOP</span><span class="detail-value">${notes}</span></div>` : ''}
                </div>
            </div>
        </div>`;
}


    showDeleteConfirm(id) {
        const modal = document.getElementById('confirmModal');
        modal.classList.remove('hidden');
        document.getElementById('confirmDeleteBtn').onclick = async () => {
            try {
                await this.deleteCampaign(id);
                modal.classList.add('hidden');
                await this.fetchAndRender();
                this.showNotification('Campaign deleted successfully!', 'success');
            } catch (e) {
                this.showNotification(e.message, 'error');
            }
        };
    }

    closeModal() {
        document.getElementById('confirmModal').classList.add('hidden');
    }

    // Notification (same as original)
    showNotification(message, type = 'info') {
        const n = document.createElement('div');
        n.className = `notification notification-${type}`;
        n.textContent = message;
        n.style.cssText = `position: fixed; top: 20px; right: 20px; padding: 15px 25px; border-radius: 8px; color: white; font-weight: bold; z-index: 10000; opacity: 0; transform: translateX(100%); transition: all 0.3s ease; ${type==='success'?'background:#28a745;':''}${type==='error'?'background:#dc3545;':''}${type==='info'?'background:#007bff;':''}`;
        document.body.appendChild(n);
        setTimeout(()=>{ n.style.opacity='1'; n.style.transform='translateX(0)'; },10);
        setTimeout(()=>{ n.style.opacity='0'; n.style.transform='translateX(100%)'; setTimeout(()=>n.remove(),300); },3000);
    }
}

// Global functions for HTML event handlers
function showCreateForm() { campaignManager.showCreateForm(); }
function cancelForm() { campaignManager.showCampaignList(); }
function searchCampaigns() {
    const query = document.getElementById('searchInput').value;
    campaignManager.searchCampaigns(query);
}
function closeModal() { campaignManager.closeModal(); }

let campaignManager;
document.addEventListener('DOMContentLoaded', async function() {
    campaignManager = new CampaignManager();
});
