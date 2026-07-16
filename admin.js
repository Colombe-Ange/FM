document.addEventListener('DOMContentLoaded', () => {
    const loginOverlay = document.getElementById('login-overlay');
    const dashboardContainer = document.getElementById('dashboard-container');
    const loginForm = document.getElementById('login-form');
    const loginError = document.getElementById('login-error');
    const logoutBtn = document.getElementById('logout-btn');
    const navItems = document.querySelectorAll('.sidebar-nav .nav-item[data-target]');
    const sectionPanes = document.querySelectorAll('.section-pane');
    const pageTitle = document.getElementById('page-title');

    let authToken = localStorage.getItem('adminToken');

    // Check if already logged in
    if (authToken) {
        showDashboard();
    }

    // Login Handler
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const password = document.getElementById('admin-password').value;
        const btn = loginForm.querySelector('button');

        btn.textContent = 'Verifying...';
        btn.disabled = true;

        try {
            const res = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password })
            });
            const data = await res.json();

            if (data.success) {
                authToken = data.token;
                localStorage.setItem('adminToken', authToken);
                showDashboard();
            } else {
                loginError.textContent = data.error || 'Login failed.';
            }
        } catch (err) {
            loginError.textContent = 'Server error. Please try again.';
        } finally {
            btn.textContent = 'Login';
            btn.disabled = false;
        }
    });

    // Logout Handler
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('adminToken');
        authToken = null;
        dashboardContainer.classList.add('hidden');
        loginOverlay.classList.add('active');
        document.getElementById('admin-password').value = '';
        loginError.textContent = '';
    });

    // Navigation Switcher
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');

            const target = item.getAttribute('data-target');
            sectionPanes.forEach(pane => pane.classList.remove('active'));
            document.getElementById(`${target}-section`).classList.add('active');

            pageTitle.textContent = target === 'donations' ? 'Donations Overview' :
                target === 'readme' ? 'Project Documentation' : 'Messages Inbox';
        });
    });

    // Main App Logic
    function showDashboard() {
        loginOverlay.classList.remove('active');
        dashboardContainer.classList.remove('hidden');
        fetchDonations();
        fetchMessages();
        fetchReadme();
    }

    async function fetchDonations() {
        try {
            const res = await fetch('/api/donations', {
                headers: { 'Authorization': `Bearer ${authToken}` }
            });
            if (res.status === 403) return forceLogout();
            const data = await res.json();
            renderDonations(data);
        } catch (e) {
            console.error("Failed to load donations", e);
        }
    }

    async function fetchMessages() {
        try {
            const res = await fetch('/api/contacts', {
                headers: { 'Authorization': `Bearer ${authToken}` }
            });
            if (res.status === 403) return forceLogout();
            const data = await res.json();
            renderMessages(data);
        } catch (e) {
            console.error("Failed to load messages", e);
        }
    }

    async function fetchReadme() {
        try {
            const res = await fetch('/api/readme', {
                headers: { 'Authorization': `Bearer ${authToken}` }
            });
            if (res.status === 403) return forceLogout();
            const md = await res.text();
            document.getElementById('readme-content').innerHTML = marked.parse(md);
        } catch (e) {
            console.error("Failed to load readme", e);
            document.getElementById('readme-content').innerHTML = '<p>Failed to load documentation.</p>';
        }
    }

    function renderDonations(data) {
        const tbody = document.querySelector('#donations-table tbody');
        tbody.innerHTML = '';
        let total = 0;

        if (data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" style="text-align:center; padding: 2rem;">No donations yet.</td></tr>';
            return;
        }

        data.slice().reverse().forEach(d => {
            total += Number(d.amount);
            const tr = document.createElement('tr');
            const date = new Date(d.submittedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });

            tr.innerHTML = `
                <td>${date}</td>
                <td style="color:#10b981; font-weight:600;">$${Number(d.amount).toFixed(2)}</td>
                <td style="text-transform:capitalize;">${d.frequency}</td>
                <td style="text-transform:capitalize;">${d.paymentMethod}</td>
            `;
            tbody.appendChild(tr);
        });

        document.getElementById('total-donations').textContent = `$${total.toLocaleString()}`;
    }

    function renderMessages(data) {
        const container = document.getElementById('messages-container');
        container.innerHTML = '';

        if (data.length === 0) {
            container.innerHTML = '<p style="color:var(--text-muted);">No messages found.</p>';
            return;
        }

        data.slice().reverse().forEach(m => {
            const card = document.createElement('div');
            card.className = 'message-card glassmorphism';
            const date = new Date(m.submittedAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

            card.innerHTML = `
                <div class="message-header">
                    <div>
                        <div class="message-name">${m.name}</div>
                        <a href="mailto:${m.email}" class="message-email">${m.email}</a>
                    </div>
                </div>
                <div class="message-body">${m.message.replace(/\n/g, '<br>')}</div>
                <div class="message-time">${date}</div>
            `;
            container.appendChild(card);
        });
    }

    function forceLogout() {
        logoutBtn.click();
    }
});
