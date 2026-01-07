const monthYearDisplay = document.getElementById('month-year-display');
const calendarGrid = document.getElementById('calendar-grid');
const prevBtn = document.getElementById('prev-month-btn');
const nextBtn = document.getElementById('next-month-btn');

const modal = document.getElementById('task-modal');
const closeModalBtn = document.getElementById('close-modal');
const modalTitle = document.getElementById('modal-date-title');
const modalTaskList = document.getElementById('modal-task-list');
const addTaskForm = document.getElementById('add-task-form');
const newTaskInput = document.getElementById('new-task-input');

const totalTasksEl = document.getElementById('total-tasks');
const completedTasksEl = document.getElementById('completed-tasks');
const progressFill = document.getElementById('progress-fill');

let currentDate = new Date();
let selectedDate = null;
let tasks = JSON.parse(localStorage.getItem('monthlyTasks')) || {};

function init() {
    renderCalendar();
    updateStats();

    prevBtn.addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() - 1);
        renderCalendar();
    });

    nextBtn.addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() + 1);
        renderCalendar();
    });

    closeModalBtn.addEventListener('click', () => {
        modal.classList.add('hidden');
    });

    // Close modal on outside click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.add('hidden');
        }
    });

    addTaskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = newTaskInput.value.trim();
        if (text && selectedDate) {
            addTask(selectedDate, text);
            newTaskInput.value = '';
            renderTasks(selectedDate);
            renderCalendar(); // Refresh dots
            updateStats();
        }
    });
}

function renderCalendar() {
    calendarGrid.innerHTML = '';

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    monthYearDisplay.textContent = new Date(year, month).toLocaleString('default', { month: 'long', year: 'numeric' });

    // Day Headers
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    days.forEach(day => {
        const el = document.createElement('div');
        el.className = 'day-header';
        el.textContent = day;
        calendarGrid.appendChild(el);
    });

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // Empty slots for days before start of month
    for (let i = 0; i < firstDay; i++) {
        calendarGrid.appendChild(document.createElement('div'));
    }

    // Days
    const todayStr = new Date().toDateString();

    for (let i = 1; i <= daysInMonth; i++) {
        const date = new Date(year, month, i);
        const dateStr = date.toDateString();

        const dayCard = document.createElement('div');
        dayCard.className = 'day-card';
        if (dateStr === todayStr) dayCard.classList.add('current-day');

        // Add dots for tasks
        const dotsContainer = document.createElement('div');
        dotsContainer.className = 'task-dots';

        const dayTasks = tasks[dateStr] || [];
        dayTasks.slice(0, 8).forEach(task => { // limit dots
            const dot = document.createElement('div');
            dot.className = `dot ${task.completed ? 'completed' : ''}`;
            dotsContainer.appendChild(dot);
        });

        dayCard.innerHTML = `<div class="day-number">${i}</div>`;
        dayCard.appendChild(dotsContainer);

        dayCard.addEventListener('click', () => openModal(date));

        calendarGrid.appendChild(dayCard);
    }
}

function openModal(date) {
    selectedDate = date.toDateString();
    modalTitle.textContent = selectedDate;
    renderTasks(selectedDate);
    modal.classList.remove('hidden');

    // Animate list items
    const listItems = modalTaskList.children;
    Array.from(listItems).forEach((item, index) => {
        item.style.opacity = '0';
        item.style.animation = `slideIn 0.3s ease forwards ${index * 0.05}s`;
    });
}

function renderTasks(dateStr) {
    modalTaskList.innerHTML = '';
    const dayTasks = tasks[dateStr] || [];

    if (dayTasks.length === 0) {
        modalTaskList.innerHTML = '<li style="text-align:center; color:rgba(255,255,255,0.5)">No tasks yet</li>';
        return;
    }

    dayTasks.forEach((task, index) => {
        const li = document.createElement('li');
        li.className = 'task-item';

        li.innerHTML = `
            <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
            <span class="task-text ${task.completed ? 'done' : ''}">${task.text}</span>
            <button class="delete-task-btn">&times;</button>
        `;

        const checkbox = li.querySelector('.task-checkbox');
        checkbox.addEventListener('change', () => toggleTask(dateStr, index));

        const deleteBtn = li.querySelector('.delete-task-btn');
        deleteBtn.addEventListener('click', () => deleteTask(dateStr, index));

        modalTaskList.appendChild(li);
    });
}

function addTask(dateStr, text) {
    if (!tasks[dateStr]) {
        tasks[dateStr] = [];
    }
    tasks[dateStr].push({ text, completed: false });
    saveTasks();
}

function toggleTask(dateStr, index) {
    tasks[dateStr][index].completed = !tasks[dateStr][index].completed;
    saveTasks();
    renderTasks(dateStr);
    renderCalendar(); // Update dots
    updateStats();
}

function deleteTask(dateStr, index) {
    tasks[dateStr].splice(index, 1);
    if (tasks[dateStr].length === 0) delete tasks[dateStr];
    saveTasks();
    renderTasks(dateStr);
    renderCalendar();
    updateStats();
}

function saveTasks() {
    localStorage.setItem('monthlyTasks', JSON.stringify(tasks));
}

function updateStats() {
    let total = 0;
    let completed = 0;

    Object.values(tasks).forEach(dayTasks => {
        total += dayTasks.length;
        completed += dayTasks.filter(t => t.completed).reduce((a, b) => a + 1, 0);
    });

    totalTasksEl.textContent = total;
    completedTasksEl.textContent = completed;

    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
    progressFill.style.width = `${percentage}%`;
}

// Global Animation Keyframes (injected for js controlled anims if needed)
const styleSheet = document.createElement("style");
styleSheet.innerText = `
@keyframes slideIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
}
`;
document.head.appendChild(styleSheet);

init();
