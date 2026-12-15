// ===================================
// Typed Text Animation
// ===================================
class TypeWriter {
    constructor(element, words, wait = 3000) {
        this.element = element;
        this.words = words;
        this.txt = '';
        this.wordIndex = 0;
        this.wait = parseInt(wait, 10);
        this.type();
        this.isDeleting = false;
    }

    type() {
        const current = this.wordIndex % this.words.length;
        const fullTxt = this.words[current];

        if (this.isDeleting) {
            this.txt = fullTxt.substring(0, this.txt.length - 1);
        } else {
            this.txt = fullTxt.substring(0, this.txt.length + 1);
        }

        this.element.textContent = this.txt;

        let typeSpeed = 100;

        if (this.isDeleting) {
            typeSpeed /= 2;
        }

        if (!this.isDeleting && this.txt === fullTxt) {
            typeSpeed = this.wait;
            this.isDeleting = true;
        } else if (this.isDeleting && this.txt === '') {
            this.isDeleting = false;
            this.wordIndex++;
            typeSpeed = 500;
        }

        setTimeout(() => this.type(), typeSpeed);
    }
}

// Initialize TypeWriter
document.addEventListener('DOMContentLoaded', () => {
    const typedTextElement = document.getElementById('typedText');
    if (typedTextElement) {
        const words = ["SALES ENABLEMENT MANAGER."];
        new TypeWriter(typedTextElement, words, 3000);
    }
    
    // Mobile Navigation Toggle
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.querySelector('.nav-menu');
    
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            navToggle.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
        
        // Close mobile menu when clicking on a link
        const navLinks = document.querySelectorAll('.nav-menu a');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navToggle.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
        
        // Close mobile menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!navToggle.contains(e.target) && !navMenu.contains(e.target)) {
                navToggle.classList.remove('active');
                navMenu.classList.remove('active');
            }
        });
    }
    
    // Hero Role Typewriter
    const typedRoleElement = document.getElementById('typedRole');
    if (typedRoleElement) {
        const roles = [
            "SALES ENABLEMENT MANAGER."
        ];
        new TypeWriter(typedRoleElement, roles, 2500);
    }
});

// ===================================
// Dark Mode (removed toggle)
// ===================================
// Preserve user preference without UI; safely handle if toggle is absent
(function () {
    const body = document.body;
    const saved = localStorage.getItem('darkMode');
    if (saved === 'enabled') {
        body.classList.add('dark-mode');
    }
})();

// ===================================
// Mobile Navigation Toggle
// ===================================
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');

navToggle.addEventListener('click', () => {
    navMenu.classList.toggle('active');
});

// Close menu when clicking on a link
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('active');
    });
});

// ===================================
// Smooth Scrolling & Active Nav Links
// ===================================
const sections = document.querySelectorAll('.section, .hero-section, #skills');
const navLinks = document.querySelectorAll('.nav-link');

// Smooth scroll for all anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Update active nav link on scroll
window.addEventListener('scroll', () => {
    let current = '';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (scrollY >= (sectionTop - 100)) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });

    // Navbar background on scroll
    const navbar = document.getElementById('navbar');
    if (window.scrollY > 100) {
        navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.15)';
    } else {
        navbar.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
    }
});

// ===================================
// Scroll Animations (Intersection Observer)
// ===================================
const observerOptions = {
    threshold: 0.01,
    rootMargin: '0px 0px -10px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            
            // Animate skill bars
            if (entry.target.classList.contains('skill-bar')) {
                const progressBar = entry.target.querySelector('.skill-progress-bar');
                const progress = progressBar.getAttribute('data-progress');
                progressBar.style.setProperty('--progress-width', `${progress}%`);
                progressBar.classList.add('animate');
            }
            
            // Animate circular progress
            if (entry.target.classList.contains('circular-skill')) {
                const progressCircle = entry.target.querySelector('.progress-ring-circle');
                const progress = entry.target.querySelector('.circular-progress').getAttribute('data-progress');
                progressCircle.style.setProperty('--progress', progress);
                progressCircle.classList.add('animate');
            }
        }
    });
}, observerOptions);

// Observe elements for animation
const animateOnScroll = document.querySelectorAll('.milestone, .timeline-item, .skill-bar, .circular-skill, .project-card, .accordion-item');
animateOnScroll.forEach(el => observer.observe(el));

// Fallback: ensure first items are visible on load (in case IO doesn't fire)
window.addEventListener('load', () => {
    document.querySelectorAll('.timeline-item').forEach(item => item.classList.add('visible'));
    document.querySelectorAll('.skill-bar, .circular-skill, .accordion-item, .project-card, .milestone')
        .forEach(item => item.classList.add('visible'));
});

// ===================================
// Education Accordion
// ===================================
const accordionHeaders = document.querySelectorAll('.accordion-header');

accordionHeaders.forEach(header => {
    header.addEventListener('click', () => {
        const isExpanded = header.getAttribute('aria-expanded') === 'true';
        
        // Close all accordions
        accordionHeaders.forEach(h => {
            h.setAttribute('aria-expanded', 'false');
        });
        
        // If the clicked accordion was closed, open it
        if (!isExpanded) {
            header.setAttribute('aria-expanded', 'true');
        }
    });
});

// ===================================
// Contact Form Validation
// ===================================
const contactForm = document.getElementById('contactForm');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const messageInput = document.getElementById('message');
const formSuccess = document.getElementById('formSuccess');

// Validation functions
function validateName(name) {
    return name.trim().length >= 2;
}

function validateEmail(email) {
    const re = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    return re.test(String(email).toLowerCase());
}

function validateMessage(message) {
    return message.trim().length >= 10;
}

function showError(input, message) {
    const formGroup = input.parentElement;
    const errorElement = formGroup.querySelector('.error-message');
    errorElement.textContent = message;
    input.style.borderColor = '#dc3545';
}

function clearError(input) {
    const formGroup = input.parentElement;
    const errorElement = formGroup.querySelector('.error-message');
    errorElement.textContent = '';
    input.style.borderColor = '';
}

// Real-time validation
nameInput.addEventListener('blur', () => {
    if (!validateName(nameInput.value)) {
        showError(nameInput, 'Name must be at least 2 characters long');
    } else {
        clearError(nameInput);
    }
});

emailInput.addEventListener('blur', () => {
    if (!validateEmail(emailInput.value)) {
        showError(emailInput, 'Please enter a valid email address');
    } else {
        clearError(emailInput);
    }
});

messageInput.addEventListener('blur', () => {
    if (!validateMessage(messageInput.value)) {
        showError(messageInput, 'Message must be at least 10 characters long');
    } else {
        clearError(messageInput);
    }
});

// Form submission
contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    let isValid = true;
    
    // Validate all fields
    if (!validateName(nameInput.value)) {
        showError(nameInput, 'Name must be at least 2 characters long');
        isValid = false;
    } else {
        clearError(nameInput);
    }
    
    if (!validateEmail(emailInput.value)) {
        showError(emailInput, 'Please enter a valid email address');
        isValid = false;
    } else {
        clearError(emailInput);
    }
    
    if (!validateMessage(messageInput.value)) {
        showError(messageInput, 'Message must be at least 10 characters long');
        isValid = false;
    } else {
        clearError(messageInput);
    }
    
    if (isValid) {
        // Show success message
        formSuccess.textContent = 'Thank you for your message! I will get back to you soon.';
        formSuccess.classList.add('show');
        
        // Reset form
        contactForm.reset();
        
        // Hide success message after 5 seconds
        setTimeout(() => {
            formSuccess.classList.remove('show');
        }, 5000);
    }
});

// ===================================
// Parallax Effect for Hero Background
// ===================================
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const heroBackground = document.querySelector('.hero-background');
    
    if (heroBackground && scrolled < window.innerHeight) {
        heroBackground.style.transform = `translateY(${scrolled * 0.5}px)`;
    }
});

// ===================================
// Lazy Loading Images
// ===================================
if ('loading' in HTMLImageElement.prototype) {
    const images = document.querySelectorAll('img[loading="lazy"]');
    images.forEach(img => {
        img.src = img.src;
    });
} else {
    // Fallback for browsers that don't support lazy loading
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/lazysizes/5.3.2/lazysizes.min.js';
    document.body.appendChild(script);
}

// ===================================
// Enhanced Timeline Hover Effects
// ===================================
const timelineContents = document.querySelectorAll('.timeline-content');

timelineContents.forEach(content => {
    const details = content.querySelector('.timeline-details');
    if (!details) return;

    // Expand on hover (desktop)
    content.addEventListener('mouseenter', () => {
        details.style.maxHeight = details.scrollHeight + 'px';
    });

    // Collapse when mouse leaves (desktop)
    content.addEventListener('mouseleave', () => {
        details.style.maxHeight = '0px';
    });

    // Toggle on click/tap (mobile + accessibility)
    content.addEventListener('click', (e) => {
        // Avoid following links inside
        if (e.target.tagName.toLowerCase() === 'a') return;
        const isOpen = details.style.maxHeight && details.style.maxHeight !== '0px';
        details.style.maxHeight = isOpen ? '0px' : (details.scrollHeight + 'px');
    });
});

// ===================================
// Performance Optimization
// ===================================

// Debounce function for scroll events
function debounce(func, wait = 10, immediate = true) {
    let timeout;
    return function() {
        const context = this, args = arguments;
        const later = function() {
            timeout = null;
            if (!immediate) func.apply(context, args);
        };
        const callNow = immediate && !timeout;
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
        if (callNow) func.apply(context, args);
    };
}

// Optimize scroll event listeners
const optimizedScroll = debounce(() => {
    // Scroll-dependent code here
});

// ===================================
// Page Load Animation
// ===================================
window.addEventListener('load', () => {
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s ease';
    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);
});

// ===================================
// Keyboard Navigation Enhancement
// ===================================
document.addEventListener('keydown', (e) => {
    // Close mobile menu on Escape
    if (e.key === 'Escape' && navMenu.classList.contains('active')) {
        navMenu.classList.remove('active');
    }
});

// Add keyboard accessibility to accordion
accordionHeaders.forEach(header => {
    header.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            header.click();
        }
    });
});

// ===================================
// Smooth Reveal on Page Load
// ===================================
const revealElements = document.querySelectorAll('.hero-content, .about-content');
revealElements.forEach((element, index) => {
    setTimeout(() => {
        element.style.opacity = '1';
        element.style.transform = 'translateY(0)';
    }, 200 * index);
});

// ===================================
// Project Cards Stagger Animation
// ===================================
const projectObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
            setTimeout(() => {
                entry.target.classList.add('visible');
            }, index * 150);
            projectObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.1 });

document.querySelectorAll('.project-card').forEach(card => {
    projectObserver.observe(card);
});

// ===================================
// Console Easter Egg
// ===================================
console.log('%c👋 Hello there!', 'font-size: 20px; color: #1a3a52; font-weight: bold;');
console.log('%cLooking for talented developers? Let\'s connect!', 'font-size: 14px; color: #c9a961;');
console.log('%cEmail: ravik.santhiya@gmail.com', 'font-size: 12px; color: #5a6c7d;');

// ===================================
// Prevent Right Click on Images (Optional)
// ===================================
// Uncomment if you want to protect images
/*
document.querySelectorAll('img').forEach(img => {
    img.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        return false;
    });
});
*/

// ===================================
// Analytics Tracking (Ready for Integration)
// ===================================
function trackEvent(category, action, label) {
    // Ready for Google Analytics or other tracking services
    if (typeof gtag !== 'undefined') {
        gtag('event', action, {
            'event_category': category,
            'event_label': label
        });
    }
    console.log(`Event tracked: ${category} - ${action} - ${label}`);
}

// Track navigation clicks
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        trackEvent('Navigation', 'Click', link.textContent);
    });
});

// Track form submission
contactForm.addEventListener('submit', () => {
    trackEvent('Contact', 'Form Submit', 'Contact Form');
});

// Track social link clicks
document.querySelectorAll('.social-links a').forEach(link => {
    link.addEventListener('click', () => {
        trackEvent('Social', 'Click', link.querySelector('span').textContent);
    });
});

// ===================================
// Preload Critical Resources
// ===================================
function preloadImages() {
    const images = [
        'Image/Santhiys_pic.png',
        'Image/Featured-projects/m25-rent-finder.jpg'
    ];
    
    images.forEach(src => {
        const img = new Image();
        img.src = src;
    });
}

preloadImages();

// ===================================
// Service Worker Registration (Optional)
// ===================================
/*
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(reg => console.log('Service Worker registered'))
            .catch(err => console.log('Service Worker registration failed'));
    });
}
*/

// ===================================
// Copy Contact Information
// ===================================
const copyContactBtn = document.getElementById('copyContactBtn');
const copySuccess = document.getElementById('copySuccess');

if (copyContactBtn) {
    copyContactBtn.addEventListener('click', async () => {
        const contactInfo = `
Santhiya Ravi - Sales Enablement Manager

Email: ravik.santhiya@gmail.com
Phone: +44 7823 569449
LinkedIn: https://www.linkedin.com/in/santhiya-ravi/
Location: London, United Kingdom
        `.trim();

        try {
            await navigator.clipboard.writeText(contactInfo);
            copySuccess.textContent = '✓ Contact information copied to clipboard!';
            copySuccess.classList.add('show');
            
            // Change button text temporarily
            const originalHTML = copyContactBtn.innerHTML;
            copyContactBtn.innerHTML = '<i class="fas fa-check"></i> Copied!';
            
            // Reset after 3 seconds
            setTimeout(() => {
                copySuccess.classList.remove('show');
                copyContactBtn.innerHTML = originalHTML;
            }, 3000);
        } catch (err) {
            copySuccess.textContent = '✗ Failed to copy. Please try again.';
            copySuccess.classList.add('show');
            setTimeout(() => {
                copySuccess.classList.remove('show');
            }, 3000);
        }
    });
}

// ===================================
// Initialize All Features
// ===================================
document.addEventListener('DOMContentLoaded', () => {
    console.log('Portfolio website loaded successfully!');
    
    // Set initial active nav link
    if (window.scrollY === 0) {
        document.querySelector('a[href="#home"]')?.classList.add('active');
    }
});

