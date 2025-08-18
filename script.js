const todos = [];

// Get elemen
const formTodo = document.getElementById("todo_form");
const whatTodo = document.getElementById("task");
const whenTodo = document.getElementById("when");
const todoPending = document.getElementById("todo_pending");
const todoDone = document.getElementById("todo_done");
const prioritySelect = document.getElementById("priority-select");
let selectedDate = null;
const deleteAll = document.getElementById("delete-all-btn");

const getPriorityBadge = (priority) => {
	let badgeClass = "";
	if (priority === "High") badgeClass = 'bg-danger';
	else if (priority === 'Medium') badgeClass = 'bg-warning';
	else badgeClass = 'bg-success';
	return `<span class="badge ${badgeClass}">${priority}</span>`;
}
//Date profile
function DateTime() {
	const now = new Date();
	const currentHour = now.getHours();
	const dateOption = {
		weekday: 'long',
		year: 'numeric',
		month: 'long',
		day: 'numeric'
	};
	const formatDate = now.toLocaleDateString(`id-ID`, dateOption);
	const formatTime = now.toLocaleTimeString(`id-ID`);

	const dateElement = document.getElementById('current-date');
	const timeElement = document.getElementById('current-time');

	if (dateElement) {
		dateElement.textContent = formatDate;
	}
	if (timeElement) {
		timeElement.textContent = formatTime;
	}
}
setInterval(DateTime, 1000);
document.addEventListener('DOMContentLoaded', DateTime);

function todoFinished(todoId){
	for (const todoItem of todos) {
		if (todoItem.id == todoId) {
			todoItem.done = true;
		}
	}
	const todoParsed = JSON.stringify(todos);
	localStorage.setItem("todo_data", todoParsed);
	renderTodo();
}

function todoDelete(todoId){
	const index = todos.findIndex(todo => todo.id === todoId);
	if (index > -1) {
		todos.splice(index, 1);
	}

	const todoParsed = JSON.stringify(todos);
	localStorage.setItem("todo_data", todoParsed);
	renderTodo();
}


//date Data slider
function renderCalendar() {
    const dateCarousel = document.getElementById('date-carousel');
    dateCarousel.innerHTML = ''; // empty

    const today = new Date();
    selectedDate = today.toISOString().slice(0, 10);                        // Set tanggal to default

    for (let i = 0; i < 30; i++) { 
        const date = new Date();
        date.setDate(today.getDate() + i);

        const dayName = date.toLocaleDateString('id-ID', { weekday: 'short' });
        const dayNumber = String(date.getDate()).padStart(2, '0');
        const fullDate = date.toISOString().slice(0, 10);                       // Format YYYY-MM-DD

        const dateItem = document.createElement('div');
        dateItem.className = 'date-item text-center p-2 me-2 rounded';
        // Beri kelas 'active' jika tanggal ini adalah tanggal yang dipilih
        if (fullDate === selectedDate) {
            dateItem.classList.add('active');
        }

        dateItem.style.cursor = 'pointer';
        dateItem.innerHTML = `
            <div class="fw-bold">${dayName}</div>
            <div>${dayNumber}</div>
        `;
        dateItem.setAttribute('data-date', fullDate);                               // Simpan tanggal penuh di data-attribute

        // Tambahkan event listener untuk handle klik
        dateItem.addEventListener('click', (event) => {
            // Hapus kelas active dari semua item
            document.querySelectorAll('.date-item').forEach(item => {
                item.classList.remove('active');
            });
            // Tambahkan kelas active ke item yang diklik
            event.currentTarget.classList.add('active');

            selectedDate = event.currentTarget.dataset.date;
            renderTodo(); // Render ulang daftar tugas sesuai tanggal yang baru dipilih
        });

        dateCarousel.appendChild(dateItem);
    }
}

function deleteAllTodos() {
	const isConfirmed = confirm("Apa anda yakin menghapus semua tugas?");
	if (isConfirmed) {
		todos.length = 0;
		localStorage.removeItem("todo_data");
		renderTodo();
	}
}

function renderTodo() {
    // Filter tugas berdasarkan tanggal yang dipilih (`selectedDate`)
    let filteredTodos = todos.filter(function(todo) {
        return todo.when === selectedDate;
    });

    // memisahkan 'pending' dan 'done'
    // menggunakan array 'filteredTodos' yang sudah disaring, BUKAN array 'todos' asli.
    const todosPending = filteredTodos.filter(function (todo) {
        return todo.done == false;
    });
    const todosDone = filteredTodos.filter(function (todo) {
        return todo.done == true;
    });

    const listTodoPending = todosPending.map(function (todoList) {
        return createTodoPending(todoList);
    });
    todoPending.innerHTML = listTodoPending.join("");

    const listTodoDone = todosDone.map(function (todoList) {
        return createTodoDone(todoList);
    });
    todoDone.innerHTML = listTodoDone.join("");
}


formTodo.addEventListener("submit", function (event) {
    event.preventDefault();

    const priorityValue = prioritySelect.value;

    todos.push({
    	id: +new Date(),
        task: whatTodo.value,
        when: whenTodo.value,
        priority: priorityValue,
        done: false,
    });

    const todoParsed = JSON.stringify(todos);
    localStorage.setItem("todo_data", todoParsed);

    whatTodo.value = "";
    whenTodo.value = "";
    prioritySelect.value = "Medium";

    whatTodo.focus();

    renderTodo();
});

document.addEventListener("DOMContentLoaded",  
	function () {
		const dataTodo = localStorage.getItem("todo_data");
		deleteAll.addEventListener('click', deleteAllTodos);
		const data = JSON.parse(dataTodo);

		if(data !== null) {
			for (const todo of  data) {
				todos.push(todo);
			}

		}
		renderCalendar();
		renderTodo();
	}
	)

function createTodoPending({id, task, when,priority, done}){
	const priorityBadge = getPriorityBadge(priority);
	return `

    		<li class="list-group-item d-flex justify-content-between align-items-center bg-light">
    			<div>
    				<span class="fw-bold ">${task}</span>
    				<p class="small text-muted mb-0">${when}</p>
    			</div>

    			<div class="d-flex align-items-center">
    			${priorityBadge}
    			</div>
    			<i class="bi bi-check-circle-fill text-success fs-4"
    				onclick="todoFinished(${id})"
    				style="cursor: pointer;"
               		title="Tandai Selesai">
    			</i>
    		</i>

    		`
}
function createTodoDone({ id, task, when,priority, done }) {
	const priorityBadge = getPriorityBadge(priority);
    return `
        <li class="list-group-item d-flex justify-content-between align-items-center bg-light">
            
            <div>
                <span class="fw-bold text-muted text-decoration-line-through">${task}</span>
                <p class="small text-muted mb-0">${when}</p>
            </div>
             <div class="d-flex align-items-center">
                ${priorityBadge}
            </div>
            <i class="bi bi-trash3-fill text-danger fs-4" 
               onclick="todoDelete(${id})" 
               style="cursor: pointer;"
               title="Hapus Tugas">
            </i>
        </li>
    `;
}