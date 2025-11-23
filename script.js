
// Todo List Application with Advanced Features
class TodoApp {
    constructor() {
        this.tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        this.currentSubtasks = [];
        this.selectedTaskId = null;
        this.isDarkMode = localStorage.getItem('darkMode') === 'true';
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.applyDarkMode();
        this.renderTasks();
        this.updateProgress();
        this.checkDueDates();
        
        // Check for due dates every minute
        setInterval(() => this.checkDueDates(), 60000);
    }

    setupEventListeners() {
        // Dark mode toggle
        document.getElementById('darkModeToggle').addEventListener('click', () => this.toggleDarkMode());

        // Task input
        document.getElementById('addTaskBtn').addEventListener('click', () => this.addTask());
        document.getElementById('newTask').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });

        // Subtask input
        document.getElementById('addSubtaskBtn').addEventListener('click', () => this.addSubtask());
        document.getElementById('subtaskInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addSubtask();
        });

        // Search and filter
        document.getElementById('searchInput').addEventListener('input', () => this.filterTasks());
        document.getElementById('priorityFilter').addEventListener('change', () => this.filterTasks());
        document.getElementById('categoryFilter').addEventListener('change', () => this.filterTasks());
        document.getElementById('sortBy').addEventListener('change', () => this.filterTasks());

        // Action buttons
        document.getElementById('editTaskBtn').addEventListener('click', () => this.editTask());
        document.getElementById('markDoneBtn').addEventListener('click', () => this.markAsDone());
        document.getElementById('removeTaskBtn').addEventListener('click', () => this.removeTask());
    }

    toggleDarkMode() {
        this.isDarkMode = !this.isDarkMode;
        localStorage.setItem('darkMode', this.isDarkMode);
        this.applyDarkMode();
    }

    applyDarkMode() {
        const icon = document.querySelector('#darkModeToggle i');
        if (this.isDarkMode) {
            document.documentElement.setAttribute('data-theme', 'dark');
            icon.className = 'fas fa-sun';
        } else {
            document.documentElement.setAttribute('data-theme', 'light');
            icon.className = 'fas fa-moon';
        }
    }

    addSubtask() {
        const subtaskInput = document.getElementById('subtaskInput');
        const subtaskText = subtaskInput.value.trim();
        
        if (subtaskText) {
            this.currentSubtasks.push({
                id: Date.now() + Math.random(),
                text: subtaskText,
                completed: false
            });
            subtaskInput.value = '';
            this.renderSubtasksList();
        }
    }

    removeSubtask(subtaskId) {
        this.currentSubtasks = this.currentSubtasks.filter(st => st.id !== subtaskId);
        this.renderSubtasksList();
    }

    renderSubtasksList() {
        const subtasksList = document.getElementById('subtasksList');
        subtasksList.innerHTML = '';
        
        this.currentSubtasks.forEach(subtask => {
            const subtaskItem = document.createElement('div');
            subtaskItem.className = 'subtask-item';
            subtaskItem.innerHTML = `
                <span>${subtask.text}</span>
                <button onclick="todoApp.removeSubtask(${subtask.id})">
                    <i class="fas fa-times"></i>
                </button>
            `;
            subtasksList.appendChild(subtaskItem);
        });
    }

    addTask() {
        const taskInput = document.getElementById('newTask');
        const dueDateInput = document.getElementById('dueDate');
        const priorityInput = document.getElementById('priority');
        const categoryInput = document.getElementById('category');

        const taskText = taskInput.value.trim();
        
        if (!taskText) {
            this.showNotification('Please enter a task name!', 'error');
            return;
        }

        const task = {
            id: Date.now() + Math.random(),
            text: taskText,
            dueDate: dueDateInput.value || null,
            priority: priorityInput.value,
            category: categoryInput.value,
            subtasks: [...this.currentSubtasks],
            completed: false,
            dateCreated: new Date().toISOString(),
            completedSubtasks: 0
        };

        this.tasks.push(task);
        this.saveTasks();
        this.renderTasks();
        this.updateProgress();
        this.clearInputs();
        this.showNotification('Task added successfully!', 'success');
    }

    clearInputs() {
        document.getElementById('newTask').value = '';
        document.getElementById('dueDate').value = '';
        document.getElementById('priority').value = 'low';
        document.getElementById('category').value = 'work';
        this.currentSubtasks = [];
        this.renderSubtasksList();
    }

    selectTask(taskId) {
        this.selectedTaskId = taskId;
        this.renderTasks();
        document.getElementById('warningMessage').style.display = 'none';
    }

    editTask() {
        if (!this.selectedTaskId) {
            this.showWarning();
            return;
        }

        const task = this.tasks.find(t => t.id === this.selectedTaskId);
        if (!task) return;

        // Populate input fields
        document.getElementById('newTask').value = task.text;
        document.getElementById('dueDate').value = task.dueDate || '';
        document.getElementById('priority').value = task.priority;
        document.getElementById('category').value = task.category;
        
        this.currentSubtasks = [...task.subtasks];
        this.renderSubtasksList();

        // Remove the task
        this.removeTask(false);
        this.showNotification('Task loaded for editing. Click "Add Task" to save changes.', 'warning');
    }

    markAsDone() {
        if (!this.selectedTaskId) {
            this.showWarning();
            return;
        }

        const task = this.tasks.find(t => t.id === this.selectedTaskId);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.renderTasks();
            this.updateProgress();
            this.selectedTaskId = null;
            
            const status = task.completed ? 'completed' : 'uncompleted';
            this.showNotification(`Task marked as ${status}!`, 'success');
        }
    }

    removeTask(showNotification = true) {
        if (!this.selectedTaskId) {
            this.showWarning();
            return;
        }

        this.tasks = this.tasks.filter(t => t.id !== this.selectedTaskId);
        this.saveTasks();
        this.renderTasks();
        this.updateProgress();
        this.selectedTaskId = null;
        
        if (showNotification) {
            this.showNotification('Task removed successfully!', 'success');
        }
    }

    toggleSubtask(taskId, subtaskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;

        const subtask = task.subtasks.find(st => st.id === subtaskId);
        if (subtask) {
            subtask.completed = !subtask.completed;
            task.completedSubtasks = task.subtasks.filter(st => st.completed).length;
            this.saveTasks();
            this.renderTasks();
        }
    }

    filterTasks() {
        const searchTerm = document.getElementById('searchInput').value.toLowerCase();
        const priorityFilter = document.getElementById('priorityFilter').value;
        const categoryFilter = document.getElementById('categoryFilter').value;
        const sortBy = document.getElementById('sortBy').value;

        let filteredTasks = this.tasks.filter(task => {
            const matchesSearch = task.text.toLowerCase().includes(searchTerm);
            const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
            const matchesCategory = categoryFilter === 'all' || task.category === categoryFilter;
            
            return matchesSearch && matchesPriority && matchesCategory;
        });

        // Sort tasks
        filteredTasks.sort((a, b) => {
            switch (sortBy) {
                case 'dueDate':
                    if (!a.dueDate && !b.dueDate) return 0;
                    if (!a.dueDate) return 1;
                    if (!b.dueDate) return -1;
                    return new Date(a.dueDate) - new Date(b.dueDate);
                case 'priority':
                    const priorityOrder = { high: 3, medium: 2, low: 1 };
                    return priorityOrder[b.priority] - priorityOrder[a.priority];
                case 'name':
                    return a.text.localeCompare(b.text);
                case 'dateCreated':
                default:
                    return new Date(b.dateCreated) - new Date(a.dateCreated);
            }
        });

        this.renderTasks(filteredTasks);
    }

    renderTasks(tasksToRender = null) {
        const taskList = document.getElementById('taskList');
        const noTasksMessage = document.getElementById('noTasksMessage');
        const tasks = tasksToRender || this.tasks;

        taskList.innerHTML = '';

        if (tasks.length === 0) {
            noTasksMessage.style.display = 'block';
            return;
        }

        noTasksMessage.style.display = 'none';

        tasks.forEach(task => {
            const taskElement = document.createElement('li');
            taskElement.className = `task ${task.completed ? 'done' : ''} ${task.id === this.selectedTaskId ? 'selected' : ''}`;
            
            const dueDateText = task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date';
            const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && !task.completed;
            
            taskElement.innerHTML = `
                <div class="task-header">
                    <div>
                        <div class="task-title">${task.text}</div>
                        <div class="task-meta">
                            <span><i class="fas fa-calendar"></i> ${dueDateText}</span>
                            <span class="priority-badge priority-${task.priority}">${task.priority}</span>
                            <span class="category-badge">${task.category}</span>
                            ${isOverdue ? '<span style="color: var(--priority-high);"><i class="fas fa-exclamation-triangle"></i> Overdue</span>' : ''}
                        </div>
                    </div>
                </div>
                ${task.subtasks.length > 0 ? `
                    <div class="subtasks-container">
                        <h4>Subtasks (${task.completedSubtasks}/${task.subtasks.length})</h4>
                        ${task.subtasks.map(subtask => `
                            <div class="subtask ${subtask.completed ? 'completed' : ''}">
                                <input type="checkbox" 
                                       ${subtask.completed ? 'checked' : ''} 
                                       onchange="todoApp.toggleSubtask(${task.id}, ${subtask.id})">
                                <span>${subtask.text}</span>
                            </div>
                        `).join('')}
                    </div>
                ` : ''}
            `;

            taskElement.addEventListener('click', () => this.selectTask(task.id));
            taskList.appendChild(taskElement);
        });
    }

    updateProgress() {
        const totalTasks = this.tasks.length;
        const completedTasks = this.tasks.filter(t => t.completed).length;
        const progressPercentage = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

        document.getElementById('totalTasks').textContent = totalTasks;
        document.getElementById('completedTasks').textContent = completedTasks;
        document.getElementById('progressFill').style.width = `${progressPercentage}%`;
    }

    checkDueDates() {
        const now = new Date();
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);

        this.tasks.forEach(task => {
            if (task.dueDate && !task.completed) {
                const dueDate = new Date(task.dueDate);
                const isOverdue = dueDate < now;
                const isDueTomorrow = dueDate.toDateString() === tomorrow.toDateString();

                if (isOverdue) {
                    this.showNotification(`Task "${task.text}" is overdue!`, 'error');
                } else if (isDueTomorrow) {
                    this.showNotification(`Task "${task.text}" is due tomorrow!`, 'warning');
                }
            }
        });
    }

    showNotification(message, type = 'success') {
        const notificationContainer = document.getElementById('notificationContainer');
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        
        const icon = type === 'success' ? 'fa-check-circle' : 
                    type === 'warning' ? 'fa-exclamation-triangle' : 'fa-times-circle';
        
        notification.innerHTML = `
            <i class="fas ${icon}"></i>
            <span>${message}</span>
        `;

        notificationContainer.appendChild(notification);

        // Remove notification after 5 seconds
        setTimeout(() => {
            notification.remove();
        }, 5000);
    }

    showWarning() {
        document.getElementById('warningMessage').style.display = 'block';
        setTimeout(() => {
            document.getElementById('warningMessage').style.display = 'none';
        }, 3000);
    }

    saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }
}

// Initialize the app
const todoApp = new TodoApp();
