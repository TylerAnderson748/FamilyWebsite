// Family Hub - Main JavaScript File

// ==================== Data Storage ====================
// Using localStorage to persist data
const Storage = {
    get: (key) => {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    },
    set: (key, value) => {
        localStorage.setItem(key, JSON.stringify(value));
    }
};

// Initialize data
let announcements = Storage.get('announcements') || [
    { text: 'Welcome to our new family website! Add events, photos, and more!', author: 'Family Admin' }
];

let events = Storage.get('events') || [];

let photos = Storage.get('photos') || [];

let todos = Storage.get('todos') || [];

let recipes = Storage.get('recipes') || [
    {
        name: "Grandma's Spaghetti",
        category: 'dinner',
        ingredients: ['1 lb spaghetti', '1 lb ground beef', '1 jar marinara sauce', 'Parmesan cheese', 'Italian seasoning'],
        instructions: '1. Cook spaghetti according to package directions.\n2. Brown ground beef in a large skillet.\n3. Add marinara sauce and Italian seasoning.\n4. Simmer for 15 minutes.\n5. Serve over spaghetti with Parmesan cheese.',
        author: 'Grandma',
        emoji: '🍝'
    }
];

let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();

// ==================== Navigation ====================
document.addEventListener('DOMContentLoaded', () => {
    // Mobile menu toggle
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');

    mobileMenuBtn.addEventListener('click', () => {
        navLinks.classList.toggle('active');
    });

    // Active nav link on scroll
    const sections = document.querySelectorAll('.section');
    const navItems = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            if (scrollY >= sectionTop - 150) {
                current = section.getAttribute('id');
            }
        });

        navItems.forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('href') === `#${current}`) {
                item.classList.add('active');
            }
        });
    });

    // Close mobile menu on link click
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            navLinks.classList.remove('active');
        });
    });

    // Initialize all sections
    renderAnnouncements();
    renderCalendar();
    renderEvents();
    renderGallery();
    renderTodos();
    renderRecipes();
    updateStats();

    // Set footer year
    document.querySelector('.footer-year').textContent = `© ${new Date().getFullYear()}`;

    // Photo upload handler
    document.getElementById('photo-upload').addEventListener('change', handlePhotoUpload);

    // Enter key handlers
    document.getElementById('new-announcement').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addAnnouncement();
    });

    document.getElementById('new-todo').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTodo();
    });
});

// ==================== Stats ====================
function updateStats() {
    const today = new Date();
    const upcomingEvents = events.filter(e => new Date(e.date) >= today).length;
    const completedTasks = todos.filter(t => t.completed).length;

    document.getElementById('upcoming-events').textContent = upcomingEvents;
    document.getElementById('completed-tasks').textContent = completedTasks;
    document.getElementById('photo-count').textContent = photos.length;
    document.getElementById('recipe-count').textContent = recipes.length;
}

// ==================== Announcements ====================
function renderAnnouncements() {
    const container = document.getElementById('announcements');
    container.innerHTML = announcements.map((a, i) => `
        <div class="announcement">
            <p>${escapeHtml(a.text)}</p>
            <small>- ${escapeHtml(a.author)}</small>
            <button onclick="deleteAnnouncement(${i})" style="float: right; background: none; border: none; color: #E17055; cursor: pointer;">×</button>
        </div>
    `).join('');
}

function addAnnouncement() {
    const input = document.getElementById('new-announcement');
    const text = input.value.trim();

    if (text) {
        announcements.unshift({ text, author: 'Family Member' });
        Storage.set('announcements', announcements);
        renderAnnouncements();
        input.value = '';
    }
}

function deleteAnnouncement(index) {
    announcements.splice(index, 1);
    Storage.set('announcements', announcements);
    renderAnnouncements();
}

// ==================== Calendar ====================
function renderCalendar() {
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'];

    document.getElementById('current-month').textContent = `${monthNames[currentMonth]} ${currentYear}`;

    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();

    const calendarDays = document.getElementById('calendar-days');
    calendarDays.innerHTML = '';

    // Previous month days
    for (let i = firstDay - 1; i >= 0; i--) {
        const day = daysInPrevMonth - i;
        const dayElement = createDayElement(day, true);
        calendarDays.appendChild(dayElement);
    }

    // Current month days
    const today = new Date();
    for (let i = 1; i <= daysInMonth; i++) {
        const isToday = i === today.getDate() &&
            currentMonth === today.getMonth() &&
            currentYear === today.getFullYear();
        const dayElement = createDayElement(i, false, isToday);

        // Check for events on this day
        const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
        const dayEvents = events.filter(e => e.date === dateStr);
        if (dayEvents.length > 0) {
            const dot = document.createElement('span');
            dot.className = 'event-dot';
            dot.style.background = dayEvents[0].color;
            dayElement.appendChild(dot);
        }

        calendarDays.appendChild(dayElement);
    }

    // Next month days
    const totalCells = firstDay + daysInMonth;
    const remainingCells = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
    for (let i = 1; i <= remainingCells; i++) {
        const dayElement = createDayElement(i, true);
        calendarDays.appendChild(dayElement);
    }
}

function createDayElement(day, isOtherMonth, isToday = false) {
    const div = document.createElement('div');
    div.className = 'calendar-day';
    if (isOtherMonth) div.classList.add('other-month');
    if (isToday) div.classList.add('today');
    div.textContent = day;
    return div;
}

function changeMonth(delta) {
    currentMonth += delta;
    if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    } else if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    }
    renderCalendar();
}

function addEvent() {
    const date = document.getElementById('event-date').value;
    const title = document.getElementById('event-title').value.trim();
    const color = document.getElementById('event-color').value;

    if (date && title) {
        events.push({ date, title, color });
        events.sort((a, b) => new Date(a.date) - new Date(b.date));
        Storage.set('events', events);
        renderCalendar();
        renderEvents();
        updateStats();

        document.getElementById('event-date').value = '';
        document.getElementById('event-title').value = '';
    }
}

function renderEvents() {
    const container = document.getElementById('event-list');
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcomingEvents = events.filter(e => new Date(e.date) >= today).slice(0, 5);

    if (upcomingEvents.length === 0) {
        container.innerHTML = '<p style="color: #636E72; text-align: center;">No upcoming events</p>';
        return;
    }

    container.innerHTML = upcomingEvents.map((e, i) => {
        const eventDate = new Date(e.date + 'T00:00:00');
        const options = { weekday: 'short', month: 'short', day: 'numeric' };
        const formattedDate = eventDate.toLocaleDateString('en-US', options);

        return `
            <div class="event-item">
                <span class="event-color" style="background: ${e.color}"></span>
                <span class="event-date">${formattedDate}</span>
                <span>${escapeHtml(e.title)}</span>
                <button class="delete-btn" onclick="deleteEvent(${events.indexOf(e)})">×</button>
            </div>
        `;
    }).join('');
}

function deleteEvent(index) {
    events.splice(index, 1);
    Storage.set('events', events);
    renderCalendar();
    renderEvents();
    updateStats();
}

// ==================== Gallery ====================
function renderGallery() {
    const container = document.getElementById('gallery-grid');

    if (photos.length === 0) {
        container.innerHTML = `
            <div class="gallery-item placeholder">
                <div class="placeholder-content">
                    <span>📷</span>
                    <p>Add your first photo!</p>
                </div>
            </div>
        `;
        return;
    }

    container.innerHTML = photos.map((photo, i) => `
        <div class="gallery-item" onclick="openModal('${photo.src}', '${escapeHtml(photo.caption || '')}')">
            <img src="${photo.src}" alt="${escapeHtml(photo.caption || 'Family photo')}">
            <button class="delete-photo" onclick="event.stopPropagation(); deletePhoto(${i})">×</button>
        </div>
    `).join('');
}

function handlePhotoUpload(e) {
    const files = e.target.files;

    for (const file of files) {
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (event) => {
                photos.push({
                    src: event.target.result,
                    caption: file.name.replace(/\.[^/.]+$/, ''),
                    date: new Date().toISOString()
                });
                Storage.set('photos', photos);
                renderGallery();
                updateStats();
            };
            reader.readAsDataURL(file);
        }
    }

    e.target.value = '';
}

function deletePhoto(index) {
    if (confirm('Delete this photo?')) {
        photos.splice(index, 1);
        Storage.set('photos', photos);
        renderGallery();
        updateStats();
    }
}

function openModal(src, caption) {
    const modal = document.getElementById('photo-modal');
    const modalImg = document.getElementById('modal-image');
    const modalCaption = document.getElementById('modal-caption');

    modal.classList.add('active');
    modalImg.src = src;
    modalCaption.textContent = caption;
}

function closeModal() {
    document.getElementById('photo-modal').classList.remove('active');
}

// Close modal on escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeModal();
        closeRecipeModal();
    }
});

// ==================== To-Do List ====================
let currentFilter = 'all';

function renderTodos() {
    const container = document.getElementById('todo-list');
    let filteredTodos = todos;

    if (currentFilter === 'active') {
        filteredTodos = todos.filter(t => !t.completed);
    } else if (currentFilter === 'completed') {
        filteredTodos = todos.filter(t => t.completed);
    }

    if (filteredTodos.length === 0) {
        container.innerHTML = '<li style="text-align: center; color: #636E72; padding: 2rem;">No tasks to show</li>';
    } else {
        container.innerHTML = filteredTodos.map((todo, i) => `
            <li class="todo-item ${todo.completed ? 'completed' : ''}" data-index="${todos.indexOf(todo)}">
                <input type="checkbox" ${todo.completed ? 'checked' : ''} onchange="toggleTodo(${todos.indexOf(todo)})">
                <span class="todo-text">${escapeHtml(todo.text)}</span>
                <span class="todo-assignee">${escapeHtml(todo.assignee)}</span>
                <span class="todo-priority ${todo.priority}">${todo.priority}</span>
                <button class="delete-todo" onclick="deleteTodo(${todos.indexOf(todo)})">🗑️</button>
            </li>
        `).join('');
    }

    const remaining = todos.filter(t => !t.completed).length;
    document.getElementById('todo-count').textContent = `${remaining} task${remaining !== 1 ? 's' : ''} remaining`;
    updateStats();
}

function addTodo() {
    const input = document.getElementById('new-todo');
    const assignee = document.getElementById('todo-assignee').value;
    const priority = document.getElementById('todo-priority').value;
    const text = input.value.trim();

    if (text) {
        todos.push({
            text,
            assignee,
            priority,
            completed: false,
            createdAt: new Date().toISOString()
        });
        Storage.set('todos', todos);
        renderTodos();
        input.value = '';
    }
}

function toggleTodo(index) {
    todos[index].completed = !todos[index].completed;
    Storage.set('todos', todos);
    renderTodos();
}

function deleteTodo(index) {
    todos.splice(index, 1);
    Storage.set('todos', todos);
    renderTodos();
}

function filterTodos(filter) {
    currentFilter = filter;
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    renderTodos();
}

function clearCompleted() {
    todos = todos.filter(t => !t.completed);
    Storage.set('todos', todos);
    renderTodos();
}

// ==================== Recipes ====================
let currentRecipeFilter = 'all';

function renderRecipes() {
    const container = document.getElementById('recipes-grid');
    let filteredRecipes = recipes;

    if (currentRecipeFilter !== 'all') {
        filteredRecipes = recipes.filter(r => r.category === currentRecipeFilter);
    }

    const categoryEmojis = {
        breakfast: '🍳',
        lunch: '🥗',
        dinner: '🍽️',
        dessert: '🍰',
        snack: '🍿'
    };

    if (filteredRecipes.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #636E72; grid-column: 1/-1; padding: 2rem;">No recipes found. Add your first recipe!</p>';
        return;
    }

    container.innerHTML = filteredRecipes.map((recipe, i) => `
        <div class="recipe-card" data-category="${recipe.category}">
            <div class="recipe-emoji">${recipe.emoji || categoryEmojis[recipe.category] || '🍴'}</div>
            <h4>${escapeHtml(recipe.name)}</h4>
            <span class="recipe-category-tag">${recipe.category.charAt(0).toUpperCase() + recipe.category.slice(1)}</span>
            <p class="recipe-author">By: ${escapeHtml(recipe.author)}</p>
            <button onclick="viewRecipe(${recipes.indexOf(recipe)})">View Recipe</button>
            <button onclick="deleteRecipe(${recipes.indexOf(recipe)})" style="background: #E17055; margin-top: 0.5rem;">Delete</button>
        </div>
    `).join('');

    updateStats();
}

function showRecipeForm() {
    document.getElementById('recipe-form').style.display = 'block';
}

function hideRecipeForm() {
    document.getElementById('recipe-form').style.display = 'none';
    document.getElementById('recipe-name').value = '';
    document.getElementById('recipe-ingredients').value = '';
    document.getElementById('recipe-instructions').value = '';
    document.getElementById('recipe-author').value = '';
}

function saveRecipe() {
    const name = document.getElementById('recipe-name').value.trim();
    const category = document.getElementById('recipe-category').value;
    const ingredientsText = document.getElementById('recipe-ingredients').value.trim();
    const instructions = document.getElementById('recipe-instructions').value.trim();
    const author = document.getElementById('recipe-author').value.trim() || 'Anonymous';

    if (name && ingredientsText && instructions) {
        const ingredients = ingredientsText.split('\n').filter(i => i.trim());

        const categoryEmojis = {
            breakfast: '🍳',
            lunch: '🥗',
            dinner: '🍽️',
            dessert: '🍰',
            snack: '🍿'
        };

        recipes.push({
            name,
            category,
            ingredients,
            instructions,
            author,
            emoji: categoryEmojis[category]
        });

        Storage.set('recipes', recipes);
        renderRecipes();
        hideRecipeForm();
    } else {
        alert('Please fill in the recipe name, ingredients, and instructions.');
    }
}

function viewRecipe(index) {
    const recipe = recipes[index];
    const modal = document.getElementById('recipe-modal');

    document.getElementById('recipe-modal-title').textContent = recipe.name;
    document.getElementById('recipe-modal-ingredients').innerHTML =
        recipe.ingredients.map(i => `<li>${escapeHtml(i)}</li>`).join('');
    document.getElementById('recipe-modal-instructions').textContent = recipe.instructions;

    modal.classList.add('active');
}

function closeRecipeModal() {
    document.getElementById('recipe-modal').classList.remove('active');
}

function deleteRecipe(index) {
    if (confirm('Delete this recipe?')) {
        recipes.splice(index, 1);
        Storage.set('recipes', recipes);
        renderRecipes();
    }
}

function filterRecipes(category) {
    currentRecipeFilter = category;
    document.querySelectorAll('.category-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    renderRecipes();
}

// ==================== Utility Functions ====================
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Click outside modal to close
document.addEventListener('click', (e) => {
    const photoModal = document.getElementById('photo-modal');
    const recipeModal = document.getElementById('recipe-modal');

    if (e.target === photoModal) {
        closeModal();
    }
    if (e.target === recipeModal) {
        closeRecipeModal();
    }
});
