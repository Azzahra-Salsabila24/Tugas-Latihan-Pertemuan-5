// Variabel untuk menyimpan todos
let todos = [];
let editingId = null;

// Ambil elemen-elemen menggunakan method document.getElementById()
const form = document.getElementById("itemForm");
const input = document.getElementById("itemInput");
const errorMessage = document.getElementById("errorMessage");
const list = document.getElementById("daftar");

// Load data dari storage saat halaman dibuka
document.addEventListener('DOMContentLoaded', function() {
    loadFromStorage();
});

// Tambahkan event listener untuk menangani event submit pada form
form.addEventListener("submit", function(event) {
    // Gunakan event.preventDefault() agar form tidak me-reload halaman
    event.preventDefault();
    
    // Ambil teks dari input dengan input.value
    const nilaiInput = input.value.trim();
    
    // Periksa apakah nilai input kosong dengan if (input.value.trim() === "")
    if (nilaiInput === "") {
        // Jika kosong:
        // 1. Ubah teks elemen #errorMessage menjadi "Field tidak boleh kosong"
        errorMessage.textContent = "Field tidak boleh kosong";
        
        // 2. Tambahkan kelas invalid pada input agar garis tepi berubah menjadi merah
        input.classList.add("invalid");
        input.classList.remove("valid");
        
        // 3. Hentikan proses penambahan item
        return;
    }
    
    // Jika tidak kosong:
    // 1. Hapus isi #errorMessage agar tidak menampilkan pesan kesalahan
    errorMessage.textContent = "";
    
    // 2. Hapus kelas invalid dan tambahkan kelas valid agar garis tepi berubah menjadi hijau
    input.classList.remove("invalid");
    input.classList.add("valid");
    
    // 3. Buat elemen list baru menggunakan document.createElement("li")
    const todo = {
        id: Date.now(),
        text: nilaiInput,
        completed: false
    };
    
    todos.push(todo);
    
    // 4. Kosongkan kembali input dengan input.value = ""
    input.value = "";
    
    // Hapus kelas valid setelah 1 detik
    setTimeout(function() {
        input.classList.remove("valid");
    }, 1000);
    
    // Simpan dan render
    saveToStorage();
    renderTodos();
});

// Fungsi untuk render todos
function renderTodos() {
    // Kosongkan list terlebih dahulu
    list.innerHTML = "";
    
    // Loop setiap todo dan buat element
    todos.forEach(todo => {
        // Buat elemen list baru menggunakan document.createElement("li")
        const newItem = document.createElement("li");
        
        // Tambahkan kelas completed jika sudah selesai
        if (todo.completed) {
            newItem.classList.add("completed");
        }
        
        if (editingId === todo.id) {
            // Mode edit
            newItem.classList.add("edit-mode");
            
            const editInput = document.createElement("input");
            editInput.type = "text";
            editInput.className = "edit-input";
            editInput.value = todo.text;
            editInput.id = `editInput-${todo.id}`;
            
            const actions = document.createElement("div");
            actions.className = "todo-actions";
            
            const btnSave = document.createElement("button");
            btnSave.className = "btn-save";
            btnSave.textContent = "Simpan";
            btnSave.onclick = function() {
                saveEdit(todo.id, editInput.value);
            };
            
            const btnCancel = document.createElement("button");
            btnCancel.className = "btn-cancel";
            btnCancel.textContent = "Batal";
            btnCancel.onclick = cancelEdit;
            
            actions.appendChild(btnSave);
            actions.appendChild(btnCancel);
            newItem.appendChild(editInput);
            newItem.appendChild(actions);
        } else {
            // Mode normal
            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.className = "todo-checkbox";
            checkbox.checked = todo.completed;
            checkbox.onchange = function() {
                toggleComplete(todo.id);
            };
            
            const text = document.createElement("span");
            text.className = "todo-text";
            // Isi teks elemen tersebut dengan nilai dari input
            text.textContent = todo.text;
            text.onclick = function() {
                toggleComplete(todo.id);
            };
            
            const actions = document.createElement("div");
            actions.className = "todo-actions";
            
            const btnEdit = document.createElement("button");
            btnEdit.className = "btn-edit";
            btnEdit.textContent = "Edit";
            btnEdit.onclick = function() {
                startEdit(todo.id);
            };
            
            const btnDelete = document.createElement("button");
            btnDelete.className = "btn-delete";
            btnDelete.textContent = "Hapus";
            btnDelete.onclick = function() {
                deleteTodo(todo.id);
            };
            
            actions.appendChild(btnEdit);
            actions.appendChild(btnDelete);
            
            newItem.appendChild(checkbox);
            newItem.appendChild(text);
            newItem.appendChild(actions);
        }
        
        // Tambahkan elemen baru ke dalam list dengan list.append()
        list.append(newItem);
    });
}

// Fungsi untuk toggle complete (menandai tugas yang sudah selesai)
function toggleComplete(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveToStorage();
        renderTodos();
    }
}

// Fungsi untuk menghapus tugas dari daftar
function deleteTodo(id) {
    if (confirm("Yakin ingin menghapus tugas ini?")) {
        todos = todos.filter(t => t.id !== id);
        saveToStorage();
        renderTodos();
    }
}

// Fungsi untuk mulai edit tugas
function startEdit(id) {
    editingId = id;
    renderTodos();
    
    setTimeout(() => {
        const editInput = document.getElementById(`editInput-${id}`);
        if (editInput) {
            editInput.focus();
            editInput.select();
        }
    }, 0);
}

// Fungsi untuk simpan edit
function saveEdit(id, newText) {
    if (newText.trim() === "") {
        alert("Tugas tidak boleh kosong!");
        return;
    }
    
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.text = newText.trim();
        editingId = null;
        saveToStorage();
        renderTodos();
    }
}

// Fungsi untuk cancel edit
function cancelEdit() {
    editingId = null;
    renderTodos();
}

// Penyimpanan otomatis menggunakan cookies (alternatif localStorage)
function saveToStorage() {
    const todosJSON = JSON.stringify(todos);
    const encodedData = encodeURIComponent(todosJSON);
    document.cookie = `todos=${encodedData}; max-age=31536000; path=/`;
}

// Load dari storage
function loadFromStorage() {
    const cookies = document.cookie.split(";");
    for (let cookie of cookies) {
        const parts = cookie.trim().split("=");
        if (parts[0] === "todos" && parts[1]) {
            try {
                todos = JSON.parse(decodeURIComponent(parts[1]));
            } catch (e) {
                console.error("Error loading todos:", e);
                todos = [];
            }
            break;
        }
    }
    renderTodos();
}