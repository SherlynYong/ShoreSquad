/**
 * ShoreSquad App - Interactive Beach Cleanup Platform
 * Modern JavaScript with ES6+ features, performance optimizations, and accessibility
 */

// ===== APP CONFIGURATION =====
const APP_CONFIG = {
  name: 'ShoreSquad',
  version: '1.0.0',
  api: {
    weather: 'https://api.openweathermap.org/data/2.5',
    geocoding: 'https://api.openweathermap.org/geo/1.0',
    // Note: Replace with your actual API key
    apiKey: 'YOUR_OPENWEATHER_API_KEY'
  },
  map: {
    defaultCenter: [39.8283, -98.5795], // Geographic center of USA
    defaultZoom: 6
  },
  storage: {
    prefix: 'shoresquad_',
    keys: {
      userLocation: 'user_location',
      preferences: 'preferences',
      events: 'cached_events'
    }
  }
};

// ===== UTILITY FUNCTIONS =====
const Utils = {
  /**
   * Debounce function calls
   */
  debounce(func, wait, immediate) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        timeout = null;
        if (!immediate) func(...args);
      };
      const callNow = immediate && !timeout;
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
      if (callNow) func(...args);
    };
  },

  /**
   * Throttle function calls
   */
  throttle(func, limit) {
    let inThrottle;
    return function(...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  },

  /**
   * Check if device is mobile
   */
  isMobile() {
    return window.innerWidth <= 768;
  },

  /**
   * Check if user prefers reduced motion
   */
  prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  },

  /**
   * Format date for display
   */
  formatDate(date) {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    }).format(new Date(date));
  },

  /**
   * Generate unique ID
   */
  generateId() {
    return Math.random().toString(36).substr(2, 9);
  },

  /**
   * Local storage helper
   */
  storage: {
    set(key, value) {
      try {
        localStorage.setItem(APP_CONFIG.storage.prefix + key, JSON.stringify(value));
        return true;
      } catch (e) {
        console.warn('Failed to save to localStorage:', e);
        return false;
      }
    },
    get(key) {
      try {
        const item = localStorage.getItem(APP_CONFIG.storage.prefix + key);
        return item ? JSON.parse(item) : null;
      } catch (e) {
        console.warn('Failed to get from localStorage:', e);
        return null;
      }
    },
    remove(key) {
      try {
        localStorage.removeItem(APP_CONFIG.storage.prefix + key);
        return true;
      } catch (e) {
        console.warn('Failed to remove from localStorage:', e);
        return false;
      }
    }
  }
};

// ===== LOADING MANAGER =====
class LoadingManager {
  constructor() {
    this.loadingScreen = document.getElementById('loading-screen');
    this.isLoading = true;
  }

  show() {
    if (this.loadingScreen) {
      this.loadingScreen.classList.remove('hidden');
      this.isLoading = true;
    }
  }

  hide() {
    if (this.loadingScreen) {
      this.loadingScreen.classList.add('hidden');
      this.isLoading = false;
      
      // Remove loading screen after animation
      setTimeout(() => {
        if (this.loadingScreen.classList.contains('hidden')) {
          this.loadingScreen.style.display = 'none';
        }
      }, 300);
    }
  }
}

// ===== NAVIGATION MANAGER =====
class NavigationManager {
  constructor() {
    this.navToggle = document.querySelector('.nav-toggle');
    this.navMenu = document.querySelector('.nav-menu');
    this.navLinks = document.querySelectorAll('.nav-link');
    this.bottomNavItems = document.querySelectorAll('.bottom-nav-item');
    
    this.init();
  }

  init() {
    this.bindEvents();
    this.initActiveState();
    this.initScrollSpy();
  }

  bindEvents() {
    // Mobile menu toggle
    if (this.navToggle && this.navMenu) {
      this.navToggle.addEventListener('click', (e) => {
        e.preventDefault();
        this.toggleMobileMenu();
      });

      // Close menu when clicking outside
      document.addEventListener('click', (e) => {
        if (!this.navToggle.contains(e.target) && !this.navMenu.contains(e.target)) {
          this.closeMobileMenu();
        }
      });
    }

    // Navigation links
    [...this.navLinks, ...this.bottomNavItems].forEach(link => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (href.startsWith('#')) {
          e.preventDefault();
          this.scrollToSection(href.substring(1));
          this.closeMobileMenu();
        }
      });
    });

    // Escape key to close mobile menu
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isMobileMenuOpen()) {
        this.closeMobileMenu();
      }
    });
  }

  toggleMobileMenu() {
    const isOpen = this.isMobileMenuOpen();
    this.navMenu.classList.toggle('active', !isOpen);
    this.navToggle.setAttribute('aria-expanded', !isOpen);
    
    // Prevent body scroll when menu is open
    document.body.style.overflow = !isOpen ? 'hidden' : '';
  }

  closeMobileMenu() {
    this.navMenu.classList.remove('active');
    this.navToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  isMobileMenuOpen() {
    return this.navMenu.classList.contains('active');
  }

  scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
      const headerHeight = 70; // Account for fixed header
      const elementPosition = section.offsetTop - headerHeight;
      
      window.scrollTo({
        top: elementPosition,
        behavior: 'smooth'
      });
    }
  }

  initActiveState() {
    // Set initial active state based on current section
    this.updateActiveNavigation();
  }

  initScrollSpy() {
    const sections = document.querySelectorAll('section[id]');
    const options = {
      rootMargin: '-70px 0px -70% 0px', // Account for header height
      threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          this.setActiveSection(entry.target.id);
        }
      });
    }, options);

    sections.forEach(section => observer.observe(section));
  }

  setActiveSection(sectionId) {
    // Update main navigation
    this.navLinks.forEach(link => {
      const href = link.getAttribute('href');
      const isActive = href === `#${sectionId}`;
      link.classList.toggle('active', isActive);
    });

    // Update bottom navigation
    this.bottomNavItems.forEach(item => {
      const href = item.getAttribute('href');
      const isActive = href === `#${sectionId}`;
      item.classList.toggle('active', isActive);
    });
  }

  updateActiveNavigation() {
    // Implementation for updating active state
    const currentSection = this.getCurrentSection();
    if (currentSection) {
      this.setActiveSection(currentSection);
    }
  }

  getCurrentSection() {
    const sections = document.querySelectorAll('section[id]');
    const scrollPosition = window.scrollY + 100; // Offset for header

    for (let section of sections) {
      const sectionTop = section.offsetTop;
      const sectionBottom = sectionTop + section.offsetHeight;
      
      if (scrollPosition >= sectionTop && scrollPosition < sectionBottom) {
        return section.id;
      }
    }
    return null;
  }
}

// ===== WEATHER MANAGER =====
class WeatherManager {
  constructor() {
    this.locationElement = document.getElementById('weather-location-text');
    this.tempElement = document.getElementById('weather-temp-value');
    this.conditionElement = document.getElementById('weather-condition');
    this.windElement = document.getElementById('weather-wind');
    this.visibilityElement = document.getElementById('weather-visibility');
    this.iconElement = document.getElementById('weather-icon');
    this.recommendationElement = document.getElementById('cleanup-recommendation');
    
    this.currentLocation = null;
    this.init();
  }

  async init() {
    try {
      await this.getCurrentLocation();
      await this.fetchWeather();
    } catch (error) {
      console.error('Weather initialization failed:', error);
      this.showError('Unable to load weather data');
    }
  }

  async getCurrentLocation() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation not supported'));
        return;
      }

      // Check cached location first
      const cachedLocation = Utils.storage.get(APP_CONFIG.storage.keys.userLocation);
      if (cachedLocation && this.isLocationValid(cachedLocation)) {
        this.currentLocation = cachedLocation;
        resolve(cachedLocation);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lon: position.coords.longitude,
            timestamp: Date.now()
          };
          
          this.currentLocation = location;
          Utils.storage.set(APP_CONFIG.storage.keys.userLocation, location);
          resolve(location);
        },
        (error) => {
          console.warn('Geolocation error:', error);
          // Fall back to default location (e.g., San Francisco)
          this.currentLocation = { lat: 37.7749, lon: -122.4194 };
          resolve(this.currentLocation);
        },
        {
          enableHighAccuracy: false,
          timeout: 10000,
          maximumAge: 600000 // 10 minutes
        }
      );
    });
  }

  isLocationValid(location) {
    // Check if location is recent (within 1 hour)
    return location.timestamp && (Date.now() - location.timestamp) < 3600000;
  }

  async fetchWeather() {
    if (!this.currentLocation) {
      throw new Error('No location available');
    }

    if (APP_CONFIG.api.apiKey === 'YOUR_OPENWEATHER_API_KEY') {
      this.showMockWeather();
      return;
    }

    try {
      const response = await fetch(
        `${APP_CONFIG.api.weather}/weather?lat=${this.currentLocation.lat}&lon=${this.currentLocation.lon}&appid=${APP_CONFIG.api.apiKey}&units=imperial`
      );

      if (!response.ok) {
        throw new Error(`Weather API error: ${response.status}`);
      }

      const data = await response.json();
      this.updateWeatherDisplay(data);
      this.updateCleanupRecommendation(data);

    } catch (error) {
      console.error('Weather fetch failed:', error);
      this.showMockWeather();
    }
  }

  showMockWeather() {
    // Show mock weather data for demo purposes
    const mockData = {
      name: 'San Francisco',
      main: {
        temp: 68,
        feels_like: 70
      },
      weather: [
        {
          main: 'Clear',
          description: 'clear sky',
          icon: '01d'
        }
      ],
      wind: {
        speed: 8.5
      },
      visibility: 10000
    };

    this.updateWeatherDisplay(mockData);
    this.updateCleanupRecommendation(mockData);
  }

  updateWeatherDisplay(data) {
    if (this.locationElement) {
      this.locationElement.textContent = data.name || 'Your Location';
    }

    if (this.tempElement) {
      this.tempElement.textContent = Math.round(data.main.temp);
    }

    if (this.conditionElement) {
      this.conditionElement.textContent = data.weather[0].description
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
    }

    if (this.windElement) {
      this.windElement.textContent = `${Math.round(data.wind.speed)} mph`;
    }

    if (this.visibilityElement) {
      const visibilityMiles = Math.round(data.visibility / 1609.34 * 10) / 10;
      this.visibilityElement.textContent = `${visibilityMiles} mi`;
    }

    this.updateWeatherIcon(data.weather[0].main);
  }

  updateWeatherIcon(condition) {
    if (!this.iconElement) return;

    const icons = {
      Clear: '☀️',
      Clouds: '☁️',
      Rain: '🌧️',
      Snow: '❄️',
      Thunderstorm: '⛈️',
      Drizzle: '🌦️',
      Mist: '🌫️',
      Fog: '🌫️'
    };

    const emoji = icons[condition] || '🌤️';
    this.iconElement.innerHTML = `<span style="font-size: 48px;">${emoji}</span>`;
  }

  updateCleanupRecommendation(data) {
    if (!this.recommendationElement) return;

    const temp = data.main.temp;
    const wind = data.wind.speed;
    const condition = data.weather[0].main.toLowerCase();

    let recommendation = {
      icon: '🌊',
      text: 'Check conditions for cleanup planning',
      class: 'neutral'
    };

    // Good conditions
    if (temp >= 60 && temp <= 85 && wind < 15 && !['rain', 'snow', 'thunderstorm'].includes(condition)) {
      recommendation = {
        icon: '🌊',
        text: 'Perfect conditions for a beach cleanup!',
        class: 'good'
      };
    }
    // Okay conditions
    else if (temp >= 50 && temp <= 90 && wind < 20) {
      recommendation = {
        icon: '👍',
        text: 'Good conditions for cleanup activities',
        class: 'okay'
      };
    }
    // Poor conditions
    else {
      recommendation = {
        icon: '⚠️',
        text: 'Consider rescheduling - weather may be challenging',
        class: 'poor'
      };
    }

    const iconElement = this.recommendationElement.querySelector('.recommendation-icon');
    const textElement = this.recommendationElement.querySelector('.recommendation-text');

    if (iconElement) iconElement.textContent = recommendation.icon;
    if (textElement) textElement.textContent = recommendation.text;

    // Update styling based on recommendation
    this.recommendationElement.className = `cleanup-recommendation ${recommendation.class}`;
  }

  showError(message) {
    if (this.locationElement) {
      this.locationElement.textContent = 'Location unavailable';
    }
    if (this.tempElement) {
      this.tempElement.textContent = '--';
    }
    if (this.conditionElement) {
      this.conditionElement.textContent = message;
    }
  }
}

// ===== ANIMATION MANAGER =====
class AnimationManager {
  constructor() {
    this.animatedElements = new Set();
    this.init();
  }

  init() {
    this.initCounterAnimations();
    this.initScrollAnimations();
    this.initIntersectionObserver();
  }

  initCounterAnimations() {
    const counters = document.querySelectorAll('[data-count]');
    
    counters.forEach(counter => {
      const target = parseFloat(counter.dataset.count);
      const duration = 2000; // 2 seconds
      const startTime = performance.now();
      
      const animate = (currentTime) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function for smooth animation
        const easeOutQuart = 1 - Math.pow(1 - progress, 4);
        const current = target * easeOutQuart;
        
        if (target % 1 === 0) {
          counter.textContent = Math.floor(current);
        } else {
          counter.textContent = current.toFixed(1);
        }
        
        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      };
      
      // Start animation when element is visible
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && !this.animatedElements.has(counter)) {
            this.animatedElements.add(counter);
            requestAnimationFrame(animate);
            observer.unobserve(counter);
          }
        });
      }, { threshold: 0.5 });
      
      observer.observe(counter);
    });
  }

  initScrollAnimations() {
    // Add scroll-triggered animations for elements
    const animatableElements = document.querySelectorAll('.feature-item, .stat-card, .about-features');
    
    animatableElements.forEach((element, index) => {
      element.style.opacity = '0';
      element.style.transform = 'translateY(30px)';
      element.style.transition = `opacity 0.6s ease ${index * 0.1}s, transform 0.6s ease ${index * 0.1}s`;
    });
  }

  initIntersectionObserver() {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    // Observe elements for scroll animations
    document.querySelectorAll('.feature-item, .stat-card, .about-features').forEach(el => {
      observer.observe(el);
    });
  }
}

// ===== EVENT MANAGER =====
class EventManager {
  constructor() {
    this.eventsList = document.getElementById('events-list');
    this.loadMoreBtn = document.getElementById('load-more-events');
    this.createEventBtn = document.getElementById('create-event-btn');
    this.events = [];
    
    this.init();
  }

  init() {
    this.bindEvents();
    this.loadEvents();
  }

  bindEvents() {
    if (this.loadMoreBtn) {
      this.loadMoreBtn.addEventListener('click', () => {
        this.loadMoreEvents();
      });
    }

    if (this.createEventBtn) {
      this.createEventBtn.addEventListener('click', () => {
        this.showCreateEventModal();
      });
    }
  }

  async loadEvents() {
    try {
      // In a real app, this would fetch from an API
      const mockEvents = this.generateMockEvents();
      this.events = mockEvents;
      this.renderEvents();
    } catch (error) {
      console.error('Failed to load events:', error);
    }
  }

  generateMockEvents() {
    const locations = [
      'Santa Monica Beach', 'Golden Gate Park Beach', 'Malibu Coast',
      'Venice Beach', 'Half Moon Bay', 'Capitola Beach', 'Carmel Beach'
    ];
    
    const organizers = [
      'Ocean Warriors', 'Beach Guardians', 'Coastal Cleaners',
      'Wave Riders', 'Sand Angels', 'Marine Heroes'
    ];

    const events = [];
    
    for (let i = 0; i < 6; i++) {
      const date = new Date();
      date.setDate(date.getDate() + Math.floor(Math.random() * 30));
      
      events.push({
        id: Utils.generateId(),
        title: `${locations[Math.floor(Math.random() * locations.length)]} Cleanup`,
        organizer: organizers[Math.floor(Math.random() * organizers.length)],
        date: date.toISOString(),
        participants: Math.floor(Math.random() * 50) + 5,
        location: locations[Math.floor(Math.random() * locations.length)],
        description: 'Join us for a fun beach cleanup event! Bring friends and help protect our coastlines.',
        difficulty: ['Easy', 'Moderate', 'Challenging'][Math.floor(Math.random() * 3)],
        estimatedDuration: ['2 hours', '3 hours', '4 hours'][Math.floor(Math.random() * 3)]
      });
    }
    
    return events.sort((a, b) => new Date(a.date) - new Date(b.date));
  }

  renderEvents() {
    if (!this.eventsList) return;

    // Clear skeleton loading
    this.eventsList.innerHTML = '';
    
    this.events.forEach(event => {
      const eventElement = this.createEventElement(event);
      this.eventsList.appendChild(eventElement);
    });
  }

  createEventElement(event) {
    const eventEl = document.createElement('div');
    eventEl.className = 'event-card';
    eventEl.setAttribute('role', 'article');
    eventEl.setAttribute('aria-labelledby', `event-title-${event.id}`);

    eventEl.innerHTML = `
      <div class="event-card-header">
        <div class="event-avatar">
          <span class="event-avatar-icon">🌊</span>
        </div>
        <div class="event-meta">
          <h3 id="event-title-${event.id}" class="event-title">${event.title}</h3>
          <p class="event-organizer">Organized by ${event.organizer}</p>
          <p class="event-date">${Utils.formatDate(event.date)}</p>
        </div>
        <div class="event-participants">
          <span class="participants-count">${event.participants}</span>
          <span class="participants-label">joining</span>
        </div>
      </div>
      <div class="event-card-body">
        <p class="event-description">${event.description}</p>
        <div class="event-details">
          <span class="event-detail">
            <span class="detail-icon">📍</span>
            ${event.location}
          </span>
          <span class="event-detail">
            <span class="detail-icon">⏱️</span>
            ${event.estimatedDuration}
          </span>
          <span class="event-detail">
            <span class="detail-icon">📊</span>
            ${event.difficulty}
          </span>
        </div>
      </div>
      <div class="event-card-actions">
        <button class="btn btn-primary btn-small" onclick="app.eventManager.joinEvent('${event.id}')">
          Join Cleanup
        </button>
        <button class="btn btn-outline btn-small" onclick="app.eventManager.shareEvent('${event.id}')">
          Share
        </button>
      </div>
    `;

    // Add event card styles
    eventEl.style.cssText = `
      background: var(--color-white);
      border-radius: var(--border-radius-lg);
      padding: var(--spacing-6);
      box-shadow: var(--shadow-sm);
      border: 1px solid var(--color-gray-200);
      transition: all var(--transition-fast);
    `;

    return eventEl;
  }

  loadMoreEvents() {
    // Simulate loading more events
    const moreEvents = this.generateMockEvents();
    this.events = [...this.events, ...moreEvents];
    this.renderEvents();
  }

  joinEvent(eventId) {
    const event = this.events.find(e => e.id === eventId);
    if (event) {
      alert(`Thanks for joining "${event.title}"! You'll receive confirmation details soon.`);
      // In a real app, this would make an API call to join the event
    }
  }

  shareEvent(eventId) {
    const event = this.events.find(e => e.id === eventId);
    if (event && navigator.share) {
      navigator.share({
        title: event.title,
        text: event.description,
        url: window.location.href
      });
    } else {
      // Fallback to copying link
      const url = `${window.location.href}#event-${eventId}`;
      navigator.clipboard.writeText(url).then(() => {
        alert('Event link copied to clipboard!');
      });
    }
  }

  showCreateEventModal() {
    const modal = document.getElementById('create-event-modal');
    if (modal) {
      modal.classList.add('active');
      modal.setAttribute('aria-hidden', 'false');
      
      // Focus management for accessibility
      const firstInput = modal.querySelector('input, button, textarea, select');
      if (firstInput) {
        firstInput.focus();
      }
    }
  }
}

// ===== MODAL MANAGER =====
class ModalManager {
  constructor() {
    this.modals = document.querySelectorAll('.modal');
    this.init();
  }

  init() {
    this.bindEvents();
  }

  bindEvents() {
    this.modals.forEach(modal => {
      const closeBtn = modal.querySelector('.modal-close');
      const backdrop = modal.querySelector('.modal-backdrop');

      if (closeBtn) {
        closeBtn.addEventListener('click', () => {
          this.closeModal(modal);
        });
      }

      if (backdrop) {
        backdrop.addEventListener('click', () => {
          this.closeModal(modal);
        });
      }
    });

    // Close modal on escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.closeAllModals();
      }
    });
  }

  closeModal(modal) {
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  closeAllModals() {
    this.modals.forEach(modal => {
      this.closeModal(modal);
    });
  }
}

// ===== PERFORMANCE MANAGER =====
class PerformanceManager {
  constructor() {
    this.init();
  }

  init() {
    this.initLazyLoading();
    this.initServiceWorker();
    this.initPerformanceMonitoring();
  }

  initLazyLoading() {
    // Lazy load images when they're about to enter viewport
    const images = document.querySelectorAll('img[data-src]');
    
    if ('IntersectionObserver' in window) {
      const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target;
            img.src = img.dataset.src;
            img.classList.remove('lazy');
            imageObserver.unobserve(img);
          }
        });
      });

      images.forEach(img => imageObserver.observe(img));
    } else {
      // Fallback for older browsers
      images.forEach(img => {
        img.src = img.dataset.src;
      });
    }
  }

  initServiceWorker() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
          .then(registration => {
            console.log('SW registered: ', registration);
          })
          .catch(registrationError => {
            console.log('SW registration failed: ', registrationError);
          });
      });
    }
  }

  initPerformanceMonitoring() {
    // Monitor Core Web Vitals
    if ('web-vitals' in window) {
      // This would require the web-vitals library
      // getCLS(console.log);
      // getFID(console.log);
      // getFCP(console.log);
      // getLCP(console.log);
      // getTTFB(console.log);
    }

    // Log performance timing
    window.addEventListener('load', () => {
      setTimeout(() => {
        const perfData = performance.timing;
        const loadTime = perfData.loadEventEnd - perfData.navigationStart;
        console.log(`Page load time: ${loadTime}ms`);
      }, 0);
    });
  }
}

// ===== MAIN APP CLASS =====
class ShoreSquadApp {
  constructor() {
    this.loadingManager = null;
    this.navigationManager = null;
    this.weatherManager = null;
    this.animationManager = null;
    this.eventManager = null;
    this.modalManager = null;
    this.performanceManager = null;

    this.init();
  }

  async init() {
    try {
      // Initialize loading screen
      this.loadingManager = new LoadingManager();

      // Wait for DOM to be fully loaded
      if (document.readyState === 'loading') {
        await new Promise(resolve => {
          document.addEventListener('DOMContentLoaded', resolve);
        });
      }

      // Initialize core managers
      this.navigationManager = new NavigationManager();
      this.modalManager = new ModalManager();
      this.performanceManager = new PerformanceManager();

      // Initialize feature managers with slight delay for better UX
      setTimeout(() => {
        this.weatherManager = new WeatherManager();
        this.animationManager = new AnimationManager();
        this.eventManager = new EventManager();
      }, 500);

      // Hide loading screen
      setTimeout(() => {
        this.loadingManager.hide();
      }, 1000);

      // Initialize additional features
      this.initEventListeners();
      this.initAccessibilityFeatures();

      console.log('🌊 ShoreSquad app initialized successfully!');
      
    } catch (error) {
      console.error('App initialization failed:', error);
      this.loadingManager?.hide();
    }
  }

  initEventListeners() {
    // Hero CTAs
    const startCleanupBtn = document.getElementById('start-cleanup-btn');
    const findEventsBtn = document.getElementById('find-events-btn');
    const joinCleanupBtn = document.getElementById('join-cleanup-btn');

    if (startCleanupBtn) {
      startCleanupBtn.addEventListener('click', () => {
        this.navigationManager.scrollToSection('map');
      });
    }

    if (findEventsBtn) {
      findEventsBtn.addEventListener('click', () => {
        this.navigationManager.scrollToSection('events');
      });
    }

    if (joinCleanupBtn) {
      joinCleanupBtn.addEventListener('click', () => {
        this.navigationManager.scrollToSection('events');
      });
    }

    // Keyboard navigation support
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 'k':
            e.preventDefault();
            // Open search/navigation
            this.navigationManager.scrollToSection('map');
            break;
        }
      }
    });
  }

  initAccessibilityFeatures() {
    // High contrast mode detection
    const mediaQuery = window.matchMedia('(prefers-contrast: high)');
    mediaQuery.addListener((e) => {
      document.body.classList.toggle('high-contrast', e.matches);
    });
    
    if (mediaQuery.matches) {
      document.body.classList.add('high-contrast');
    }

    // Reduced motion detection
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    motionQuery.addListener((e) => {
      document.body.classList.toggle('reduced-motion', e.matches);
    });
    
    if (motionQuery.matches) {
      document.body.classList.add('reduced-motion');
    }

    // Focus management
    this.initFocusManagement();
  }

  initFocusManagement() {
    // Add focus indicators for keyboard navigation
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        document.body.classList.add('keyboard-navigation');
      }
    });

    document.addEventListener('mousedown', () => {
      document.body.classList.remove('keyboard-navigation');
    });

    // Skip link functionality
    const skipLink = document.querySelector('.skip-link');
    if (skipLink) {
      skipLink.addEventListener('click', (e) => {
        e.preventDefault();
        const mainContent = document.getElementById('main-content');
        if (mainContent) {
          mainContent.focus();
          mainContent.scrollIntoView({ behavior: 'smooth' });
        }
      });
    }
  }
}

// ===== APP INITIALIZATION =====
// Initialize app when DOM is ready
let app;

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    app = new ShoreSquadApp();
  });
} else {
  app = new ShoreSquadApp();
}

// Make app globally available for debugging
window.shoreSquadApp = app;

// ===== ERROR HANDLING =====
window.addEventListener('error', (e) => {
  console.error('Global error:', e.error);
  // In production, send to error tracking service
});

window.addEventListener('unhandledrejection', (e) => {
  console.error('Unhandled promise rejection:', e.reason);
  // In production, send to error tracking service
});

// ===== PERFORMANCE MONITORING =====
// Monitor long tasks
if ('PerformanceObserver' in window) {
  try {
    const longTaskObserver = new PerformanceObserver((list) => {
      list.getEntries().forEach((entry) => {
        if (entry.duration > 50) {
          console.warn(`Long task detected: ${entry.duration}ms`);
        }
      });
    });
    
    longTaskObserver.observe({ entryTypes: ['longtask'] });
  } catch (e) {
    // Ignore if not supported
  }
}

// Export for ES6 modules (if needed)
export default ShoreSquadApp;