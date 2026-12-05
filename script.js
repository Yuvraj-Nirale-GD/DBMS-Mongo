const form = document.getElementById('student-form');
const studentList = document.getElementById('student-list');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const ageInput = document.getElementById('age');
const submitButton = document.getElementById('submit-btn');
const cancelButton = document.getElementById('cancel-btn');
const message = document.getElementById('message');
const formTitle = document.getElementById('form-title');
const refreshButton = document.getElementById('refresh-btn');

let editingId = null;

function showMessage(text, type = '') {
    message.textContent = text;
    message.className = `message ${type}`;
    if (text) setTimeout(() => { message.textContent = ''; message.className = 'message'; }, 4000);
}

async function loadStudents() {
    studentList.innerHTML = '<tr><td colspan="4" class="empty">Loading students...</td></tr>';
    try {
        const response = await fetch('/students');
        if (!response.ok) throw new Error('Could not load students');
        const students = await response.json();
        studentList.replaceChildren();
        if (students.length === 0) {
            studentList.innerHTML = '<tr><td colspan="4" class="empty">No student records yet.</td></tr>';
            return;
        }
        students.forEach(student => {
            const row = document.createElement('tr');
            [student.name, student.email, student.age].forEach(value => {
                const cell = document.createElement('td');
                cell.textContent = value;
                row.appendChild(cell);
            });
            const actionsCell = document.createElement('td');
            const actions = document.createElement('div');
            actions.className = 'actions';

            const editButton = document.createElement('button');
            editButton.className = 'edit-btn';
            editButton.type = 'button';
            editButton.textContent = 'Edit';
            editButton.addEventListener('click', () => startEdit(student));

            const deleteButton = document.createElement('button');
            deleteButton.className = 'delete-btn';
            deleteButton.type = 'button';
            deleteButton.textContent = 'Delete';
            deleteButton.addEventListener('click', () => deleteStudent(student._id));

            actions.append(editButton, deleteButton);
            actionsCell.appendChild(actions);
            row.appendChild(actionsCell);
            studentList.appendChild(row);
        });
    } catch (error) {
        studentList.innerHTML = '<tr><td colspan="4" class="empty">Failed to load records. Is the server running?</td></tr>';
        showMessage(error.message, 'error');
    }
}

form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const studentData = {
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        age: Number(ageInput.value)
    };
    const url = editingId ? `/students/${editingId}` : '/students';
    const method = editingId ? 'PUT' : 'POST';
    submitButton.disabled = true;

    try {
        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(studentData)
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || 'Request failed');
        showMessage(editingId ? 'Student updated successfully!' : 'Student added successfully!', 'success');
        resetForm();
        await loadStudents();
    } catch (error) {
        showMessage(error.message, 'error');
    } finally {
        submitButton.disabled = false;
    }
});

function startEdit(student) {
    editingId = student._id;
    nameInput.value = student.name;
    emailInput.value = student.email;
    ageInput.value = student.age;
    formTitle.textContent = 'Edit Student';
    submitButton.textContent = 'Update Student';
    cancelButton.classList.remove('hidden');
    nameInput.focus();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetForm() {
    form.reset();
    editingId = null;
    formTitle.textContent = 'Add Student';
    submitButton.textContent = 'Add Student';
    cancelButton.classList.add('hidden');
}

cancelButton.addEventListener('click', resetForm);
refreshButton.addEventListener('click', loadStudents);

async function deleteStudent(id) {
    if (!confirm('Are you sure you want to delete this student?')) return;
    try {
        const response = await fetch(`/students/${id}`, { method: 'DELETE' });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || 'Delete failed');
        showMessage('Student deleted successfully!', 'success');
        if (editingId === id) resetForm();
        await loadStudents();
    } catch (error) {
        showMessage(error.message, 'error');
    }
}

loadStudents();
