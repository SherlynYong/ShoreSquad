/**
 * ShoreSquad App - Interactive Beach Cleanup Coordinator
 * 
 * Features:
 * - Weather API integration
 * - Interactive maps for beach locations
 * - Social features for crew coordination
 * - Progressive Web App capabilities
 * - Accessibility-first design
 * - Performance optimized
 */

class ShoreSquadApp {
    constructor() {
        this.isInitialized = false;
        this.currentLocation = null;
        this.weatherData = null;
        this.beachLocations = [];
        this.userSettings = this.loadUserSettings();
        
        // Initialize app when DOM is ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.init());
        } else {
            this.init();
        }
    }

    /**
     * Initialize the application
     */
    async init() {
        if (this.isInitialized) return;
        
        console.log('🏄‍♀️ ShoreSquad App initializing...');
        
        try {
            // Set up accessibility features
            this.setupAccessibility();
            
            // Initialize navigation
            this.setupNavigation();
            
            // Initialize interactive features
            this.setupInteractiveElements();
            
            // Request user location if not available
            await this.requestLocation();
            
            // Load weather data
            await this.loadWeatherData();
            
            // Initialize map (placeholder for now)
            this.initializeMap();
            
            // Load beach cleanup events
            this.loadEvents();
            
            // Setup performance monitoring
            this.setupPerformanceMonitoring();
            
            this.isInitialized = true;
            console.log('✅ ShoreSquad App ready!');
            
        } catch (error) {
            console.error('❌ Failed to initialize ShoreSquad App:', error);
            this.showErrorMessage('Failed to load app. Please refresh the page.');
        }
    }

    /**
     * Setup accessibility features
     */
    setupAccessibility() {
        // Focus management for keyboard navigation
        this.setupFocusManagement();
        
        // ARIA live regions for dynamic content
        this.createLiveRegions();
        
        // Keyboard shortcuts
        this.setupKeyboardShortcuts();
    }

    /**
     * Setup focus management for better accessibility
     */
    setupFocusManagement() {
        // Focus visible polyfill
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                document.body.classList.add('keyboard-navigation');
            }
        });

        document.addEventListener('mousedown', () => {
            document.body.classList.remove('keyboard-navigation');
        });
    }

    /**
     * Create ARIA live regions for screen readers
     */
    createLiveRegions() {
        const liveRegion = document.createElement('div');
        liveRegion.setAttribute('aria-live', 'polite');
        liveRegion.setAttribute('aria-atomic', 'true');
        liveRegion.className = 'sr-only';
        liveRegion.id = 'live-region';
        document.body.appendChild(liveRegion);
    }

    /**
     * Announce message to screen readers
     */
    announceToScreenReader(message) {
        const liveRegion = document.getElementById('live-region');
        if (liveRegion) {
            liveRegion.textContent = message;
            // Clear after announcement
            setTimeout(() => {
                liveRegion.textContent = '';
            }, 1000);
        }
    }

    /**
     * Setup keyboard shortcuts
     */
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Alt + M: Go to map
            if (e.altKey && e.key === 'm') {
                e.preventDefault();
                this.navigateToSection('map');
            }
            
            // Alt + W: Go to weather
            if (e.altKey && e.key === 'w') {
                e.preventDefault();
                this.navigateToSection('weather');
            }
            
            // Alt + E: Go to events
            if (e.altKey && e.key === 'e') {
                e.preventDefault();
                this.navigateToSection('events');
            }
            
            // Escape: Close modals/menus
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
        });
    }

    /**
     * Navigate to a section and focus it
     */
    navigateToSection(sectionId) {
        const section = document.getElementById(sectionId);
        if (section) {
            section.scrollIntoView({ behavior: 'smooth' });
            section.focus();
            this.announceToScreenReader(`Navigated to ${sectionId} section`);
        }
    }

    /**
     * Close all modals and menus
     */
    closeAllModals() {
        // Close mobile navigation
        const navMenu = document.getElementById('nav-menu');
        const navToggle = document.querySelector('.nav-toggle');
        
        if (navMenu && navToggle) {
            navMenu.classList.remove('nav-menu--open');
            navToggle.setAttribute('aria-expanded', 'false');
        }
        
        // Close any other modals here
    }

    /**
     * Setup navigation functionality
     */
    setupNavigation() {
        // Mobile navigation toggle
        const navToggle = document.querySelector('.nav-toggle');
        const navMenu = document.getElementById('nav-menu');
        
        if (navToggle && navMenu) {
            navToggle.addEventListener('click', () => {
                const isOpen = navMenu.classList.contains('nav-menu--open');
                
                navMenu.classList.toggle('nav-menu--open');
                navToggle.setAttribute('aria-expanded', !isOpen);
                
                // Focus management
                if (!isOpen) {
                    // Focus first menu item when opening
                    const firstMenuItem = navMenu.querySelector('.nav-link');
                    if (firstMenuItem) {
                        firstMenuItem.focus();
                    }
                }
            });
        }

        // Smooth scrolling for navigation links
        document.querySelectorAll('a[href^="#"]').forEach(link => {
            link.addEventListener('click', (e) => {
                const href = link.getAttribute('href');
                if (href !== '#') {
                    const target = document.querySelector(href);
                    if (target) {
                        e.preventDefault();
                        target.scrollIntoView({ 
                            behavior: 'smooth',
                            block: 'start'
                        });
                        
                        // Close mobile menu if open
                        if (navMenu) {
                            navMenu.classList.remove('nav-menu--open');
                            navToggle?.setAttribute('aria-expanded', 'false');
                        }
                    }
                }
            });
        });
    }

    /**
     * Setup interactive elements
     */
    setupInteractiveElements() {
        // Location button
        const locateBtn = document.getElementById('locate-me');
        if (locateBtn) {
            locateBtn.addEventListener('click', () => this.getCurrentLocation());
        }

        // Filter beaches button
        const filterBtn = document.getElementById('filter-beaches');
        if (filterBtn) {
            filterBtn.addEventListener('click', () => this.showBeachFilter());
        }

        // Create event button
        const createEventBtn = document.getElementById('create-event');
        if (createEventBtn) {
            createEventBtn.addEventListener('click', () => this.showCreateEventModal());
        }

        // View all events button
        const viewAllBtn = document.getElementById('view-all-events');
        if (viewAllBtn) {
            viewAllBtn.addEventListener('click', () => this.showAllEvents());
        }

        // Event join buttons
        this.setupEventButtons();
    }

    /**
     * Setup event-related buttons
     */
    setupEventButtons() {
        document.addEventListener('click', (e) => {
            if (e.target.matches('.btn') && e.target.textContent.includes('Join Event')) {
                e.preventDefault();
                this.joinEvent(e.target);
            }
        });
    }

    /**
     * Join a cleanup event
     */
    async joinEvent(button) {
        try {
            button.disabled = true;
            button.textContent = 'Joining...';
            
            // Simulate API call
            await this.delay(1000);
            
            button.textContent = 'Joined! ✓';
            button.classList.remove('btn--primary');
            button.classList.add('btn--success');
            
            this.announceToScreenReader('Successfully joined the cleanup event');
            this.showSuccessMessage('You\'ve joined the cleanup! Check your crew for updates.');
            
        } catch (error) {
            console.error('Failed to join event:', error);
            button.disabled = false;
            button.textContent = 'Join Event';
            this.showErrorMessage('Failed to join event. Please try again.');
        }
    }

    /**
     * Request user location
     */
    async requestLocation() {
        if (!navigator.geolocation) {
            console.warn('Geolocation not supported');
            return;
        }

        try {
            const position = await new Promise((resolve, reject) => {
                navigator.geolocation.getCurrentPosition(resolve, reject, {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 300000 // 5 minutes
                });
            });

            this.currentLocation = {
                lat: position.coords.latitude,
                lng: position.coords.longitude,
                accuracy: position.coords.accuracy
            };

            console.log('📍 Location acquired:', this.currentLocation);
            this.announceToScreenReader('Location detected successfully');
            
        } catch (error) {
            console.warn('Failed to get location:', error.message);
            // Use default location (Sydney, Australia)
            this.currentLocation = {
                lat: -33.8688,
                lng: 151.2093,
                accuracy: null
            };
        }
    }

    /**
     * Get current location (button handler)
     */
    async getCurrentLocation() {
        const button = document.getElementById('locate-me');
        if (button) {
            button.disabled = true;
            button.textContent = '📍 Locating...';
        }

        try {
            await this.requestLocation();
            
            if (button) {
                button.textContent = '📍 Location Found';
                setTimeout(() => {
                    button.disabled = false;
                    button.textContent = '📍 Find My Location';
                }, 2000);
            }
            
            this.showSuccessMessage('Location updated! Showing beaches near you.');
            this.updateMapLocation();
            await this.loadWeatherData();
            
        } catch (error) {
            console.error('Location error:', error);
            
            if (button) {
                button.disabled = false;
                button.textContent = '📍 Find My Location';
            }
            
            this.showErrorMessage('Unable to get your location. Using default area.');
        }
    }

    /**
     * Load weather data
     */
    async loadWeatherData() {
        if (!this.currentLocation) return;

        try {
            // Simulate weather API call with realistic data
            await this.delay(800);
            
            this.weatherData = {
                temperature: Math.round(18 + Math.random() * 12), // 18-30°C
                description: ['Sunny', 'Partly cloudy', 'Clear', 'Light breeze'][Math.floor(Math.random() * 4)],
                windSpeed: Math.round(5 + Math.random() * 15), // 5-20 km/h
                uvIndex: Math.round(3 + Math.random() * 7), // 3-10
                tide: ['High tide in 2h', 'Low tide in 45min', 'Rising', 'Falling'][Math.floor(Math.random() * 4)],
                location: 'Your Area'
            };

            this.updateWeatherDisplay();
            console.log('🌤️ Weather data loaded:', this.weatherData);
            
        } catch (error) {
            console.error('Failed to load weather:', error);
            this.showErrorMessage('Weather data unavailable');
        }
    }

    /**
     * Update weather display
     */
    updateWeatherDisplay() {
        if (!this.weatherData) return;

        const elements = {
            temp: document.getElementById('current-temp'),
            desc: document.getElementById('weather-desc'),
            location: document.getElementById('weather-location'),
            wind: document.getElementById('wind-speed'),
            tide: document.getElementById('tide-info'),
            uv: document.getElementById('uv-index')
        };

        if (elements.temp) elements.temp.textContent = `${this.weatherData.temperature}°C`;
        if (elements.desc) elements.desc.textContent = this.weatherData.description;
        if (elements.location) elements.location.textContent = this.weatherData.location;
        if (elements.wind) elements.wind.textContent = `${this.weatherData.windSpeed} km/h`;
        if (elements.tide) elements.tide.textContent = this.weatherData.tide;
        if (elements.uv) elements.uv.textContent = this.weatherData.uvIndex;

        // Update weather icon based on description
        const iconElement = document.querySelector('.weather-icon');
        if (iconElement) {
            const icons = {
                'Sunny': '☀️',
                'Partly cloudy': '⛅',
                'Clear': '🌤️',
                'Light breeze': '🌊'
            };
            iconElement.textContent = icons[this.weatherData.description] || '🌤️';
        }
    }

    /**
     * Initialize map placeholder
     */
    initializeMap() {
        const mapElement = document.getElementById('beach-map');
        if (mapElement) {
            // Add loading animation
            mapElement.innerHTML = `
                <div class="map-loading">
                    <div class="loading-spinner"></div>
                    <p>Loading beach locations...</p>
                </div>
            `;

            // Simulate map loading
            setTimeout(() => {
                mapElement.innerHTML = `
                    <div class="map-content">
                        <h3>🏖️ Interactive Beach Map</h3>
                        <p>📍 5 cleanup spots within 10km</p>
                        <p>🌊 2 high-priority beaches</p>
                        <p>👥 Active cleanup crews nearby</p>
                        <div class="map-legend">
                            <span>🔴 Needs urgent cleanup</span>
                            <span>🟡 Moderate cleanup needed</span>
                            <span>🟢 Well maintained</span>
                        </div>
                    </div>
                `;
            }, 1500);
        }
    }

    /**
     * Update map location
     */
    updateMapLocation() {
        const mapElement = document.getElementById('beach-map');
        if (mapElement && this.currentLocation) {
            // Update map content based on new location
            mapElement.querySelector('p')?.textContent = 
                `📍 Beaches near ${this.currentLocation.lat.toFixed(2)}, ${this.currentLocation.lng.toFixed(2)}`;
        }
    }

    /**
     * Load cleanup events
     */
    loadEvents() {
        // Simulate loading events
        const eventsGrid = document.getElementById('events-grid');
        if (eventsGrid) {
            // Add more sample events
            const sampleEvents = [
                {
                    date: { day: '18', month: 'Dec' },
                    title: 'Manly Beach Morning Cleanup',
                    location: '📍 Manly Beach, Sydney',
                    participants: '👥 31 squad members going',
                    weather: '🌤️ Perfect beach day!'
                },
                {
                    date: { day: '22', month: 'Dec' },
                    title: 'Coogee Cove Crew Mission',
                    location: '📍 Coogee Beach, Sydney',
                    participants: '👥 18 squad members going',
                    weather: '☀️ Sunny and warm!'
                }
            ];

            // Add sample events to existing one
            sampleEvents.forEach(event => {
                const eventCard = this.createEventCard(event);
                eventsGrid.appendChild(eventCard);
            });
        }
    }

    /**
     * Create event card element
     */
    createEventCard(event) {
        const card = document.createElement('article');
        card.className = 'event-card animate-slide-in';
        
        card.innerHTML = `
            <div class="event-date">
                <span class="event-day">${event.date.day}</span>
                <span class="event-month">${event.date.month}</span>
            </div>
            <div class="event-details">
                <h3 class="event-title">${event.title}</h3>
                <p class="event-location">${event.location}</p>
                <p class="event-participants">${event.participants}</p>
                <div class="event-weather">${event.weather}</div>
            </div>
            <button class="btn btn--small btn--primary">Join Event</button>
        `;
        
        return card;
    }

    /**
     * Show beach filter modal
     */
    showBeachFilter() {
        this.showInfoMessage('Beach filter coming soon! 🏖️');
    }

    /**
     * Show create event modal
     */
    showCreateEventModal() {
        this.showInfoMessage('Event creation feature coming soon! 📅');
    }

    /**
     * Show all events
     */
    showAllEvents() {
        this.showInfoMessage('Full events calendar coming soon! 📋');
    }

    /**
     * Load user settings
     */
    loadUserSettings() {
        try {
            const settings = localStorage.getItem('shoreSquadSettings');
            return settings ? JSON.parse(settings) : {
                notifications: true,
                location: 'auto',
                units: 'metric'
            };
        } catch (error) {
            console.warn('Failed to load settings:', error);
            return {
                notifications: true,
                location: 'auto',
                units: 'metric'
            };
        }
    }

    /**
     * Save user settings
     */
    saveUserSettings() {
        try {
            localStorage.setItem('shoreSquadSettings', JSON.stringify(this.userSettings));
        } catch (error) {
            console.warn('Failed to save settings:', error);
        }
    }

    /**
     * Setup performance monitoring
     */
    setupPerformanceMonitoring() {
        // Monitor page load performance
        if ('performance' in window) {
            window.addEventListener('load', () => {
                setTimeout(() => {
                    const perfData = performance.getEntriesByType('navigation')[0];
                    console.log('📊 Page load time:', Math.round(perfData.loadEventEnd - perfData.fetchStart), 'ms');
                }, 0);
            });
        }

        // Monitor memory usage (if available)
        if ('memory' in performance) {
            setInterval(() => {
                const memInfo = performance.memory;
                if (memInfo.usedJSHeapSize / memInfo.totalJSHeapSize > 0.9) {
                    console.warn('⚠️ High memory usage detected');
                }
            }, 60000); // Check every minute
        }
    }

    /**
     * Utility function for delays
     */
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Show success message
     */
    showSuccessMessage(message) {
        this.showToast(message, 'success');
    }

    /**
     * Show error message
     */
    showErrorMessage(message) {
        this.showToast(message, 'error');
    }

    /**
     * Show info message
     */
    showInfoMessage(message) {
        this.showToast(message, 'info');
    }

    /**
     * Show toast notification
     */
    showToast(message, type = 'info') {
        // Create toast container if it doesn't exist
        let toastContainer = document.getElementById('toast-container');
        if (!toastContainer) {
            toastContainer = document.createElement('div');
            toastContainer.id = 'toast-container';
            toastContainer.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 10000;
                pointer-events: none;
            `;
            document.body.appendChild(toastContainer);
        }

        // Create toast element
        const toast = document.createElement('div');
        toast.style.cssText = `
            background: ${type === 'success' ? 'var(--accent-seafoam)' : 
                        type === 'error' ? 'var(--accent-coral)' : 
                        'var(--primary-ocean-blue)'};
            color: white;
            padding: 16px 20px;
            border-radius: 8px;
            margin-bottom: 10px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            max-width: 300px;
            opacity: 0;
            transform: translateX(100px);
            transition: all 0.3s ease;
            pointer-events: auto;
        `;
        
        toast.textContent = message;
        toastContainer.appendChild(toast);

        // Animate in
        setTimeout(() => {
            toast.style.opacity = '1';
            toast.style.transform = 'translateX(0)';
        }, 100);

        // Announce to screen readers
        this.announceToScreenReader(message);

        // Remove after 4 seconds
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100px)';
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }, 4000);
    }
}

/**
 * Intersection Observer for scroll animations
 */
function setupScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-fade-in');
            }
        });
    }, observerOptions);

    // Observe all feature cards and event cards
    document.querySelectorAll('.feature-card, .event-card').forEach(el => {
        observer.observe(el);
    });
}

/**
 * Progressive Web App features
 */
function setupPWA() {
    // Handle install prompt
    let deferredPrompt;
    
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        
        // Show install button
        const installButton = document.createElement('button');
        installButton.textContent = '📱 Install ShoreSquad';
        installButton.className = 'btn btn--secondary';
        installButton.style.cssText = `
            position: fixed;
            bottom: 20px;
            left: 20px;
            z-index: 1000;
        `;
        
        installButton.addEventListener('click', async () => {
            if (deferredPrompt) {
                deferredPrompt.prompt();
                const { outcome } = await deferredPrompt.userChoice;
                console.log('PWA install result:', outcome);
                deferredPrompt = null;
                installButton.remove();
            }
        });
        
        document.body.appendChild(installButton);
        
        // Remove button after 10 seconds if not clicked
        setTimeout(() => {
            if (installButton.parentNode) {
                installButton.remove();
            }
        }, 10000);
    });

    // Handle app installed
    window.addEventListener('appinstalled', () => {
        console.log('✅ ShoreSquad PWA installed successfully');
    });
}

/**
 * Initialize app when script loads
 */
const app = new ShoreSquadApp();

// Setup additional features when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    setupScrollAnimations();
    setupPWA();
});

// Handle online/offline status
window.addEventListener('online', () => {
    app.showSuccessMessage('You\'re back online! 🌐');
});

window.addEventListener('offline', () => {
    app.showInfoMessage('You\'re offline. Some features may be limited. 📱');
});

// Export for potential testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ShoreSquadApp };
}