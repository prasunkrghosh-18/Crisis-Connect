// DOM Elements
const timeDisplay = document.getElementById('system-time');
const feedList = document.getElementById('feed-list');
const statActiveCrises = document.getElementById('stat-active-crises');
const dynamicMarkers = document.getElementById('dynamic-markers');

// Modal Elements
const sosModal = document.getElementById('sos-modal');
const openSosBtn = document.getElementById('open-sos-btn');
const closeSosBtn = document.getElementById('close-sos-btn');
const sosForm = document.getElementById('sos-form');
const typeBtns = document.querySelectorAll('.type-btn');
const selectedTypeInput = document.getElementById('selected-type');

// Mock Initial Data
let activeCrisesCount = 14;
const mockAlerts = [
    { type: 'medical', severity: 'critical', loc: 'Sector 7G - Main St.', desc: 'Multiple casualties reported after structural collapse. Need EMTs immediately.', time: 'Just now' },
    { type: 'fire', severity: 'critical', loc: 'Industrial District', desc: 'Chemical fire spreading rapidly. Hazmat teams requested.', time: '2 mins ago' },
    { type: 'police', severity: 'warning', loc: 'Downtown Square', desc: 'Large crowd gathering, potential riot situation forming.', time: '5 mins ago' },
    { type: 'rescue', severity: 'warning', loc: 'River Bridge', desc: 'Vehicle submerged. Dive team on standby.', time: '12 mins ago' }
];

// Initialize
function init() {
    startClock();
    renderInitialAlerts();
    setupEventListeners();
    
    // Simulate incoming alerts every 15-30 seconds
    setInterval(() => {
        if(Math.random() > 0.5) {
            simulateIncomingAlert();
        }
    }, 15000);
}

// Clock
function startClock() {
    setInterval(() => {
        const now = new Date();
        timeDisplay.textContent = now.toLocaleTimeString('en-US', { hour12: false });
    }, 1000);
}

// Render Alerts
function renderInitialAlerts() {
    feedList.innerHTML = '';
    mockAlerts.forEach(alert => addAlertToFeed(alert));
}

function getIconForType(type) {
    switch(type) {
        case 'medical': return '<i class="fa-solid fa-heart-pulse"></i>';
        case 'fire': return '<i class="fa-solid fa-fire"></i>';
        case 'police': return '<i class="fa-solid fa-shield-halved"></i>';
        case 'rescue': return '<i class="fa-solid fa-person-drowning"></i>';
        default: return '<i class="fa-solid fa-triangle-exclamation"></i>';
    }
}

function addAlertToFeed(alert, isNew = false) {
    const alertEl = document.createElement('div');
    alertEl.className = `alert-item ${alert.severity} ${isNew ? 'fade-in' : ''}`;
    
    // Highlight colors based on type
    let typeColor = '';
    if(alert.type === 'medical' || alert.type === 'fire') typeColor = 'text-red';
    else if(alert.type === 'rescue') typeColor = 'text-yellow';
    else typeColor = 'text-cyan';

    alertEl.innerHTML = `
        <div class="alert-top">
            <span class="alert-type ${typeColor}">${getIconForType(alert.type)} ${alert.type}</span>
            <span>${alert.time}</span>
        </div>
        <div style="font-size: 0.85rem; color: #94a3b8; margin-bottom: 0.5rem;">
            <i class="fa-solid fa-location-dot"></i> ${alert.loc}
        </div>
        <div class="alert-desc">${alert.desc}</div>
    `;
    
    // Add to top of feed
    if (feedList.firstChild) {
        feedList.insertBefore(alertEl, feedList.firstChild);
    } else {
        feedList.appendChild(alertEl);
    }

    // Keep feed list manageable
    if (feedList.children.length > 20) {
        feedList.removeChild(feedList.lastChild);
    }
}

// Map Markers
function addMarkerToMap(type) {
    const marker = document.createElement('div');
    marker.className = 'map-marker fade-in';
    
    // Random position within map bounds (roughly)
    const top = 15 + Math.random() * 70; // 15% to 85%
    const left = 15 + Math.random() * 70; // 15% to 85%
    
    marker.style.top = `${top}%`;
    marker.style.left = `${left}%`;
    marker.textContent = '!';
    
    if(type === 'rescue' || type === 'police') {
        marker.style.background = 'var(--accent-yellow)';
        marker.style.boxShadow = '0 0 15px rgba(255, 183, 3, 0.4)';
    }
    
    dynamicMarkers.appendChild(marker);
}

// Simulate random incoming alert
function simulateIncomingAlert() {
    const types = ['medical', 'fire', 'police', 'rescue'];
    const type = types[Math.floor(Math.random() * types.length)];
    const severities = ['critical', 'warning'];
    const severity = severities[Math.floor(Math.random() * severities.length)];
    
    const newAlert = {
        type: type,
        severity: severity,
        loc: 'Auto-detected Location',
        desc: 'Automated AI alert generated from civilian reports. Awaiting dispatcher verification.',
        time: 'Just now'
    };
    
    addAlertToFeed(newAlert, true);
    addMarkerToMap(type);
    updateActiveCrisesCount();
}

function updateActiveCrisesCount() {
    activeCrisesCount++;
    statActiveCrises.textContent = activeCrisesCount;
    statActiveCrises.classList.add('fade-in');
    
    // Remove class to allow re-animation next time
    setTimeout(() => {
        statActiveCrises.classList.remove('fade-in');
    }, 500);
}

// Event Listeners
function setupEventListeners() {
    // Modal controls
    openSosBtn.addEventListener('click', () => {
        sosModal.classList.add('active');
    });
    
    closeSosBtn.addEventListener('click', () => {
        sosModal.classList.remove('active');
    });
    
    // Close on outside click
    sosModal.addEventListener('click', (e) => {
        if(e.target === sosModal) {
            sosModal.classList.remove('active');
        }
    });

    // Emergency Type Selection
    typeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            typeBtns.forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            selectedTypeInput.value = btn.dataset.type;
        });
    });

    // Location Detection
    const detectLocationBtn = document.getElementById('detect-location-btn');
    const locationInput = document.getElementById('location-input');
    
    if (detectLocationBtn && locationInput) {
        detectLocationBtn.addEventListener('click', () => {
            // Visual feedback
            const originalIcon = detectLocationBtn.innerHTML;
            detectLocationBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';
            locationInput.value = 'Detecting coordinates...';
            
            // Mock delay for realism
            setTimeout(() => {
                detectLocationBtn.innerHTML = '<i class="fa-solid fa-check"></i>';
                
                // Mock high-precision GPS data
                const lats = ['40.7128', '34.0522', '41.8781', '29.7604', '39.9526'];
                const longs = ['-74.0060', '-118.2437', '-87.6298', '-95.3698', '-75.1652'];
                const idx = Math.floor(Math.random() * lats.length);
                
                locationInput.value = `Sector 7G (Lat: ${lats[idx]}, Lng: ${longs[idx]})`;
                
                setTimeout(() => {
                    detectLocationBtn.innerHTML = originalIcon;
                }, 2000);
            }, 1200);
        });
    }

    // Map Controls Logic
    const mapZoomIn = document.getElementById('map-zoom-in');
    const mapZoomOut = document.getElementById('map-zoom-out');
    const mapRecenter = document.getElementById('map-recenter');
    const mapBgLayer = document.getElementById('map-bg-layer');
    
    let currentZoom = 1;
    
    const buttonClickEffect = (btn) => {
        btn.style.transform = 'scale(0.9)';
        btn.style.background = 'rgba(0, 229, 255, 0.2)';
        setTimeout(() => {
            btn.style.transform = 'scale(1)';
            btn.style.background = '';
        }, 150);
    };

    if (mapZoomIn && mapZoomOut && mapRecenter && mapBgLayer) {
        mapZoomIn.addEventListener('click', () => {
            if(currentZoom < 3) currentZoom += 0.5;
            mapBgLayer.style.transform = `scale(${currentZoom})`;
            buttonClickEffect(mapZoomIn);
        });
        
        mapZoomOut.addEventListener('click', () => {
            if(currentZoom > 1) currentZoom -= 0.5;
            mapBgLayer.style.transform = `scale(${currentZoom})`;
            buttonClickEffect(mapZoomOut);
        });
        
        mapRecenter.addEventListener('click', () => {
            currentZoom = 1;
            mapBgLayer.style.transform = `scale(${currentZoom})`;
            buttonClickEffect(mapRecenter);
        });
    }

    // Sidebar Navigation
    const navItems = document.querySelectorAll('.nav-item');
    const views = document.querySelectorAll('.main-content > .dashboard-grid');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            // Update active state on nav
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');

            // Switch view
            const targetId = item.getAttribute('data-target');
            if(targetId) {
                views.forEach(view => view.classList.add('hidden'));
                document.getElementById(targetId).classList.remove('hidden');
            }
        });
    });

    // Handle SOS Submission
    sosForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const type = selectedTypeInput.value;
        const loc = document.getElementById('location-input').value || 'Unknown Location';
        const desc = document.getElementById('description-input').value || 'Citizen SOS received via mobile portal. Immediate response requested.';
        
        const newSOS = {
            type: type,
            severity: 'critical', // Citizen SOS usually treated as critical until verified
            loc: loc,
            desc: desc,
            time: 'Just now'
        };
        
        // Update Dashboard
        addAlertToFeed(newSOS, true);
        addMarkerToMap(type);
        updateActiveCrisesCount();
        
        // Show success state
        const submitBtn = sosForm.querySelector('.submit-btn');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fa-solid fa-check"></i> SOS Sent Successfully!';
        submitBtn.style.background = '#00e5ff';
        submitBtn.style.color = '#000';
        
        setTimeout(() => {
            sosModal.classList.remove('active');
            // Reset form
            sosForm.reset();
            submitBtn.innerHTML = originalText;
            submitBtn.style.background = '';
            submitBtn.style.color = '';
            typeBtns.forEach(b => b.classList.remove('selected'));
            typeBtns[0].classList.add('selected');
            selectedTypeInput.value = 'medical';
        }, 2000);
    });
}

// Boot up
document.addEventListener('DOMContentLoaded', init);
