/**
 * Main JavaScript Application Script
 * Author: Ravuri Naga Pavan Kumar
 * Description: Modular, accessible client script for navigation, theme management, and form interactions.
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       1. Theme Manager (Dark / Light Mode)
       ========================================================================== */
    const ThemeManager = {
        STORAGE_KEY: 'pavan_portfolio_theme',
        themeToggleBtn: document.getElementById('themeToggle'),

        init() {
            if (!this.themeToggleBtn) return;

            // Determine initial theme: saved preference -> system preference -> light
            const savedTheme = localStorage.getItem(this.STORAGE_KEY);
            const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
            const initialTheme = savedTheme || (prefersDark ? 'dark' : 'light');

            this.applyTheme(initialTheme);

            // Bind toggle event
            this.themeToggleBtn.addEventListener('click', () => this.toggleTheme());

            // Watch for OS theme changes if user has not set a preference
            if (window.matchMedia) {
                window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
                    if (!localStorage.getItem(this.STORAGE_KEY)) {
                        this.applyTheme(e.matches ? 'dark' : 'light');
                    }
                });
            }
        },

        applyTheme(theme) {
            const isDark = theme === 'dark';
            document.body.classList.toggle('dark', isDark);

            const icon = this.themeToggleBtn.querySelector('i') || this.themeToggleBtn;
            if (isDark) {
                icon.classList.remove('fa-moon');
                icon.classList.add('fa-sun');
                this.themeToggleBtn.setAttribute('aria-label', 'Switch to light theme');
            } else {
                icon.classList.remove('fa-sun');
                icon.classList.add('fa-moon');
                this.themeToggleBtn.setAttribute('aria-label', 'Switch to dark theme');
            }
        },

        toggleTheme() {
            const isCurrentlyDark = document.body.classList.contains('dark');
            const newTheme = isCurrentlyDark ? 'light' : 'dark';
            localStorage.setItem(this.STORAGE_KEY, newTheme);
            this.applyTheme(newTheme);
        }
    };

    /* ==========================================================================
       2. Navigation & Mobile Menu Manager
       ========================================================================== */
    const NavManager = {
        menuToggleBtn: document.getElementById('menuToggle'),
        navLinks: document.getElementById('navLinks'),

        init() {
            if (!this.menuToggleBtn || !this.navLinks) return;

            this.menuToggleBtn.setAttribute('aria-expanded', 'false');

            // Toggle menu on button click
            this.menuToggleBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleMenu();
            });

            // Close menu on clicking nav link
            const links = this.navLinks.querySelectorAll('a');
            links.forEach(link => {
                link.addEventListener('click', () => {
                    this.closeMenu();
                });
            });

            // Close menu on clicking outside
            document.addEventListener('click', (e) => {
                if (this.navLinks.classList.contains('active') &&
                    !this.navLinks.contains(e.target) &&
                    !this.menuToggleBtn.contains(e.target)) {
                    this.closeMenu();
                }
            });

            // Close menu on Escape key
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && this.navLinks.classList.contains('active')) {
                    this.closeMenu();
                    this.menuToggleBtn.focus();
                }
            });
        },

        toggleMenu() {
            const isOpen = this.navLinks.classList.toggle('active');
            this.menuToggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
            const icon = this.menuToggleBtn.querySelector('i');
            if (icon) {
                icon.classList.toggle('fa-bars', !isOpen);
                icon.classList.toggle('fa-times', isOpen);
            }
        },

        closeMenu() {
            this.navLinks.classList.remove('active');
            this.menuToggleBtn.setAttribute('aria-expanded', 'false');
            const icon = this.menuToggleBtn.querySelector('i');
            if (icon) {
                icon.classList.add('fa-bars');
                icon.classList.remove('fa-times');
            }
        }
    };

    /* ==========================================================================
       3. ScrollSpy / Active Link Watcher
       ========================================================================== */
    const ScrollSpy = {
        init() {
            const sections = document.querySelectorAll('section[id]');
            const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');

            if (!sections.length || !navLinks.length) return;

            const observerOptions = {
                root: null,
                rootMargin: '-20% 0px -70% 0px',
                threshold: 0
            };

            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const activeId = entry.target.getAttribute('id');
                        navLinks.forEach(link => {
                            if (link.getAttribute('href') === `#${activeId}`) {
                                link.classList.add('active');
                            } else {
                                link.classList.remove('active');
                            }
                        });
                    }
                });
            }, observerOptions);

            sections.forEach(section => observer.observe(section));
        }
    };

    /* ==========================================================================
       4. Contact Form Handler (Client validation & UX feedback)
       ========================================================================== */
    const ContactForm = {
        form: document.querySelector('.contact-form'),

        init() {
            if (!this.form) return;

            this.form.addEventListener('submit', (e) => {
                const submitBtn = this.form.querySelector('button[type="submit"]');
                if (!submitBtn) return;

                // Let Formspree handle submission, but show pending state
                const originalHtml = submitBtn.innerHTML;
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';

                // Restore button after delay in case user navigates back
                setTimeout(() => {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalHtml;
                }, 4000);
            });
        }
    };

    /* ==========================================================================
       5. Footer Dynamic Year
       ========================================================================== */
    const DynamicYear = {
        init() {
            const yearElem = document.getElementById('currentYear');
            if (yearElem) {
                yearElem.textContent = new Date().getFullYear();
            }
        }
    };

    // Initialize all modules
    ThemeManager.init();
    NavManager.init();
    ScrollSpy.init();
    ContactForm.init();
    DynamicYear.init();
});

