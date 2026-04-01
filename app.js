document.addEventListener('DOMContentLoaded', () => {
    const todoForm = document.getElementById('todo-form');
    const todoInput = document.getElementById('todo-input');
    const todoList = document.getElementById('todo-list');
    const itemsLeft = document.getElementById('items-left');
    const clearCompletedBtn = document.getElementById('clear-completed');
    const filterBtns = document.querySelectorAll('.filter-btn');

    let todos = JSON.parse(localStorage.getItem('todos')) || [];
    let currentFilter = 'all'; // 'all', 'active', 'completed'

    const saveTodos = () => {
        localStorage.setItem('todos', JSON.stringify(todos));
    };

    const countItemsLeft = () => {
        const activeCount = todos.filter(t => !t.completed).length;
        itemsLeft.textContent = `${activeCount} item${activeCount !== 1 ? 's' : ''} left`;
    };

    const createTodoElement = (todo) => {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        li.dataset.id = todo.id;
        
        li.innerHTML = `
            <input type="checkbox" class="checkbox" ${todo.completed ? 'checked' : ''} aria-label="Mark task complete">
            <span class="todo-text">${escapeHTML(todo.text)}</span>
            <button class="delete-btn" aria-label="Delete task">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
            </button>
        `;

        const checkbox = li.querySelector('.checkbox');
        checkbox.addEventListener('change', () => toggleTodo(todo.id));

        const deleteBtn = li.querySelector('.delete-btn');
        deleteBtn.addEventListener('click', () => deleteTodo(todo.id, li));

        return li;
    };

    const renderTodos = () => {
        todoList.innerHTML = '';
        
        const filteredTodos = todos.filter(todo => {
            if (currentFilter === 'active') return !todo.completed;
            if (currentFilter === 'completed') return todo.completed;
            return true;
        });

        if (todos.length === 0) {
            todoList.innerHTML = '<li class="empty-state">No tasks yet. Add one above!</li>';
        } else if (filteredTodos.length === 0) {
            todoList.innerHTML = '<li class="empty-state">No tasks match this filter.</li>';
        } else {
            filteredTodos.forEach(todo => {
                todoList.appendChild(createTodoElement(todo));
            });
        }

        countItemsLeft();
    };

    const addTodo = (text) => {
        const newTodo = {
            id: Date.now().toString(),
            text: text.trim(),
            completed: false
        };
        todos.unshift(newTodo); // Add to top of list
        saveTodos();
        renderTodos();
    };

    const toggleTodo = (id) => {
        todos = todos.map(todo => 
            todo.id === id ? { ...todo, completed: !todo.completed } : todo
        );
        saveTodos();
        renderTodos();
    };

    const deleteTodo = (id, element) => {
        // Add fade out animation class/inline style before removing
        element.style.animation = 'fadeOut 0.2s ease forwards';
        setTimeout(() => {
            todos = todos.filter(todo => todo.id !== id);
            saveTodos();
            renderTodos();
        }, 200); // Matches animation duration
    };

    const clearCompleted = () => {
        const completedElements = document.querySelectorAll('.todo-item.completed');
        completedElements.forEach(el => {
            el.style.animation = 'fadeOut 0.2s ease forwards';
        });

        setTimeout(() => {
            todos = todos.filter(todo => !todo.completed);
            saveTodos();
            renderTodos();
        }, 250);
    };

    todoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = todoInput.value;
        if (text.trim()) {
            addTodo(text);
            todoInput.value = '';
        }
    });

    clearCompletedBtn.addEventListener('click', clearCompleted);

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active from all
            filterBtns.forEach(b => b.classList.remove('active'));
            // Add active to clicked
            btn.classList.add('active');
            
            currentFilter = btn.dataset.filter;
            renderTodos();
        });
    });

    // Utility to prevent XSS
    function escapeHTML(str) {
        let div = document.createElement('div');
        div.innerText = str;
        return div.innerHTML;
    }

    // Initial render
    renderTodos();
});
