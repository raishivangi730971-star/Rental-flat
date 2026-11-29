// =============================================
// FlatFinder — Main Application JS
// =============================================

// ---- Mobile Menu ----
function toggleMobileMenu() {
    const menu = document.getElementById('mobileMenu');
    const btn = document.querySelector('.mobile-menu-btn');
    if (menu) {
        menu.classList.toggle('open');
        btn.classList.toggle('open');
    }
}

// ---- Modal Management ----
function openModal(id) {
    const modal = document.getElementById(id);
    if (modal) {
        modal.classList.add('open');
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) {
        modal.classList.remove('open');
        document.body.style.overflow = '';
    }
}

function switchModal(from, to) {
    closeModal(from);
    setTimeout(() => openModal(to), 200);
}

// Close modal on overlay click
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-overlay')) {
        e.target.classList.remove('open');
        document.body.style.overflow = '';
    }
});

// ---- Auth Handlers ----
function handleLogin(e) {
    e.preventDefault();
    closeModal('loginModal');
    showToast('Welcome back! 🎉');
}

function handleSignup(e) {
    e.preventDefault();
    closeModal('signupModal');
    showToast('Account created successfully! 🚀');
}

// ---- Toast Notifications ----
function showToast(message) {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    document.body.appendChild(toast);
    
    requestAnimationFrame(() => toast.classList.add('show'));
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ---- Counter Animation (Home page) ----
function animateCounters() {
    const counters = document.querySelectorAll('.stat-number[data-target]');
    const duration = 6000; // ms, much slower
    // Ease-out cubic: starts gently, slows smoothly as it approaches the target
    const easeOutCubic = t => 1 - Math.pow(1 - t, 3);

    counters.forEach(counter => {
        const target = parseInt(counter.dataset.target, 10);
        const start = performance.now();

        function frame(now) {
            const progress = Math.min((now - start) / duration, 1);
            const value = Math.round(target * easeOutCubic(progress));
            counter.textContent = value.toLocaleString();
            if (progress < 1) {
                requestAnimationFrame(frame);
            }
        }

        requestAnimationFrame(frame);
    });
}

// Trigger counter animation when hero is visible
const heroStats = document.querySelector('.hero-stats');
if (heroStats) {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounters();
                observer.disconnect();
            }
        });
    }, { threshold: 0.5 });
    observer.observe(heroStats);
}

// ---- Listing Card Generator ----
function createListingCard(listing) {
    const daysAgo = Math.floor((new Date() - new Date(listing.postedDate)) / (1000 * 60 * 60 * 24));
    const daysText = daysAgo === 0 ? 'Today' : daysAgo === 1 ? 'Yesterday' : `${daysAgo} days ago`;
    
    return `
        <div class="listing-card" onclick="showDetail(${listing.id})">
            <div class="listing-image" style="background: linear-gradient(135deg, ${getGradient(listing.id)});">
                <span class="listing-image-emoji">${listing.images[0]}</span>
                ${listing.verified ? '<span class="badge badge-verified">✓ Verified</span>' : ''}
                ${listing.featured ? '<span class="badge badge-featured">⭐ Featured</span>' : ''}
                <button class="btn-wishlist" onclick="event.stopPropagation(); toggleWishlist(${listing.id}, this)">♡</button>
            </div>
            <div class="listing-body">
                <div class="listing-price">
                    <span class="price">₹${listing.rent.toLocaleString()}</span>
                    <span class="price-period">/month</span>
                </div>
                <h3 class="listing-title">${listing.title}</h3>
                <p class="listing-location">📍 ${listing.locality}, ${listing.city}</p>
                <div class="listing-tags">
                    <span class="tag">${listing.bhk} BHK</span>
                    <span class="tag">${listing.area} sq.ft.</span>
                    <span class="tag">${listing.furnishing}</span>
                </div>
                <div class="listing-footer">
                    <span class="listing-date">🕐 ${daysText}</span>
                    <button class="btn btn-sm btn-primary" onclick="event.stopPropagation(); showDetail(${listing.id})">View Details</button>
                </div>
            </div>
        </div>
    `;
}

function getGradient(id) {
    const gradients = [
        '#667eea, #764ba2',
        '#f093fb, #f5576c',
        '#4facfe, #00f2fe',
        '#43e97b, #38f9d7',
        '#fa709a, #fee140',
        '#a18cd1, #fbc2eb',
        '#fccb90, #d57eeb',
        '#e0c3fc, #8ec5fc',
        '#f5576c, #ff4b2b',
        '#667eea, #43e97b',
        '#fbc2eb, #a6c1ee',
        '#fdcbf1, #e6dee9',
    ];
    return gradients[(id - 1) % gradients.length];
}

// ---- Featured Listings (Home page) ----
const featuredGrid = document.getElementById('featuredListings');
if (featuredGrid) {
    const featured = listings.filter(l => l.featured).slice(0, 6);
    featuredGrid.innerHTML = featured.map(createListingCard).join('');
}

// ---- Listings Page ----
const listingsGrid = document.getElementById('listingsGrid');
if (listingsGrid) {
    renderListings(listings);
    document.getElementById('totalCount').textContent = listings.length;

    // Check URL params for pre-filled search
    const params = new URLSearchParams(window.location.search);
    if (params.get('city')) {
        document.getElementById('filterLocation').value = params.get('city');
        applyFilters();
    }
}

function renderListings(data) {
    const grid = document.getElementById('listingsGrid');
    const noResults = document.getElementById('noResults');
    const count = document.getElementById('resultsCount');
    
    if (!grid) return;
    
    if (data.length === 0) {
        grid.innerHTML = '';
        noResults.style.display = 'block';
        count.textContent = '0 flats found';
    } else {
        grid.innerHTML = data.map(createListingCard).join('');
        noResults.style.display = 'none';
        count.textContent = `${data.length} flat${data.length > 1 ? 's' : ''} found`;
    }
}

// ---- Filters ----
function applyFilters() {
    let filtered = [...listings];

    // Location
    const loc = document.getElementById('filterLocation')?.value.toLowerCase().trim();
    if (loc) {
        filtered = filtered.filter(l =>
            l.city.toLowerCase().includes(loc) ||
            l.locality.toLowerCase().includes(loc) ||
            l.address.toLowerCase().includes(loc)
        );
    }

    // Price
    const minP = parseInt(document.getElementById('filterMinPrice')?.value) || 0;
    const maxP = parseInt(document.getElementById('filterMaxPrice')?.value) || Infinity;
    filtered = filtered.filter(l => l.rent >= minP && l.rent <= maxP);

    // BHK
    const bhkChecked = getCheckedValues('.filter-group:nth-child(3) .checkbox-group input');
    if (bhkChecked.length > 0) {
        filtered = filtered.filter(l => bhkChecked.includes(String(l.bhk >= 4 ? 4 : l.bhk)));
    }

    // Furnishing
    const furnChecked = getCheckedValues('.filter-group:nth-child(4) .checkbox-group input');
    if (furnChecked.length > 0) {
        filtered = filtered.filter(l => furnChecked.includes(l.furnishing));
    }

    // Amenities
    const amenChecked = getCheckedValues('.filter-group:nth-child(5) .checkbox-group input');
    if (amenChecked.length > 0) {
        filtered = filtered.filter(l => amenChecked.every(a => l.amenities.includes(a)));
    }

    // Sort
    const sort = document.getElementById('sortBy')?.value || 'newest';
    switch (sort) {
        case 'price-low':
            filtered.sort((a, b) => a.rent - b.rent);
            break;
        case 'price-high':
            filtered.sort((a, b) => b.rent - a.rent);
            break;
        case 'area':
            filtered.sort((a, b) => b.area - a.area);
            break;
        default:
            filtered.sort((a, b) => new Date(b.postedDate) - new Date(a.postedDate));
    }

    renderListings(filtered);
}

function getCheckedValues(selector) {
    return Array.from(document.querySelectorAll(selector))
        .filter(cb => cb.checked)
        .map(cb => cb.value);
}

function resetFilters() {
    const inputs = document.querySelectorAll('.filters-sidebar input, .filters-sidebar select');
    inputs.forEach(input => {
        if (input.type === 'checkbox') input.checked = false;
        else input.value = '';
    });
    if (document.getElementById('sortBy')) document.getElementById('sortBy').value = 'newest';
    applyFilters();
}

function toggleFilters() {
    const sidebar = document.getElementById('filtersSidebar');
    if (sidebar) sidebar.classList.toggle('open');
}

// ---- Detail View ----
function showDetail(id) {
    const listing = listings.find(l => l.id === id);
    if (!listing) return;

    const content = document.getElementById('detailContent');
    if (!content) {
        // On home page — navigate to listings
        window.location.href = `listings.html`;
        return;
    }

    content.innerHTML = `
        <div class="detail-view">
            <div class="detail-gallery">
                ${listing.images.map((img, i) => `
                    <div class="detail-img" style="background: linear-gradient(135deg, ${getGradient(listing.id + i)});">
                        <span>${img}</span>
                    </div>
                `).join('')}
            </div>
            
            <div class="detail-header">
                <div>
                    <h2>${listing.title}</h2>
                    <p class="detail-location">📍 ${listing.address}</p>
                </div>
                <div class="detail-price">
                    <span class="price-big">₹${listing.rent.toLocaleString()}</span>
                    <span>/month</span>
                </div>
            </div>

            <div class="detail-badges">
                ${listing.verified ? '<span class="badge badge-verified">✓ Verified</span>' : ''}
                <span class="badge">${listing.bhk} BHK</span>
                <span class="badge">${listing.furnishing}</span>
                <span class="badge">${listing.area} sq.ft.</span>
            </div>

            <div class="detail-grid">
                <div class="detail-info-item">
                    <span class="info-label">🏢 Floor</span>
                    <span class="info-value">${listing.floor}</span>
                </div>
                <div class="detail-info-item">
                    <span class="info-label">🚿 Bathrooms</span>
                    <span class="info-value">${listing.bathrooms}</span>
                </div>
                <div class="detail-info-item">
                    <span class="info-label">🅿️ Parking</span>
                    <span class="info-value">${listing.parking}</span>
                </div>
                <div class="detail-info-item">
                    <span class="info-label">👥 Preferred</span>
                    <span class="info-value">${listing.preferredTenant}</span>
                </div>
                <div class="detail-info-item">
                    <span class="info-label">💰 Deposit</span>
                    <span class="info-value">₹${listing.deposit.toLocaleString()}</span>
                </div>
                <div class="detail-info-item">
                    <span class="info-label">📅 Available</span>
                    <span class="info-value">${new Date(listing.availableFrom).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                </div>
            </div>

            <div class="detail-section">
                <h3>📝 Description</h3>
                <p>${listing.description}</p>
            </div>

            <div class="detail-section">
                <h3>✨ Amenities</h3>
                <div class="amenities-list">
                    ${listing.amenities.map(a => `<span class="amenity-pill">✓ ${a}</span>`).join('')}
                </div>
            </div>

            <div class="detail-contact">
                <div class="contact-info">
                    <div class="contact-avatar">${listing.owner.split(' ').map(n => n[0]).join('')}</div>
                    <div>
                        <strong>${listing.owner}</strong>
                        <span>Owner</span>
                    </div>
                </div>
                <div class="contact-actions">
                    <button class="btn btn-primary" onclick="showToast('Phone: ${listing.phone}')">📞 Call Owner</button>
                    <button class="btn btn-outline" onclick="showToast('Message sent! The owner will respond shortly.')">💬 Message</button>
                </div>
            </div>
        </div>
    `;

    openModal('detailModal');
}

// ---- Wishlist ----
const wishlist = new Set(JSON.parse(localStorage.getItem('flatfinder_wishlist') || '[]'));

function toggleWishlist(id, btn) {
    if (wishlist.has(id)) {
        wishlist.delete(id);
        btn.textContent = '♡';
        btn.classList.remove('active');
        showToast('Removed from wishlist');
    } else {
        wishlist.add(id);
        btn.textContent = '♥';
        btn.classList.add('active');
        showToast('Added to wishlist ❤️');
    }
    localStorage.setItem('flatfinder_wishlist', JSON.stringify([...wishlist]));
}

// ---- Search (Home page) ----
function performSearch() {
    const location = document.getElementById('heroLocation')?.value || '';
    const params = new URLSearchParams();
    if (location) params.set('city', location);
    window.location.href = `listings.html?${params.toString()}`;
}

function searchByCity(city) {
    window.location.href = `listings.html?city=${encodeURIComponent(city)}`;
}

// ---- Post Listing Form ----
function goToStep(step) {
    document.querySelectorAll('.form-panel').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.form-step').forEach(s => s.classList.remove('active'));

    document.getElementById(`step${step}`).classList.add('active');
    document.querySelectorAll('.form-step').forEach(s => {
        if (parseInt(s.dataset.step) <= step) s.classList.add('active');
    });

    // Scroll to top of form
    document.querySelector('.post-form-wrapper').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function handlePostListing(e) {
    e.preventDefault();
    document.getElementById('postListingForm').style.display = 'none';
    document.getElementById('postSuccess').style.display = 'block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetPostForm() {
    document.getElementById('postListingForm').style.display = 'block';
    document.getElementById('postSuccess').style.display = 'none';
    document.getElementById('postListingForm').reset();
    goToStep(1);
}

function handlePhotoUpload(e) {
    const preview = document.getElementById('photoPreview');
    preview.innerHTML = '';
    const files = Array.from(e.target.files).slice(0, 10);
    files.forEach(file => {
        const reader = new FileReader();
        reader.onload = (ev) => {
            const div = document.createElement('div');
            div.className = 'photo-thumb';
            div.innerHTML = `<img src="${ev.target.result}" alt="Preview"><button type="button" onclick="this.parentElement.remove()">×</button>`;
            preview.appendChild(div);
        };
        reader.readAsDataURL(file);
    });
}

// ---- Navbar scroll effect ----
window.addEventListener('scroll', () => {
    const nav = document.querySelector('.navbar');
    if (window.scrollY > 50) {
        nav.classList.add('scrolled');
    } else {
        nav.classList.remove('scrolled');
    }
});

// ---- Scroll reveal animation ----
const revealElements = document.querySelectorAll('.step-card, .location-card, .testimonial-card, .listing-card');
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
        }
    });
}, { threshold: 0.1 });

revealElements.forEach(el => revealObserver.observe(el));

