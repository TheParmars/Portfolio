/* ==========================================================================
   INTERACTIVE SCRIPT - MECHATRONICS PORTFOLIO
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    
    // 1. SYSTEM UPTIME COUNTER (FOOTER)
    const uptimeElement = document.getElementById('sys-uptime');
    const startTime = Date.now();

    function updateUptime() {
        const elapsedMs = Date.now() - startTime;
        const totalSecs = Math.floor(elapsedMs / 1000);
        
        const hrs = String(Math.floor(totalSecs / 3600)).padStart(2, '0');
        const mins = String(Math.floor((totalSecs % 3600) / 60)).padStart(2, '0');
        const secs = String(totalSecs % 60).padStart(2, '0');
        
        if (uptimeElement) {
            uptimeElement.textContent = `${hrs}:${mins}:${secs}`;
        }
    }
    // Update every second
    setInterval(updateUptime, 1000);
    updateUptime();

    // LOADING SCREEN HIDE
    const loadingScreen = document.getElementById('loading-screen');
    window.addEventListener('load', () => {
        if (loadingScreen) {
            setTimeout(() => {
                loadingScreen.classList.add('loading-hidden');
                setTimeout(() => {
                    loadingScreen.remove();
                }, 500);
            }, 1200);
        }
    });


    // 2. HERO SCHEMATIC COORD TRACKER
    const heroPanel = document.querySelector('.hero-blueprint-panel');
    const heroCoords = document.getElementById('hero-coords');

    if (heroPanel && heroCoords) {
        heroPanel.addEventListener('mousemove', (e) => {
            const rect = heroPanel.getBoundingClientRect();
            // Get mouse position relative to the panel
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            // Normalize coordinates between 0.00 and 100.00
            const normX = ((x / rect.width) * 100).toFixed(2);
            const normY = ((y / rect.height) * 100).toFixed(2);
            
            heroCoords.textContent = `X: ${normX} | Y: ${normY}`;
            heroPanel.classList.add('panel-active');
        });
        
        heroPanel.addEventListener('mouseleave', () => {
            heroCoords.textContent = 'X: 0.00 | Y: 0.00';
            heroPanel.classList.remove('panel-active');
        });
    }


    // 3. TELEMETRY COORDINATES SIMULATOR (SIDEBAR)
    const latElement = document.getElementById('val-lat');
    const lngElement = document.getElementById('val-lng');
    
    let baseLat = 45.4215; // Ottawa, Canada as default (or arbitrary coordinates)
    let baseLng = -75.6972;

    function updateTelemetry() {
        // Apply tiny fluctuations to simulate GPS noise/telemetry updates
        const noiseLat = (Math.random() - 0.5) * 0.0005;
        const noiseLng = (Math.random() - 0.5) * 0.0005;
        
        if (latElement && lngElement) {
            latElement.textContent = (baseLat + noiseLat).toFixed(4);
            lngElement.textContent = (baseLng + noiseLng).toFixed(4);
        }
    }
    // Update every 3 seconds
    setInterval(updateTelemetry, 3000);
    updateTelemetry();

    // 4. METRIC COUNTER ANIMATION
    const metricCards = document.querySelectorAll('.metric-card');
    const metricObserverOptions = {
        root: null,
        threshold: 0.35
    };
    const metricObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const valueElement = entry.target.querySelector('.metric-value');
            if (valueElement && !valueElement.dataset.animated) {
                const target = Number(valueElement.dataset.target || 0);
                let current = 0;
                const duration = 1200;
                const step = Math.max(1, Math.round(target / (duration / 16)));

                const animate = () => {
                    current += step;
                    if (current < target) {
                        valueElement.textContent = String(current);
                        requestAnimationFrame(animate);
                    } else {
                        valueElement.textContent = String(target);
                        valueElement.dataset.animated = 'true';
                    }
                };
                animate();
            }
            observer.unobserve(entry.target);
        });
    }, metricObserverOptions);
    metricCards.forEach(card => metricObserver.observe(card));


    // 5. ACTIVE NAV LINK HIGHLIGHTER ON SCROLL
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');

    const observerOptions = {
        root: null,
        rootMargin: '-50% 0px -50% 0px', // Trigger when section occupies the middle of viewport
        threshold: 0
    };

    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const activeId = entry.target.getAttribute('id');
                
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${activeId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }, observerOptions);

    sections.forEach(section => {
        sectionObserver.observe(section);
    });

    // 6. MOBILE NAVIGATION TOGGLE
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinksMobile = document.querySelectorAll('.nav-menu .nav-link');

    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            navToggle.classList.toggle('open');
        });

        navLinksMobile.forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
                navToggle.classList.remove('open');
            });
        });
    }

    // 7. SCROLL REVEAL ANIMATIONS
    // Add '.reveal' class to sections and elements we want to fade in/slide up
    const revealElements = document.querySelectorAll(
        '.about-text, .about-stats-panel, .timeline-content, .spec-card, .project-card, .contact-container, .metric-card, .hero-blueprint-panel'
    );
    
    // Add initial reveal styles dynamically
    revealElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1), transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)';
    });

    const revealObserverOptions = {
        root: null,
        rootMargin: '0px 0px -100px 0px', // Trigger slightly before element enters view
        threshold: 0.15
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                el.style.opacity = '1';
                el.style.transform = 'translateY(0)';
                // Once revealed, we don't need to observe it anymore
                observer.unobserve(el);
            }
        });
    }, revealObserverOptions);

    revealElements.forEach(el => {
        revealObserver.observe(el);
    });
});
