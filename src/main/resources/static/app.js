"use strict";

const API = "/api/todos";

const form = document.getElementById("create-form");
const titleInput = document.getElementById("title");
const descInput = document.getElementById("description");
const listEl = document.getElementById("todo-list");
const emptyEl = document.getElementById("empty");
const countEl = document.getElementById("count");
const messageEl = document.getElementById("message");
const filterButtons = document.querySelectorAll(".filter");

let todos = [];
let filter = "all";

document.addEventListener("DOMContentLoaded", load);

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const title = titleInput.value.trim();
    if (!title) {
        return;
    }
    const payload = {
        title,
        description: descInput.value.trim(),
        completed: false,
    };
    try {
        await request(API, { method: "POST", body: JSON.stringify(payload) });
        form.reset();
        titleInput.focus();
        await load();
    } catch (err) {
        showError(err.message);
    }
});

filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
        filter = btn.dataset.filter;
        filterButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
        render();
    });
});

async function load() {
    try {
        todos = await request(API);
        clearError();
        render();
    } catch (err) {
        showError(`Could not load todos: ${err.message}`);
    }
}

function render() {
    const visible = todos.filter((t) => {
        if (filter === "active") return !t.completed;
        if (filter === "completed") return t.completed;
        return true;
    });

    listEl.innerHTML = "";
    emptyEl.hidden = visible.length > 0;

    visible.forEach((todo) => listEl.appendChild(renderTodo(todo)));

    const remaining = todos.filter((t) => !t.completed).length;
    countEl.textContent = `${remaining} active / ${todos.length} total`;
}

function renderTodo(todo) {
    const li = document.createElement("li");
    li.className = "todo" + (todo.completed ? " is-completed" : "");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "todo__checkbox";
    checkbox.checked = todo.completed;
    checkbox.addEventListener("change", () => toggle(todo, checkbox.checked));

    const body = document.createElement("div");
    body.className = "todo__body";

    const title = document.createElement("div");
    title.className = "todo__title";
    title.textContent = todo.title;
    body.appendChild(title);

    if (todo.description) {
        const desc = document.createElement("div");
        desc.className = "todo__desc";
        desc.textContent = todo.description;
        body.appendChild(desc);
    }

    const meta = document.createElement("div");
    meta.className = "todo__meta";
    meta.textContent = "Created " + formatDate(todo.createdAt);
    body.appendChild(meta);

    const actions = document.createElement("div");
    actions.className = "todo__actions";

    const editBtn = document.createElement("button");
    editBtn.className = "todo__btn";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => startEdit(li, todo));

    const delBtn = document.createElement("button");
    delBtn.className = "todo__btn todo__btn--delete";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", () => remove(todo));

    actions.append(editBtn, delBtn);
    li.append(checkbox, body, actions);
    return li;
}

function startEdit(li, todo) {
    li.innerHTML = "";

    const editForm = document.createElement("form");
    editForm.className = "edit-form";

    const titleField = document.createElement("input");
    titleField.type = "text";
    titleField.maxLength = 255;
    titleField.required = true;
    titleField.value = todo.title;

    const descField = document.createElement("input");
    descField.type = "text";
    descField.maxLength = 2000;
    descField.placeholder = "Optional details";
    descField.value = todo.description || "";

    const actions = document.createElement("div");
    actions.className = "edit-form__actions";

    const saveBtn = document.createElement("button");
    saveBtn.type = "submit";
    saveBtn.className = "todo__btn";
    saveBtn.textContent = "Save";

    const cancelBtn = document.createElement("button");
    cancelBtn.type = "button";
    cancelBtn.className = "todo__btn";
    cancelBtn.textContent = "Cancel";
    cancelBtn.addEventListener("click", render);

    actions.append(saveBtn, cancelBtn);
    editForm.append(titleField, descField, actions);
    li.appendChild(editForm);
    titleField.focus();

    editForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const title = titleField.value.trim();
        if (!title) {
            return;
        }
        await save(todo, {
            title,
            description: descField.value.trim(),
            completed: todo.completed,
        });
    });
}

async function toggle(todo, completed) {
    await save(todo, {
        title: todo.title,
        description: todo.description || "",
        completed,
    });
}

async function save(todo, payload) {
    try {
        await request(`${API}/${todo.id}`, {
            method: "PUT",
            body: JSON.stringify(payload),
        });
        await load();
    } catch (err) {
        showError(err.message);
        await load();
    }
}

async function remove(todo) {
    if (!confirm(`Delete "${todo.title}"?`)) {
        return;
    }
    try {
        await request(`${API}/${todo.id}`, { method: "DELETE" });
        await load();
    } catch (err) {
        showError(err.message);
    }
}

async function request(url, options = {}) {
    const opts = {
        headers: { "Content-Type": "application/json" },
        ...options,
    };
    const res = await fetch(url, opts);
    if (!res.ok) {
        let detail = `HTTP ${res.status}`;
        try {
            const problem = await res.json();
            if (problem && problem.detail) {
                detail = problem.detail;
            }
        } catch (_) {
            /* response had no JSON body */
        }
        throw new Error(detail);
    }
    if (res.status === 204) {
        return null;
    }
    return res.json();
}

function formatDate(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    return d.toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
    });
}

function showError(msg) {
    messageEl.textContent = msg;
    messageEl.hidden = false;
}

function clearError() {
    messageEl.textContent = "";
    messageEl.hidden = true;
}
