// Object used to store the entire board state in memory
let tasksData = {
    //Object to store tasks
}

// Get references to the three task columns
const todo = document.getElementById('todo');
const progress = document.getElementById('progress');
const done = document.getElementById('done');

// Stores the task element currently being dragged
let dragElement = null;

/**
 * Creates a task card and inserts it into the given column.
 * Handles drag behavior and delete behavior for the task.
 */
function addTask(title, desc, column) {

    // Create task container
    const div = document.createElement('div');
    div.classList.add('task');
    div.setAttribute('draggable', 'true');

    // Insert task content
    div.innerHTML = `
                    <h2>${title}</h2>
                    <p>${desc}</p>
                    <button>Delete</button>
                    `;

    // Add task to the specified column
    column.appendChild(div);

    // Track which task is being dragged
    div.addEventListener('drag', (e) => {
        dragElement = div;
    });

    // Handle task deletion
    const deleteButton = div.querySelector('button');
    deleteButton.addEventListener('click', () => {
        div.remove();
        syncBoardState();
    });
}

/**
 * Synchronizes the board state with memory, localStorage, and UI counters.
 * Reads tasks from the DOM, rebuilds the data object, saves to storage,
 * and updates the visible task counts.
 */
function syncBoardState() {

    // Process each column
    [todo, progress, done].forEach(col => {

        // Collect tasks from the column
        const taskiInCol = col.querySelectorAll('.task');

        // Locate the counter display
        const count = col.querySelector('.right');

        // Convert task cards into structured data
        tasksData[col.id] = Array.from(taskiInCol).map(task => {
            return {
                title: task.querySelector('h2').innerText,
                desc: task.querySelector('p').innerText
            };
        });

        // Save the entire board state to browser storage
        localStorage.setItem("tasks", JSON.stringify(tasksData));

        // Update the visible task count
        count.textContent = taskiInCol.length;
    });
}

// Restore tasks from localStorage on page load
if (localStorage.getItem('tasks')) {

    // Retrieve and parse saved board data
    const data = JSON.parse(localStorage.getItem('tasks'));

    // Rebuild each column
    for (const col in data) {

        // Get the column element
        const column = document.getElementById(col);

        // Recreate every task in the column
        data[col].forEach(task => {
            addTask(task.title, task.desc, column);
        });

        // Update the visible task count
        const taskiInCol = column.querySelectorAll('.task');
        const count = column.querySelector('.right');
        count.innerText = taskiInCol.length;
    }
}

// Enable drag tracking for any existing tasks
const tasks = document.querySelectorAll('.task');

tasks.forEach(task => {
    task.addEventListener('drag', (e) => {
        dragElement = task;
    });
});

/**
 * Attaches drag-and-drop behavior to a column.
 * Allows tasks to be dropped and triggers board synchronization.
 */
function addDragEventsOnColumn(column) {

    column.addEventListener('dragenter', (e) => {
        e.preventDefault();
        column.classList.add('hover-over');
    });

    column.addEventListener('dragleave', (e) => {
        e.preventDefault();
        column.classList.remove('hover-over');
    });

    column.addEventListener('dragover', (e) => {
        e.preventDefault();
    });

    column.addEventListener('drop', (e) => {
        e.preventDefault();

        // Move the dragged task into the column
        column.appendChild(dragElement);
        column.classList.remove('hover-over');

        // Save updated board state
        syncBoardState();
    });
}

// Activate drag-and-drop on all columns
addDragEventsOnColumn(todo);
addDragEventsOnColumn(progress);
addDragEventsOnColumn(done);

// Modal related logic Start

// Get modal interface elements
const toggleModalButton = document.querySelector('#toggle-modal');
const modalbg = document.querySelector('.modal .bg');
const modal = document.querySelector('.modal');
const addTaskButton = document.querySelector('#add-new-task');

// Show or hide the modal
toggleModalButton.addEventListener('click', () => {
    modal.classList.toggle('active');
});

// Close modal when background is clicked
modalbg.addEventListener('click', () => {
    modal.classList.remove('active');
});

// Handle new task creation from modal
addTaskButton.addEventListener('click', () => {

    // Read input values
    const taskTitle = document.getElementById('task-title-input').value;
    const taskDescription = document.getElementById('task-description-input').value;

    // Create new task in the To Do column
    addTask(taskTitle, taskDescription, todo);

    // Save updated board state
    syncBoardState();

    // Close modal
    modal.classList.remove('active');

    // Clear input fields
    document.getElementById('task-title-input').value = "";
    document.getElementById('task-description-input').value = "";
});

// Modal related logic End
