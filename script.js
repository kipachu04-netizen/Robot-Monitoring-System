// --- 1. LIVE CLOCK ---
function updateClock() {
    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');

    document.getElementById('clock').textContent = `${day}/${month}/${year}, ${hours}:${minutes}:${seconds}`;
}
updateClock();
setInterval(updateClock, 1000);

// --- 2. FLEET & ALERTS STATE ---
let rovers = [
    { id: 'R-01', zone: 'Library', status: 'Online', battery: 39, temp: 36.9, sonar: 168, speed: 1.2, mission: 'Campus Perimeter Patrol', coords: '16.4419° N, 80.6225° E' },
    { id: 'R-02', zone: 'Admin Block', status: 'Online', battery: 8, temp: 43.9, sonar: 72, speed: 0.4, mission: 'Document Shuttle', coords: '16.4424° N, 80.6231° E' },
    { id: 'R-03', zone: 'R&D Block', status: 'Online', battery: 0, temp: 33.9, sonar: 197, speed: 1.8, mission: 'Lab Sensor Sweep', coords: '16.4430° N, 80.6218° E' },
    { id: 'R-04', zone: 'Hostel Gate', status: 'Online', battery: 27, temp: 36.9, sonar: 48, speed: 0.1, mission: 'Gate Security Watch', coords: '16.4411° N, 80.6240° E' },
    { id: 'R-05', zone: 'Food Court', status: 'Online', battery: 0, temp: 34.9, sonar: 147, speed: 0.1, mission: 'Crowd Density Scan', coords: '16.4415° N, 80.6229° E' },
    { id: 'R-06', zone: 'Sports Arena', status: 'Online', battery: 22, temp: 42.5, sonar: 205, speed: 1.6, mission: 'Perimeter Patrol', coords: '16.4436° N, 80.6245° E' }
];

let alerts = [
    { id: 1, rover: 'R-03', level: 'CRITICAL', message: 'Battery depleted (0%) near R&D Block. Immediate dock required.' },
    { id: 2, rover: 'R-05', level: 'CRITICAL', message: 'Battery depleted (0%) at Food Court. Backup power active.' },
    { id: 3, rover: 'R-02', level: 'WARNING', message: 'Low battery (8%) and elevated motor temperature (43.9°C).' },
    { id: 4, rover: 'R-06', level: 'WARNING', message: 'Motor temperature elevated at 42.5°C during high-speed run.' },
    { id: 5, rover: 'R-04', level: 'PROXIMITY', message: 'Obstacle detected within 48 cm at Hostel Gate.' },
    { id: 6, rover: 'R-02', level: 'PROXIMITY', message: 'Obstacle clearance reduced to 72 cm in Admin Block corridor.' }
];

let selectedRoverId = 'R-01';
let totalDistance = 15.1;

// --- 3. KPI UPDATES ---
function updateKPIs() {
    const onlineCount = rovers.length;
    const avgBattery = Math.round(rovers.reduce((sum, r) => sum + r.battery, 0) / rovers.length);

    document.getElementById('rovers-online').textContent = `${onlineCount}/${rovers.length}`;
    document.getElementById('average-battery').textContent = `${avgBattery}%`;
    document.getElementById('open-alerts').textContent = alerts.length;
    document.getElementById('distance').textContent = `${totalDistance.toFixed(1)} km`;
}

// --- 4. RENDER DASHBOARD TABLE & SEARCH ---
function renderTable(filterText = '') {
    const tbody = document.getElementById('fleet-tbody');
    const query = filterText.trim().toLowerCase();

    const filtered = rovers.filter(r =>
        r.id.toLowerCase().includes(query) ||
        r.zone.toLowerCase().includes(query) ||
        r.status.toLowerCase().includes(query)
    );

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:#91a8c5; padding:20px;">No rovers matching "${filterText}"</td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map(r => `
        <tr data-id="${r.id}" class="${r.id === selectedRoverId ? 'selected-row' : ''}">
            <td class="rover-id">${r.id}</td>
            <td>${r.zone}</td>
            <td><span class="${r.status === 'Charging' ? 'status-charging' : 'status-online'}">${r.status}</span></td>
            <td class="${r.battery <= 10 ? 'low-val' : ''}">${r.battery}%</td>
            <td class="${r.temp >= 42 ? 'low-val' : ''}">${r.temp.toFixed(1)}°C</td>
            <td>${r.sonar} cm</td>
            <td>${r.speed.toFixed(1)} m/s</td>
        </tr>
    `).join('');

    // Row click listener
    tbody.querySelectorAll('tr[data-id]').forEach(row => {
        row.addEventListener('click', () => {
            selectedRoverId = row.dataset.id;
            renderTable(document.getElementById('rover-search').value);
            renderSelectedPreview();
            renderTelemetry();
        });
    });
}

function renderSelectedPreview() {
    const rover = rovers.find(r => r.id === selectedRoverId) || rovers[0];
    const box = document.getElementById('selected-rover-box');
    box.innerHTML = `
        <div>
            <strong style="color:#54a5ff;">Selected Unit: ${rover.id} (${rover.zone})</strong> —
            Active Task: <span style="color:#edf4ff;">${rover.mission}</span>
        </div>
        <div>
            GPS: <span style="color:#39d6a0;">${rover.coords}</span> •
            Sonar Clearance: <span style="color:#edf4ff;">${rover.sonar} cm</span>
        </div>
    `;
}

document.getElementById('rover-search').addEventListener('input', (e) => {
    renderTable(e.target.value);
});

// --- 5. NAVIGATION TABS (Dashboard, Fleet, Telemetry, Alerts) ---
const navLinks = document.querySelectorAll('#main-nav a');
const tabContents = document.querySelectorAll('.tab-content');

function switchTab(tabName) {
    navLinks.forEach(link => {
        link.classList.toggle('active', link.dataset.tab === tabName);
    });
    tabContents.forEach(tab => {
        tab.classList.toggle('active', tab.id === `tab-${tabName}`);
    });
}

navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        switchTab(link.dataset.tab);
    });
});

// --- 6. FLEET CARDS TAB ---
function renderFleetCards() {
    const container = document.getElementById('fleet-cards-grid');
    container.innerHTML = rovers.map(r => `
        <article class="fleet-unit-card">
            <div class="fleet-unit-top">
                <h3>${r.id} • ${r.zone}</h3>
                <span class="${r.status === 'Charging' ? 'status-charging' : 'status-online'}">${r.status}</span>
            </div>
            <p style="font-size:12px;">Mission: <strong style="color:#edf4ff;">${r.mission}</strong></p>
            <div class="battery-bar">
                <div class="battery-fill ${r.battery <= 15 ? 'danger' : ''}" style="width:${r.battery}%;"></div>
            </div>
            <div class="unit-meta">
                <div>Battery: <strong>${r.battery}%</strong> • Temp: <strong>${r.temp.toFixed(1)}°C</strong></div>
                <div>Sonar: <strong>${r.sonar} cm</strong> • Speed: <strong>${r.speed.toFixed(1)} m/s</strong></div>
            </div>
            <div class="unit-actions">
                <button type="button" onclick="inspectRover('${r.id}')">Inspect Telemetry</button>
                <button type="button" class="btn-secondary" onclick="sendToCharge('${r.id}')">Recall & Charge</button>
            </div>
        </article>
    `).join('');
}

window.inspectRover = function(id) {
    selectedRoverId = id;
    renderTelemetry();
    switchTab('telemetry');
};

window.sendToCharge = function(id) {
    const rover = rovers.find(r => r.id === id);
    if (rover) {
        rover.zone = 'Charging Bay';
        rover.status = 'Charging';
        rover.speed = 0.0;
        rover.battery = Math.min(100, rover.battery + 25);
        rover.mission = 'Fast Charging Cycle';
        refreshAll();
    }
};

// --- 7. TELEMETRY TAB ---
function renderTelemetry() {
    const select = document.getElementById('telemetry-rover-select');
    select.innerHTML = rovers.map(r =>
        `<option value="${r.id}" ${r.id === selectedRoverId ? 'selected' : ''}>${r.id} - ${r.zone}</option>`
    ).join('');

    const rover = rovers.find(r => r.id === selectedRoverId) || rovers[0];
    const voltage = (21.5 + (rover.battery / 100) * 3.7).toFixed(2);

    document.getElementById('telemetry-details').innerHTML = `
        <div class="panel-header">
            <div>
                <h3>${rover.id} Diagnostic Stream (${rover.zone})</h3>
                <p>Assigned Mission: ${rover.mission} • Coordinates: ${rover.coords}</p>
            </div>
            <span class="status-online">${rover.status.toUpperCase()}</span>
        </div>

        <div class="telemetry-grid">
            <div class="sensor-box">
                <span>Battery Pack</span>
                <strong>${rover.battery}% (${voltage}V)</strong>
            </div>
            <div class="sensor-box">
                <span>Core Motor Temp</span>
                <strong>${rover.temp.toFixed(1)}°C</strong>
            </div>
            <div class="sensor-box">
                <span>Front Ultrasonic</span>
                <strong>${rover.sonar} cm</strong>
            </div>
            <div class="sensor-box">
                <span>Wheel Velocity</span>
                <strong>${rover.speed.toFixed(1)} m/s</strong>
            </div>
        </div>

        <div class="log-box">
            <div>[OK] ${rover.id} IMU & LiDAR calibration verified.</div>
            <div>[STREAM] Zone=${rover.zone} | Speed=${rover.speed.toFixed(1)}m/s | Sonar=${rover.sonar}cm | Temp=${rover.temp.toFixed(1)}°C</div>
            <div>[NET] Telemetry uplink active at 50Hz • Packet loss 0.0%</div>
        </div>
    `;
}

document.getElementById('telemetry-rover-select').addEventListener('change', (e) => {
    selectedRoverId = e.target.value;
    renderTelemetry();
    renderTable(document.getElementById('rover-search').value);
    renderSelectedPreview();
});

// --- 8. ALERTS TAB ---
function renderAlerts() {
    const container = document.getElementById('alerts-list');
    if (alerts.length === 0) {
        container.innerHTML = `<div class="panel"><p style="color:#39d6a0;">All alerts resolved. Fleet operating normally.</p></div>`;
        return;
    }

    container.innerHTML = alerts.map(a => `
        <div class="alert-item">
            <div>
                <span class="alert-badge">${a.level}</span>
                <strong style="color:#54a5ff;">${a.rover}:</strong>
                <span style="color:#edf4ff; font-size:13px;">${a.message}</span>
            </div>
            <button type="button" onclick="resolveAlert(${a.id})">Resolve</button>
        </div>
    `).join('');
}

window.resolveAlert = function(alertId) {
    alerts = alerts.filter(a => a.id !== alertId);
    refreshAll();
};

// --- 9. + DISPATCH MISSION MODAL ---
const modal = document.getElementById('dispatch-modal');
const missionRoverSelect = document.getElementById('mission-rover');

function openDispatchModal() {
    missionRoverSelect.innerHTML = rovers.map(r =>
        `<option value="${r.id}">${r.id} (Current: ${r.zone} - ${r.battery}%)</option>`
    ).join('');
    modal.classList.remove('hidden');
}

function closeDispatchModal() {
    modal.classList.add('hidden');
}

document.getElementById('dispatch-open').addEventListener('click', openDispatchModal);
document.getElementById('dispatch-close').addEventListener('click', closeDispatchModal);
document.getElementById('dispatch-cancel').addEventListener('click', closeDispatchModal);

modal.addEventListener('click', (e) => {
    if (e.target === modal) closeDispatchModal();
});

document.getElementById('dispatch-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const roverId = missionRoverSelect.value;
    const zone = document.getElementById('mission-zone').value;
    const task = document.getElementById('mission-task').value;
    const speed = parseFloat(document.getElementById('mission-speed').value);

    const rover = rovers.find(r => r.id === roverId);
    if (rover) {
        rover.zone = zone;
        rover.mission = task;
        rover.speed = zone === 'Charging Bay' ? 0.0 : speed;
        rover.status = zone === 'Charging Bay' ? 'Charging' : 'Online';
        if (zone === 'Charging Bay') {
            rover.battery = Math.min(100, rover.battery + 30);
        }
        totalDistance += 0.4;
        selectedRoverId = rover.id;
    }

    closeDispatchModal();
    refreshAll();
    switchTab('dashboard');
});

// --- 10. INITIALIZE EVERYTHING ---
function refreshAll() {
    updateKPIs();
    renderTable(document.getElementById('rover-search').value);
    renderSelectedPreview();
    renderFleetCards();
    renderTelemetry();
    renderAlerts();
}

refreshAll();