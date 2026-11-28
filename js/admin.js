/**
 * Admin Panel Application Script
 * Author: Ravuri Naga Pavan Kumar
 * Description: Robust task management and authentication controller with localStorage persistence.
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       1. Configuration & Storage Keys
       ========================================================================== */
    const STORAGE_KEYS = {
        PASSWORD: 'adminPassword',
        TASKS: 'adminTasksData',
        SESSION: 'adminIsLoggedIn'
    };

    const DEFAULT_PASSWORD = 'password123';

    // Initialize password in localStorage if not set
    if (!localStorage.getItem(STORAGE_KEYS.PASSWORD)) {
        localStorage.setItem(STORAGE_KEYS.PASSWORD, DEFAULT_PASSWORD);
    }

    /* ==========================================================================
       2. DOM Elements
       ========================================================================== */
    const DOM = {
        loginPage: document.getElementById('loginPage'),
        dashboardPage: document.getElementById('dashboardPage'),
        loginForm: document.getElementById('loginForm'),
        usernameInput: document.getElementById('username'),
        passwordInput: document.getElementById('password'),
        loginBtn: document.getElementById('loginBtn'),
        loginMessage: document.getElementById('loginMessage'),
        logoutBtn: document.getElementById('logoutBtn'),

        // Tabs & Content
        navButtons: document.querySelectorAll('.tab-btn'),
        sections: document.querySelectorAll('.content-section'),

        // Tasks
        addTaskForm: document.getElementById('addTaskForm'),
        taskNameInput: document.getElementById('taskName'),
        completionDateInput: document.getElementById('completionDate'),
        completionTimeInput: document.getElementById('completionTime'),
        addMessage: document.getElementById('addMessage'),
        todoList: document.getElementById('todoList'),
        completedList: document.getElementById('completedList'),
        todoCountBadge: document.getElementById('todoCountBadge'),
        completedCountBadge: document.getElementById('completedCountBadge'),

        // Change Password
        changePasswordBtn: document.getElementById('changePasswordBtn'),
        changePasswordSection: document.getElementById('changePasswordSection'),
        changePasswordForm: document.getElementById('changePasswordForm'),
        newPasswordInput: document.getElementById('newPassword'),
        confirmPasswordInput: document.getElementById('confirmPassword'),
        passwordMessage: document.getElementById('passwordMessage')
    };

    /* ==========================================================================
       3. Utility Helpers
       ========================================================================== */
    function escapeHtml(str) {
        if (!str) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function showOverlay(section, duration = 400) {
        if (!section) return Promise.resolve();
        const overlay = section.querySelector('.loading-overlay');
        if (!overlay) return Promise.resolve();

        overlay.style.display = 'flex';
        return new Promise(resolve => {
            setTimeout(() => {
                overlay.style.display = 'none';
                resolve();
            }, duration);
        });
    }

    /* ==========================================================================
       4. Task Manager Module
       ========================================================================== */
    const TaskManager = {
        tasks: [],

        init() {
            try {
                this.tasks = JSON.parse(localStorage.getItem(STORAGE_KEYS.TASKS)) || [];
            } catch (e) {
                console.error('Error loading tasks from localStorage:', e);
                this.tasks = [];
            }
            this.render();
        },

        save() {
            localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(this.tasks));
            this.render();
        },

        addTask(name, dueDate, dueTime) {
            const now = new Date();
            const newTask = {
                id: 'task_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
                name: name.trim(),
                dueDate: dueDate,
                dueTime: dueTime,
                createdDate: now.toLocaleDateString(),
                createdTime: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                completed: false,
                completedDate: null,
                completedTime: null
            };

            this.tasks.unshift(newTask);
            this.save();
        },

        markCompleted(taskId) {
            const task = this.tasks.find(t => t.id === taskId);
            if (task) {
                const now = new Date();
                task.completed = true;
                task.completedDate = now.toLocaleDateString();
                task.completedTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                this.save();
            }
        },

        restoreTask(taskId) {
            const task = this.tasks.find(t => t.id === taskId);
            if (task) {
                task.completed = false;
                task.completedDate = null;
                task.completedTime = null;
                this.save();
            }
        },

        deleteTask(taskId) {
            if (confirm('Are you sure you want to delete this task?')) {
                this.tasks = this.tasks.filter(t => t.id !== taskId);
                this.save();
            }
        },

        render() {
            const pendingTasks = this.tasks.filter(t => !t.completed);
            const completedTasks = this.tasks.filter(t => t.completed);

            // Update badge counts
            if (DOM.todoCountBadge) DOM.todoCountBadge.textContent = pendingTasks.length;
            if (DOM.completedCountBadge) DOM.completedCountBadge.textContent = completedTasks.length;

            // Render Pending Tasks
            if (DOM.todoList) {
                if (pendingTasks.length === 0) {
                    DOM.todoList.innerHTML = `
                        <li class="empty-state">
                            <i class="fas fa-check-circle"></i>
                            <h3>No pending tasks!</h3>
                            <p>You have completed all scheduled tasks or haven't added any yet.</p>
                        </li>
                    `;
                } else {
                    DOM.todoList.innerHTML = pendingTasks.map(task => `
                        <li class="task-item" id="${escapeHtml(task.id)}">
                            <div class="task-content">
                                <h4>
                                    ${escapeHtml(task.name)}
                                    <span class="task-badge-status task-badge-pending">Pending</span>
                                </h4>
                                <div class="task-meta">
                                    <span><i class="far fa-calendar-alt"></i> Due: ${escapeHtml(task.dueDate)} at ${escapeHtml(task.dueTime)}</span>
                                    <span><i class="far fa-clock"></i> Added: ${escapeHtml(task.createdDate)}</span>
                                </div>
                            </div>
                            <div class="task-actions">
                                <button type="button" class="btn btn-sm btn-success action-complete" data-id="${escapeHtml(task.id)}">
                                    <i class="fas fa-check"></i> Complete
                                </button>
                                <button type="button" class="btn btn-sm btn-danger action-delete" data-id="${escapeHtml(task.id)}">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        </li>
                    `).join('');
                }
            }

            // Render Completed Tasks
            if (DOM.completedList) {
                if (completedTasks.length === 0) {
                    DOM.completedList.innerHTML = `
                        <li class="empty-state">
                            <i class="fas fa-tasks"></i>
                            <h3>No completed tasks</h3>
                            <p>Completed tasks will be archived here for your records.</p>
                        </li>
                    `;
                } else {
                    DOM.completedList.innerHTML = completedTasks.map(task => `
                        <li class="task-item completed" id="${escapeHtml(task.id)}">
                            <div class="task-content">
                                <h4>
                                    ${escapeHtml(task.name)}
                                    <span class="task-badge-status task-badge-completed">Completed</span>
                                </h4>
                                <div class="task-meta">
                                    <span><i class="fas fa-check-double"></i> Finished: ${escapeHtml(task.completedDate)} at ${escapeHtml(task.completedTime)}</span>
                                    <span><i class="far fa-clock"></i> Created: ${escapeHtml(task.createdDate)}</span>
                                </div>
                            </div>
                            <div class="task-actions">
                                <button type="button" class="btn btn-sm btn-outline action-restore" data-id="${escapeHtml(task.id)}" title="Restore to Pending">
                                    <i class="fas fa-undo"></i>
                                </button>
                                <button type="button" class="btn btn-sm btn-danger action-delete" data-id="${escapeHtml(task.id)}">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        </li>
                    `).join('');
                }
            }
        }
    };

    /* ==========================================================================
       5. Event Handlers & Delegation
       ========================================================================== */

    // Delegated actions for Task lists (Complete, Restore, Delete)
    if (DOM.todoList) {
        DOM.todoList.addEventListener('click', (e) => {
            const completeBtn = e.target.closest('.action-complete');
            const deleteBtn = e.target.closest('.action-delete');

            if (completeBtn) {
                const taskId = completeBtn.getAttribute('data-id');
                showOverlay(document.getElementById('tasksToDo'), 300).then(() => {
                    TaskManager.markCompleted(taskId);
                });
            } else if (deleteBtn) {
                const taskId = deleteBtn.getAttribute('data-id');
                TaskManager.deleteTask(taskId);
            }
        });
    }

    if (DOM.completedList) {
        DOM.completedList.addEventListener('click', (e) => {
            const restoreBtn = e.target.closest('.action-restore');
            const deleteBtn = e.target.closest('.action-delete');

            if (restoreBtn) {
                const taskId = restoreBtn.getAttribute('data-id');
                showOverlay(document.getElementById('completedTasks'), 300).then(() => {
                    TaskManager.restoreTask(taskId);
                });
            } else if (deleteBtn) {
                const taskId = deleteBtn.getAttribute('data-id');
                TaskManager.deleteTask(taskId);
            }
        });
    }

    // Add Task Form Submission
    if (DOM.addTaskForm) {
        DOM.addTaskForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const taskName = DOM.taskNameInput.value.trim();
            const dueDate = DOM.completionDateInput.value;
            const dueTime = DOM.completionTimeInput.value;

            if (!taskName) {
                DOM.addMessage.textContent = 'Please enter a task name.';
                DOM.addMessage.className = 'message-box error';
                return;
            }

            const addTaskSection = document.getElementById('addTask');
            showOverlay(addTaskSection, 400).then(() => {
                TaskManager.addTask(taskName, dueDate, dueTime);
                DOM.addMessage.textContent = 'Task created successfully!';
                DOM.addMessage.className = 'message-box success';
                DOM.addTaskForm.reset();

                setTimeout(() => {
                    DOM.addMessage.style.display = 'none';
                }, 3000);
            });
        });
    }

    // Navigation Tabs Switching
    DOM.navButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetId = button.getAttribute('data-target');
            const targetSection = document.getElementById(targetId);

            if (!targetSection) return;

            // Hide password section if open
            if (DOM.changePasswordSection) {
                DOM.changePasswordSection.classList.remove('active');
            }

            showOverlay(targetSection, 300).then(() => {
                DOM.navButtons.forEach(btn => btn.classList.remove('active'));
                DOM.sections.forEach(sec => sec.classList.remove('active'));

                button.classList.add('active');
                targetSection.classList.add('active');
                TaskManager.render();
            });
        });
    });

    // Change Password Toggle Button
    if (DOM.changePasswordBtn && DOM.changePasswordSection) {
        DOM.changePasswordBtn.addEventListener('click', () => {
            DOM.sections.forEach(sec => sec.classList.remove('active'));
            DOM.navButtons.forEach(btn => btn.classList.remove('active'));
            DOM.changePasswordSection.classList.add('active');
        });
    }

    // Change Password Form Submission
    if (DOM.changePasswordForm) {
        DOM.changePasswordForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const newPassword = DOM.newPasswordInput.value;
            const confirmPassword = DOM.confirmPasswordInput.value;

            if (newPassword.length < 6) {
                DOM.passwordMessage.textContent = 'Password must be at least 6 characters.';
                DOM.passwordMessage.className = 'message-box error';
                return;
            }

            if (newPassword !== confirmPassword) {
                DOM.passwordMessage.textContent = 'Passwords do not match!';
                DOM.passwordMessage.className = 'message-box error';
                return;
            }

            localStorage.setItem(STORAGE_KEYS.PASSWORD, newPassword);
            DOM.passwordMessage.textContent = 'Password updated successfully!';
            DOM.passwordMessage.className = 'message-box success';
            DOM.changePasswordForm.reset();

            setTimeout(() => {
                DOM.passwordMessage.style.display = 'none';
            }, 3000);
        });
    }

    /* ==========================================================================
       6. Authentication Controller
       ========================================================================== */
    function checkSession() {
        const isLoggedIn = sessionStorage.getItem(STORAGE_KEYS.SESSION) === 'true';
        if (isLoggedIn) {
            DOM.loginPage.style.display = 'none';
            DOM.dashboardPage.style.display = 'block';
            TaskManager.init();
        } else {
            DOM.loginPage.style.display = 'block';
            DOM.dashboardPage.style.display = 'none';
        }
    }

    if (DOM.loginForm) {
        DOM.loginForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const username = DOM.usernameInput.value.trim();
            const password = DOM.passwordInput.value;
            const storedPassword = localStorage.getItem(STORAGE_KEYS.PASSWORD) || DEFAULT_PASSWORD;

            const submitBtn = DOM.loginBtn;
            const originalBtnHtml = submitBtn.innerHTML;
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Authenticating...';
            DOM.loginMessage.style.display = 'none';

            setTimeout(() => {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnHtml;

                if (username === 'admin' && password === storedPassword) {
                    DOM.loginMessage.textContent = 'Login successful! Redirecting...';
                    DOM.loginMessage.className = 'message-box success';
                    sessionStorage.setItem(STORAGE_KEYS.SESSION, 'true');

                    setTimeout(() => {
                        checkSession();
                        DOM.loginForm.reset();
                        DOM.loginMessage.style.display = 'none';
                        const firstTab = document.querySelector('.tab-btn[data-target="addTask"]');
                        if (firstTab) firstTab.click();
                    }, 500);
                } else {
                    DOM.loginMessage.textContent = 'Invalid credentials. Default: admin / password123';
                    DOM.loginMessage.className = 'message-box error';
                }
            }, 600);
        });
    }

    if (DOM.logoutBtn) {
        DOM.logoutBtn.addEventListener('click', () => {
            sessionStorage.removeItem(STORAGE_KEYS.SESSION);
            checkSession();
        });
    }

    // Set today's date as default in add task date picker
    if (DOM.completionDateInput) {
        const today = new Date().toISOString().split('T')[0];
        DOM.completionDateInput.value = today;
    }

    // Initialize session check
    checkSession();
});

