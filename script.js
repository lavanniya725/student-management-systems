
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// Replace these with your actual Supabase details
const SUPABASE_URL = 'https://oqcrsrejbfyovgsgqevi.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_h3rlehCxWoiF6OxvflGrkA_Q2D3SHx-';

const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

const form = document.getElementById('studentForm');
const table = document.getElementById('studentTable');
const message = document.getElementById('message');

function showMessage(text, color = 'green') {
    message.textContent = text;
    message.style.color = color;
}

function showError(error) {
    console.error(error);
    showMessage(error.message || 'Something went wrong!', 'red');
}

// Display students from Supabase
function renderStudents(students) {
    table.innerHTML = '';

    if (students.length === 0) {
        table.innerHTML =
            '<tr><td colspan="6">No students found</td></tr>';
        return;
    }

    students.forEach(student => {
        const row = document.createElement('tr');

        [
            student.id,
            student.name,
            student.email,
            student.phone,
            student.course
        ].forEach(value => {
            const cell = document.createElement('td');
            cell.textContent = value ?? '';
            row.appendChild(cell);
        });

        const actionCell = document.createElement('td');
        const deleteButton = document.createElement('button');

        deleteButton.textContent = 'Delete';
        deleteButton.className = 'delete-btn';

        deleteButton.addEventListener('click', () => {
            deleteStudent(student.id);
        });

        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);
        table.appendChild(row);
    });
}

// Load students from database
async function loadStudents() {
    table.innerHTML =
        '<tr><td colspan="6">Loading students...</td></tr>';

    const { data, error } = await supabase
        .from('students')
        .select('*')
        .order('id', { ascending: false });

    if (error) {
        table.innerHTML =
            '<tr><td colspan="6">Unable to load students</td></tr>';
        showError(error);
        return;
    }

    renderStudents(data);
}

// Add new student
form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const student = {
        name: document.getElementById('name').value.trim(),
        email: document.getElementById('email').value.trim(),
        phone: document.getElementById('phone').value.trim(),
        course: document.getElementById('course').value
    };

    const submitBtn = document.getElementById('submitBtn');
    submitBtn.disabled = true;

    try {
        const { error } = await supabase
            .from('students')
            .insert([student]);

        if (error) throw error;

        showMessage('Student added successfully!');
        form.reset();
        await loadStudents();

    } catch (error) {
        showError(error);
    } finally {
        submitBtn.disabled = false;
    }
});

// Delete student
async function deleteStudent(id) {
    if (!confirm('Are you sure you want to delete this student?')) {
        return;
    }

    try {
        const { error } = await supabase
            .from('students')
            .delete()
            .eq('id', id);

        if (error) throw error;

        showMessage('Student deleted successfully!');
        await loadStudents();

    } catch (error) {
        showError(error);
    }
}

// Load data when page opens
loadStudents();
