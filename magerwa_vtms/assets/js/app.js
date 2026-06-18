/**
 * MAGERWA VEHICLE TRACKING MANAGEMENT SYSTEM - JavaScript
 * Updated with Mobile Responsive Features
 */

const API_BASE = 'api/';

// ============================================
// AUTH FUNCTIONS
// ============================================

function checkAuth() {
    const currentPage = window.location.pathname.split('/').pop();
    const publicPages = ['login.html', 'register.html', 'index.html', ''];
    
    fetch(API_BASE + 'auth.php')
        .then(res => res.json())
        .then(data => {
            if (!data.success && !publicPages.includes(currentPage)) {
                window.location.href = 'login.html';
            }
            if (data.success && publicPages.includes(currentPage)) {
                window.location.href = 'dashboard.html';
            }
            if (data.success && data.data) {
                updateUserInfo(data.data);
            }
        })
        .catch(() => {
            if (!publicPages.includes(currentPage)) {
                window.location.href = 'login.html';
            }
        });
}

function updateUserInfo(admin) {
    const userNameEl = document.getElementById('userName');
    const userEmailEl = document.getElementById('userEmail');
    const userAvatarEl = document.getElementById('userAvatar');
    
    if (userNameEl) userNameEl.textContent = admin.full_name || admin.names;
    if (userEmailEl) userEmailEl.textContent = admin.email;
    if (userAvatarEl) userAvatarEl.textContent = (admin.full_name || admin.names).charAt(0).toUpperCase();
}

function handleLogin(e) {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Logging in...';
    btn.disabled = true;
    
    const data = {
        action: 'login',
        email: document.getElementById('email').value,
        password: document.getElementById('password').value
    };
    
    fetch(API_BASE + 'auth.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    })
    .then(res => res.json())
    .then(result => {
        if (result.success) {
            showToast('success', 'Login successful! Redirecting...');
            setTimeout(() => window.location.href = 'dashboard.html', 1000);
        } else {
            showToast('error', result.message);
        }
    })
    .catch(() => showToast('error', 'Network error'))
    .finally(() => {
        btn.innerHTML = originalText;
        btn.disabled = false;
    });
}

function handleRegister(e) {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Registering...';
    btn.disabled = true;
    
    const data = {
        action: 'register',
        full_name: document.getElementById('fullName').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        national_id: document.getElementById('nationalId').value,
        password: document.getElementById('password').value
    };
    
    if (data.national_id.length !== 16 || !/^\d{16}$/.test(data.national_id)) {
        showToast('error', 'National ID must be exactly 16 digits');
        btn.innerHTML = originalText;
        btn.disabled = false;
        return;
    }
    
    fetch(API_BASE + 'auth.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    })
    .then(res => res.json())
    .then(result => {
        if (result.success) {
            showToast('success', 'Registration successful! Redirecting...');
            setTimeout(() => window.location.href = 'login.html', 1500);
        } else {
            showToast('error', result.message);
        }
    })
    .catch(() => showToast('error', 'Network error'))
    .finally(() => {
        btn.innerHTML = originalText;
        btn.disabled = false;
    });
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        fetch(API_BASE + 'auth.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'logout' })
        })
        .then(() => {
            sessionStorage.removeItem('adminData');
            window.location.href = 'login.html';
        })
        .catch(() => {
            window.location.href = 'login.html';
        });
    }
}

// ============================================
// MOBILE MENU FUNCTIONS
// ============================================

function initMobileMenu() {
    const mobileToggle = document.getElementById('mobileToggle');
    const sidebarClose = document.getElementById('sidebarClose');
    const sidebarOverlay = document.getElementById('sidebarOverlay');
    const sidebar = document.getElementById('sidebar');
    
    // Toggle menu button
    if (mobileToggle) {
        mobileToggle.addEventListener('click', toggleMobileMenu);
    }
    
    // Close button inside sidebar
    if (sidebarClose) {
        sidebarClose.addEventListener('click', closeMobileMenu);
    }
    
    // Overlay click
    if (sidebarOverlay) {
        sidebarOverlay.addEventListener('click', closeMobileMenu);
    }
    
    // Close on menu item click (mobile only)
    document.querySelectorAll('.menu-item').forEach(item => {
        item.addEventListener('click', function() {
            if (window.innerWidth <= 991) {
                setTimeout(closeMobileMenu, 200);
            }
        });
    });
    
    // Close on Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeMobileMenu();
        }
    });
    
    // Handle window resize
    let resizeTimer;
    window.addEventListener('resize', function() {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function() {
            if (window.innerWidth > 991) {
                closeMobileMenu();
            }
        }, 250);
    });
}

function toggleMobileMenu() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    const toggleBtn = document.getElementById('mobileToggle');
    
    if (!sidebar) return;
    
    const isOpen = sidebar.classList.contains('open');
    
    if (isOpen) {
        closeMobileMenu();
    } else {
        sidebar.classList.add('open');
        if (overlay) overlay.classList.add('active');
        if (toggleBtn) {
            toggleBtn.classList.add('active');
            const icon = toggleBtn.querySelector('i');
            if (icon) icon.className = 'fas fa-times';
        }
        document.body.style.overflow = 'hidden';
    }
}

function closeMobileMenu() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    const toggleBtn = document.getElementById('mobileToggle');
    
    if (!sidebar) return;
    
    sidebar.classList.remove('open');
    if (overlay) overlay.classList.remove('active');
    if (toggleBtn) {
        toggleBtn.classList.remove('active');
        const icon = toggleBtn.querySelector('i');
        if (icon) icon.className = 'fas fa-bars';
    }
    document.body.style.overflow = '';
}

// ============================================
// CLIENT FUNCTIONS
// ============================================

let currentClientPage = 1;
let clientSearch = '';

function loadClients(page = 1, search = '') {
    currentClientPage = page;
    clientSearch = search;
    showLoading();
    
    fetch(`${API_BASE}clients.php?page=${page}&limit=10&search=${encodeURIComponent(search)}`)
        .then(res => res.json())
        .then(result => {
            hideLoading();
            if (result.success) {
                renderClients(result.data.clients);
                renderClientPagination(result.data.pagination);
            } else {
                showToast('error', result.message);
            }
        })
        .catch(() => {
            hideLoading();
            showToast('error', 'Failed to load clients');
        });
}

function renderClients(clients) {
    const tbody = document.getElementById('clientsTableBody');
    if (!tbody) return;
    
    if (!clients || clients.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="text-center py-5">
            <div class="empty-state">
                <i class="fas fa-users fa-3x mb-3" style="color: var(--light-gray); opacity: 0.5;"></i>
                <h5>No clients found</h5>
                <p class="text-muted">Register a new client to get started</p>
            </div>
        </td></tr>`;
        return;
    }
    
    tbody.innerHTML = clients.map(client => `
        <tr class="fade-in">
            <td><strong>#${client.id}</strong></td>
            <td>${client.full_name || client.names}</td>
            <td><span class="font-monospace">${client.national_id}</span></td>
            <td><i class="fas fa-phone me-2" style="color: var(--accent-green);"></i>${client.telephone}</td>
            <td><i class="fas fa-map-marker-alt me-2" style="color: var(--danger);"></i>${client.address}</td>
            <td>
                <button class="btn btn-sm btn-danger btn-action" onclick="deleteClient(${client.id})" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function renderClientPagination(pagination) {
    const container = document.getElementById('clientPagination');
    if (!container) return;
    
    if (!pagination || pagination.pages <= 1) {
        container.innerHTML = '';
        return;
    }
    
    let html = '<ul class="pagination justify-content-center">';
    
    html += `<li class="page-item ${pagination.page <= 1 ? 'disabled' : ''}">
        <a class="page-link" href="#" onclick="loadClients(${pagination.page - 1}); return false;">
            <i class="fas fa-chevron-left"></i>
        </a>
    </li>`;
    
    for (let i = 1; i <= pagination.pages; i++) {
        if (i === 1 || i === pagination.pages || (i >= pagination.page - 1 && i <= pagination.page + 1)) {
            html += `<li class="page-item ${i === pagination.page ? 'active' : ''}">
                <a class="page-link" href="#" onclick="loadClients(${i}); return false;">${i}</a>
            </li>`;
        } else if (i === pagination.page - 2 || i === pagination.page + 2) {
            html += `<li class="page-item disabled"><span class="page-link">...</span></li>`;
        }
    }
    
    html += `<li class="page-item ${pagination.page >= pagination.pages ? 'disabled' : ''}">
        <a class="page-link" href="#" onclick="loadClients(${pagination.page + 1}); return false;">
            <i class="fas fa-chevron-right"></i>
        </a>
    </li>`;
    
    html += '</ul>';
    container.innerHTML = html;
}

function handleClientSubmit(e) {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Saving...';
    btn.disabled = true;
    
    const data = {
        action: 'create',
        full_name: document.getElementById('clientName').value,
        national_id: document.getElementById('clientNationalId').value,
        telephone: document.getElementById('clientPhone').value,
        address: document.getElementById('clientAddress').value
    };
    
    if (data.national_id.length !== 16 || !/^\d{16}$/.test(data.national_id)) {
        showToast('error', 'National ID must be exactly 16 digits');
        btn.innerHTML = originalText;
        btn.disabled = false;
        return;
    }
    
    fetch(API_BASE + 'clients.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    })
    .then(res => res.json())
    .then(result => {
        if (result.success) {
            showToast('success', 'Client registered successfully!');
            document.getElementById('clientForm').reset();
            const modal = bootstrap.Modal.getInstance(document.getElementById('addClientModal'));
            if (modal) modal.hide();
            loadClients();
        } else {
            showToast('error', result.message);
        }
    })
    .catch(() => showToast('error', 'Failed to register client'))
    .finally(() => {
        btn.innerHTML = originalText;
        btn.disabled = false;
    });
}

function deleteClient(id) {
    if (!confirm('Are you sure you want to delete this client?')) return;
    
    fetch(`${API_BASE}clients.php?id=${id}`, { method: 'DELETE' })
        .then(res => res.json())
        .then(result => {
            if (result.success) {
                showToast('success', 'Client deleted successfully');
                loadClients(currentClientPage, clientSearch);
            } else {
                showToast('error', result.message);
            }
        })
        .catch(() => showToast('error', 'Failed to delete client'));
}

// ============================================
// VEHICLE FUNCTIONS
// ============================================

let currentVehiclePage = 1;
let vehicleSearch = '';

function loadVehicles(page = 1, search = '') {
    currentVehiclePage = page;
    vehicleSearch = search;
    showLoading();
    
    fetch(`${API_BASE}vehicles.php?page=${page}&limit=10&search=${encodeURIComponent(search)}`)
        .then(res => res.json())
        .then(result => {
            hideLoading();
            if (result.success) {
                renderVehicles(result.data.vehicles);
                renderVehiclePagination(result.data.pagination);
            } else {
                showToast('error', result.message);
            }
        })
        .catch(() => {
            hideLoading();
            showToast('error', 'Failed to load vehicles');
        });
}

function renderVehicles(vehicles) {
    const tbody = document.getElementById('vehiclesTableBody');
    if (!tbody) return;
    
    if (!vehicles || vehicles.length === 0) {
        tbody.innerHTML = `<tr><td colspan="9" class="text-center py-5">
            <div class="empty-state">
                <i class="fas fa-car fa-3x mb-3" style="color: var(--light-gray); opacity: 0.5;"></i>
                <h5>No vehicles found</h5>
                <p class="text-muted">Register a new vehicle to get started</p>
            </div>
        </td></tr>`;
        return;
    }
    
    tbody.innerHTML = vehicles.map(v => `
        <tr class="fade-in">
            <td><strong>#${v.id}</strong></td>
            <td><span class="font-monospace">${v.chassis_number}</span></td>
            <td><i class="fas fa-industry me-1" style="color: var(--text-muted);"></i>${v.manufacture_company}</td>
            <td>${v.model_name}</td>
            <td>${v.manufacture_year}</td>
            <td><strong style="color: var(--success);">$${parseFloat(v.price).toLocaleString()}</strong></td>
            <td>
                ${v.status === 'assigned' || v.plate_number 
                    ? `<span class="badge badge-assigned"><i class="fas fa-link me-1"></i>${v.plate_number || 'Assigned'}</span>`
                    : `<span class="badge badge-available"><i class="fas fa-circle me-1" style="font-size:8px;"></i>Available</span>`
                }
            </td>
            <td>
                ${v.status === 'available' || !v.plate_number 
                    ? `<button class="btn btn-sm btn-success btn-action" onclick="openLinkModal(${v.id}, '${v.chassis_number}')" title="Link to Client">
                        <i class="fas fa-link"></i>
                    </button>`
                    : `<span class="text-muted small"><i class="fas fa-user me-1"></i>${v.client_name || 'N/A'}</span>`
                }
                <button class="btn btn-sm btn-danger btn-action" onclick="deleteVehicle(${v.id})" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function renderVehiclePagination(pagination) {
    const container = document.getElementById('vehiclePagination');
    if (!container) return;
    
    if (!pagination || pagination.pages <= 1) {
        container.innerHTML = '';
        return;
    }
    
    let html = '<ul class="pagination justify-content-center">';
    
    html += `<li class="page-item ${pagination.page <= 1 ? 'disabled' : ''}">
        <a class="page-link" href="#" onclick="loadVehicles(${pagination.page - 1}); return false;">
            <i class="fas fa-chevron-left"></i>
        </a>
    </li>`;
    
    for (let i = 1; i <= pagination.pages; i++) {
        if (i === 1 || i === pagination.pages || (i >= pagination.page - 1 && i <= pagination.page + 1)) {
            html += `<li class="page-item ${i === pagination.page ? 'active' : ''}">
                <a class="page-link" href="#" onclick="loadVehicles(${i}); return false;">${i}</a>
            </li>`;
        } else if (i === pagination.page - 2 || i === pagination.page + 2) {
            html += `<li class="page-item disabled"><span class="page-link">...</span></li>`;
        }
    }
    
    html += `<li class="page-item ${pagination.page >= pagination.pages ? 'disabled' : ''}">
        <a class="page-link" href="#" onclick="loadVehicles(${pagination.page + 1}); return false;">
            <i class="fas fa-chevron-right"></i>
        </a>
    </li>`;
    
    html += '</ul>';
    container.innerHTML = html;
}

function handleVehicleSubmit(e) {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Saving...';
    btn.disabled = true;
    
    const data = {
        action: 'create',
        chassis_number: document.getElementById('chassisNumber').value,
        manufacture_company: document.getElementById('manufactureCompany').value,
        manufacture_year: parseInt(document.getElementById('manufactureYear').value),
        price: parseFloat(document.getElementById('price').value),
        model_name: document.getElementById('modelName').value
    };
    
    const year = new Date().getFullYear();
    if (data.manufacture_year < 1900 || data.manufacture_year > year + 1) {
        showToast('error', 'Invalid manufacture year');
        btn.innerHTML = originalText;
        btn.disabled = false;
        return;
    }
    
    fetch(API_BASE + 'vehicles.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    })
    .then(res => res.json())
    .then(result => {
        if (result.success) {
            showToast('success', 'Vehicle registered successfully!');
            document.getElementById('vehicleForm').reset();
            const modal = bootstrap.Modal.getInstance(document.getElementById('addVehicleModal'));
            if (modal) modal.hide();
            loadVehicles();
        } else {
            showToast('error', result.message);
        }
    })
    .catch(() => showToast('error', 'Failed to register vehicle'))
    .finally(() => {
        btn.innerHTML = originalText;
        btn.disabled = false;
    });
}

function openLinkModal(vehicleId, chassisNumber) {
    document.getElementById('linkVehicleId').value = vehicleId;
    document.getElementById('linkChassisNumber').textContent = chassisNumber;
    
    fetch(`${API_BASE}clients.php?page=1&limit=100`)
        .then(res => res.json())
        .then(result => {
            if (result.success) {
                const select = document.getElementById('linkClientId');
                select.innerHTML = '<option value="">-- Select Client --</option>' +
                    result.data.clients.map(c => 
                        `<option value="${c.id}">${c.full_name || c.names} (${c.national_id})</option>`
                    ).join('');
            }
        })
        .catch(() => showToast('error', 'Failed to load clients'));
    
    const modal = new bootstrap.Modal(document.getElementById('linkVehicleModal'));
    modal.show();
}

function handleLinkSubmit(e) {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Linking...';
    btn.disabled = true;
    
    const data = {
        action: 'link',
        vehicle_id: parseInt(document.getElementById('linkVehicleId').value),
        client_id: parseInt(document.getElementById('linkClientId').value),
        plate_number: document.getElementById('plateNumber').value.toUpperCase()
    };
    
    if (!data.client_id) {
        showToast('error', 'Please select a client');
        btn.innerHTML = originalText;
        btn.disabled = false;
        return;
    }
    
    if (!data.plate_number) {
        showToast('error', 'Please enter a plate number');
        btn.innerHTML = originalText;
        btn.disabled = false;
        return;
    }
    
    fetch(API_BASE + 'vehicles.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    })
    .then(res => res.json())
    .then(result => {
        if (result.success) {
            showToast('success', 'Vehicle linked successfully!');
            document.getElementById('linkForm').reset();
            const modal = bootstrap.Modal.getInstance(document.getElementById('linkVehicleModal'));
            if (modal) modal.hide();
            loadVehicles();
        } else {
            showToast('error', result.message);
        }
    })
    .catch(() => showToast('error', 'Failed to link vehicle'))
    .finally(() => {
        btn.innerHTML = originalText;
        btn.disabled = false;
    });
}

function deleteVehicle(id) {
    if (!confirm('Are you sure you want to delete this vehicle?')) return;
    
    fetch(`${API_BASE}vehicles.php?id=${id}`, { method: 'DELETE' })
        .then(res => res.json())
        .then(result => {
            if (result.success) {
                showToast('success', 'Vehicle deleted successfully');
                loadVehicles(currentVehiclePage, vehicleSearch);
            } else {
                showToast('error', result.message);
            }
        })
        .catch(() => showToast('error', 'Failed to delete vehicle'));
}

// ============================================
// DASHBOARD
// ============================================

function loadDashboard() {
    showLoading();
    
    // Set current date
    const dateElement = document.getElementById('currentDate');
    if (dateElement) {
        dateElement.textContent = new Date().toLocaleDateString('en-US', { 
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
        });
    }
    
    fetch(API_BASE + 'dashboard.php')
        .then(res => res.json())
        .then(result => {
            hideLoading();
            if (result.success) {
                const stats = result.data.stats;
                animateStat('statAdmins', stats.total_admins);
                animateStat('statClients', stats.total_clients);
                animateStat('statVehicles', stats.total_vehicles);
                animateStat('statAssigned', stats.assigned_vehicles);
                animateStat('statAvailable', stats.available_vehicles);
                
                // Recent vehicles
                const recentVehiclesEl = document.getElementById('recentVehicles');
                if (recentVehiclesEl && result.data.recent_vehicles) {
                    if (result.data.recent_vehicles.length > 0) {
                        recentVehiclesEl.innerHTML = `
                            <div class="table-container">
                                <table class="data-table">
                                    <thead>
                                        <tr>
                                            <th>Plate No</th>
                                            <th>Model</th>
                                            <th>Client</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${result.data.recent_vehicles.map(v => `
                                            <tr>
                                                <td><span class="badge ${v.plate_number ? 'badge-assigned' : 'badge-available'}">${v.plate_number || 'Unassigned'}</span></td>
                                                <td>${v.manufacture_company} ${v.model_name}</td>
                                                <td>${v.client_name || '-'}</td>
                                                <td><span class="badge ${v.plate_number ? 'badge-assigned' : 'badge-available'}">${v.plate_number ? 'Assigned' : 'Available'}</span></td>
                                            </tr>
                                        `).join('')}
                                    </tbody>
                                </table>
                            </div>
                        `;
                    } else {
                        recentVehiclesEl.innerHTML = `
                            <div class="empty-state">
                                <i class="fas fa-car fa-2x mb-3" style="color: var(--light-gray);"></i>
                                <p class="text-muted">No vehicles registered yet</p>
                            </div>
                        `;
                    }
                }
                
                // Recent clients
                const recentClientsEl = document.getElementById('recentClients');
                if (recentClientsEl && result.data.recent_clients) {
                    if (result.data.recent_clients.length > 0) {
                        recentClientsEl.innerHTML = `
                            <div class="table-container">
                                <table class="data-table">
                                    <thead>
                                        <tr>
                                            <th>Name</th>
                                            <th>Phone</th>
                                            <th>Vehicles</th>
                                            <th>Registered</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${result.data.recent_clients.map(c => `
                                            <tr>
                                                <td><strong>${c.full_name || c.names}</strong></td>
                                                <td>${c.telephone}</td>
                                                <td><span class="badge badge-assigned">${c.vehicle_count || 0}</span></td>
                                                <td>${new Date(c.created_at).toLocaleDateString()}</td>
                                            </tr>
                                        `).join('')}
                                    </tbody>
                                </table>
                            </div>
                        `;
                    } else {
                        recentClientsEl.innerHTML = `
                            <div class="empty-state">
                                <i class="fas fa-users fa-2x mb-3" style="color: var(--light-gray);"></i>
                                <p class="text-muted">No clients registered yet</p>
                            </div>
                        `;
                    }
                }
            }
        })
        .catch(() => {
            hideLoading();
            showToast('error', 'Failed to load dashboard data');
        });
}

function animateStat(elementId, targetValue) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    const startValue = parseInt(element.textContent) || 0;
    const duration = 800;
    const startTime = performance.now();
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const currentValue = Math.round(startValue + (targetValue - startValue) * eased);
        
        element.textContent = currentValue;
        
        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }
    
    requestAnimationFrame(update);
}

// ============================================
// UTILITIES
// ============================================

function showToast(type, message) {
    const container = document.getElementById('toastContainer') || createToastContainer();
    const toastId = 'toast-' + Date.now();
    
    const bgColor = type === 'success' ? 'rgba(34, 197, 94, 0.95)' : 
                   type === 'error' ? 'rgba(239, 68, 68, 0.95)' : 
                   type === 'warning' ? 'rgba(245, 158, 11, 0.95)' : 
                   'rgba(59, 130, 246, 0.95)';
    
    const icons = {
        success: 'fa-check-circle',
        error: 'fa-times-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };
    
    const toastHtml = `
        <div id="${toastId}" class="toast" role="alert">
            <div class="toast-body" style="background: ${bgColor}; color: white; border-radius: 8px;">
                <i class="fas ${icons[type] || icons.info} me-2"></i>${message}
            </div>
        </div>
    `;
    
    container.insertAdjacentHTML('beforeend', toastHtml);
    
    setTimeout(() => {
        const toast = document.getElementById(toastId);
        if (toast) {
            toast.style.animation = 'toast-slide-in 0.4s ease reverse';
            setTimeout(() => toast.remove(), 400);
        }
    }, 4000);
}

function createToastContainer() {
    const container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container';
    document.body.appendChild(container);
    return container;
}

function showLoading() {
    if (!document.getElementById('loadingOverlay')) {
        const overlay = document.createElement('div');
        overlay.id = 'loadingOverlay';
        overlay.className = 'spinner-overlay';
        overlay.innerHTML = '<div class="spinner"></div>';
        document.body.appendChild(overlay);
    }
}

function hideLoading() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) {
        overlay.style.opacity = '0';
        setTimeout(() => overlay.remove(), 300);
    }
}

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    // Initialize mobile menu
    initMobileMenu();
    
    // Set current date
    const dateElement = document.getElementById('currentDate');
    if (dateElement) {
        dateElement.textContent = new Date().toLocaleDateString('en-US', { 
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
        });
    }
    
    // Auth check
    checkAuth();
    
    // Form handlers
    const loginForm = document.getElementById('loginForm');
    if (loginForm) loginForm.addEventListener('submit', handleLogin);
    
    const registerForm = document.getElementById('registerForm');
    if (registerForm) registerForm.addEventListener('submit', handleRegister);
    
    const clientForm = document.getElementById('clientForm');
    if (clientForm) clientForm.addEventListener('submit', handleClientSubmit);
    
    const vehicleForm = document.getElementById('vehicleForm');
    if (vehicleForm) vehicleForm.addEventListener('submit', handleVehicleSubmit);
    
    const linkForm = document.getElementById('linkForm');
    if (linkForm) linkForm.addEventListener('submit', handleLinkSubmit);
    
    // Refresh button
    const refreshBtn = document.getElementById('refreshBtn');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', function() {
            loadDashboard();
            showToast('success', 'Dashboard refreshed!');
        });
    }
    
    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
    
    // Search inputs
    const clientSearchInput = document.getElementById('clientSearch');
    if (clientSearchInput) {
        let timeout;
        clientSearchInput.addEventListener('input', (e) => {
            clearTimeout(timeout);
            timeout = setTimeout(() => loadClients(1, e.target.value), 500);
        });
    }
    
    const vehicleSearchInput = document.getElementById('vehicleSearch');
    if (vehicleSearchInput) {
        let timeout;
        vehicleSearchInput.addEventListener('input', (e) => {
            clearTimeout(timeout);
            timeout = setTimeout(() => loadVehicles(1, e.target.value), 500);
        });
    }
    
    // Page-specific loading
    if (document.getElementById('clientsTableBody')) loadClients();
    if (document.getElementById('vehiclesTableBody')) loadVehicles();
    if (document.getElementById('statAdmins')) loadDashboard();
    
    // Table scroll indicators
    document.addEventListener('scroll', function(e) {
        const containers = document.querySelectorAll('.table-container');
        containers.forEach(container => {
            const maxScroll = container.scrollWidth - container.clientWidth;
            const scrollLeft = container.scrollLeft;
            if (scrollLeft > 0 && scrollLeft < maxScroll) {
                container.classList.add('scrolling');
            } else {
                container.classList.remove('scrolling');
            }
        });
    }, true);
});
