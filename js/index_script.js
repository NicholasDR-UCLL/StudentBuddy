import { tips } from "./studietips.js";
import { quotes } from "./motivatie.js";

const tipTitle = document.getElementById("tipTitle");
const tipText = document.getElementById("tipText");

if (tipTitle && tipText) {
    const randomTip = Math.floor(Math.random() * tips.length);
    tipTitle.textContent = tips[randomTip].title;
    tipText.textContent = tips[randomTip].text;
}

const randomQuote = Math.floor(Math.random() * quotes.length);

document.getElementById("quoteTitle").textContent = quotes[randomQuote].title;
document.getElementById("quoteText").textContent =  quotes[randomQuote].text;

function updateLS(newItem, storageItem) {
  localStorage.removeItem(storageItem);
  localStorage.setItem(storageItem, JSON.stringify(newItem));
}

let allTodos = JSON.parse(localStorage.getItem("allTodos")) || [];
let doneTodos = JSON.parse(localStorage.getItem("doneTodos")) || [];

function ensureChecklists(todos) {
  todos.forEach((todo) => {
    if (!Array.isArray(todo.checklist)) {
      todo.checklist = [];
    }
  });
}

ensureChecklists(allTodos);
ensureChecklists(doneTodos);

document
  .querySelector("#deleteAllDoneTodos")
  .addEventListener("click", () => {
    doneTodos = [];
    updateLS(doneTodos, "doneTodos");
    showDoneList();
  });

document
  .querySelector("#addTodoForm")
  .addEventListener("submit", function (event) {
    event.preventDefault();
    addNewTodo();
  });

function addNewTodo() {
  const newTodoItem = {
    text: document.querySelector("#newTodo").value,
    subject: document.querySelector("#newTodoSubject").value,
    deadline: document.querySelector("#newTodoDeadline").value,
    link: document.querySelector("#newTodoLink").value,
    completed: false,
    checklist: [],
  };
  allTodos.push(newTodoItem);
  updateLS(allTodos, "allTodos");

  document.querySelector("#addTodoForm").reset();
  showTodoList();
}

function markAsDone(index) {
  const completedTask = allTodos.splice(index, 1)[0];
  completedTask.completed = true;
  doneTodos.push(completedTask);
  updateLS(allTodos, "allTodos");
  updateLS(doneTodos, "doneTodos");
  showTodoList();
  showDoneList();
}

function saveChecklist(todo) {
  const todos = allTodos.includes(todo) ? allTodos : doneTodos;
  updateLS(todos, todos === allTodos ? "allTodos" : "doneTodos");
}

function renderChecklist(todo, checklistElement, editable) {
  checklistElement.innerHTML = "";

  const list = document.createElement("ul");
  list.className = "checklist-items";

  todo.checklist.forEach((item, index) => {
    const listItem = document.createElement("li");
    listItem.className = "checklist-item";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = item.completed;
    checkbox.disabled = !editable;
    checkbox.setAttribute("aria-label", `Markeer ${item.text} als voltooid`);
    if (editable) {
      checkbox.addEventListener("change", () => {
        item.completed = checkbox.checked;
        saveChecklist(todo);
        listItem.classList.toggle("checklist-item-done", item.completed);
      });
    }

    const itemText = document.createElement("span");
    itemText.className = "checklist-item-text";
    itemText.textContent = item.text;

    listItem.append(checkbox, itemText);

    if (editable) {
      const editButton = document.createElement("button");
      editButton.type = "button";
      editButton.textContent = "Edit";
      editButton.setAttribute("aria-label", `Bewerk ${item.text}`);
      editButton.addEventListener("click", () => {
        const editInput = document.createElement("input");
        editInput.type = "text";
        editInput.value = item.text;
        editInput.setAttribute("aria-label", "Checklist-item bewerken");

        const confirmButton = document.createElement("button");
        confirmButton.type = "button";
        confirmButton.textContent = "Confirm";
        confirmButton.addEventListener("click", () => {
          const updatedText = editInput.value.trim();
          if (!updatedText) {
            editInput.focus();
            return;
          }
          item.text = updatedText;
          saveChecklist(todo);
          renderChecklist(todo, checklistElement, true);
        });

        listItem.replaceChildren(editInput, confirmButton);
        editInput.focus();
      });

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.textContent = "Delete";
      deleteButton.setAttribute("aria-label", `Verwijder ${item.text}`);
      deleteButton.addEventListener("click", () => {
        const dialog = document.createElement("dialog");
        dialog.className = "checklist-confirm-dialog";

        const prompt = document.createElement("p");
        prompt.textContent = "Are you sure you want to delete this?";

        const confirmDelete = document.createElement("button");
        confirmDelete.type = "button";
        confirmDelete.textContent = "Delete";
        confirmDelete.addEventListener("click", () => {
          todo.checklist.splice(index, 1);
          saveChecklist(todo);
          dialog.close();
          dialog.remove();
          renderChecklist(todo, checklistElement, true);
        });

        const cancelDelete = document.createElement("button");
        cancelDelete.type = "button";
        cancelDelete.textContent = "Cancel";
        cancelDelete.addEventListener("click", () => {
          dialog.close();
          dialog.remove();
        });

        dialog.append(prompt, confirmDelete, cancelDelete);
        document.body.appendChild(dialog);
        dialog.showModal();
      });

      listItem.append(editButton, deleteButton);
    }

    listItem.classList.toggle("checklist-item-done", item.completed);
    list.appendChild(listItem);
  });

  if (!editable) {
    checklistElement.appendChild(list);
    return;
  }

  const addForm = document.createElement("form");
  addForm.className = "checklist-add-form";

  const addInput = document.createElement("input");
  addInput.type = "text";
  addInput.placeholder = "Add a checklist item";
  addInput.setAttribute("aria-label", "Nieuw checklist-item");
  addInput.required = true;

  const addButton = document.createElement("button");
  addButton.type = "submit";
  addButton.textContent = "+";
  addButton.setAttribute("aria-label", "Checklist-item toevoegen");

  addForm.append(addInput, addButton);
  addForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = addInput.value.trim();
    if (!text) {
      return;
    }
    todo.checklist.push({ text, completed: false });
    saveChecklist(todo);
    renderChecklist(todo, checklistElement, true);
  });

  checklistElement.append(list, addForm);
}

function createTodoSummary(todo, completed) {
  const summary = document.createElement("div");
  summary.className = "todo-summary";

  const title = document.createElement("h3");
  title.textContent = todo.text;

  const deadline = document.createElement("p");
  deadline.textContent = todo.deadline
    ? new Date(todo.deadline).toLocaleString("nl-NL")
    : "Geen deadline";

  summary.append(title, deadline);
  if (completed) {
    const completedLabel = document.createElement("em");
    completedLabel.textContent = "(Afgerond)";
    summary.appendChild(completedLabel);
  }
  return summary;
}

function createTodoEditForm(todo, todoItem) {
  todoItem.classList.add("todo-editing");
  const form = document.createElement("form");
  form.className = "todo-edit-form";
  form.addEventListener("click", (event) => event.stopPropagation());

  const fields = [
    { key: "text", label: "Todo", required: true, type: "text" },
    { key: "subject", label: "Vak", type: "text" },
    { key: "link", label: "Link naar de taak", type: "text" },
    { key: "deadline", label: "Deadline", type: "datetime-local" },
  ];

  fields.forEach(({ key, label, required, type }) => {
    const fieldLabel = document.createElement("label");
    fieldLabel.textContent = label;

    const input = document.createElement("input");
    input.type = type;
    input.value = todo[key] || "";
    input.required = Boolean(required);
    input.dataset.todoField = key;
    fieldLabel.appendChild(input);
    form.appendChild(fieldLabel);
  });

  const confirmButton = document.createElement("button");
  confirmButton.type = "submit";
  confirmButton.textContent = "Confirm";

  const cancelButton = document.createElement("button");
  cancelButton.type = "button";
  cancelButton.textContent = "Cancel";
  cancelButton.addEventListener("click", () => {
    showTodoList();
    showDoneList();
  });

  form.append(confirmButton, cancelButton);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const updatedText = form.querySelector('[data-todo-field="text"]').value.trim();
    if (!updatedText) {
      form.querySelector('[data-todo-field="text"]').focus();
      return;
    }

    fields.forEach(({ key }) => {
      todo[key] = form.querySelector(`[data-todo-field="${key}"]`).value.trim();
    });
    updateLS(allTodos, "allTodos");
    showTodoList();
  });

  todoItem.querySelector(".todo-summary").replaceWith(form);
  form.querySelector('[data-todo-field="text"]').focus();
}

function confirmTodoDelete(todo, completed) {
  const dialog = document.createElement("dialog");
  dialog.className = "checklist-confirm-dialog";

  const prompt = document.createElement("p");
  prompt.textContent = "Are you sure you want to delete this?";

  const confirmButton = document.createElement("button");
  confirmButton.type = "button";
  confirmButton.textContent = "Delete";
  confirmButton.addEventListener("click", () => {
    const todos = completed ? doneTodos : allTodos;
    const index = todos.indexOf(todo);
    if (index !== -1) {
      todos.splice(index, 1);
      updateLS(todos, completed ? "doneTodos" : "allTodos");
    }
    dialog.close();
    dialog.remove();
    showTodoList();
    showDoneList();
  });

  const cancelButton = document.createElement("button");
  cancelButton.type = "button";
  cancelButton.textContent = "Cancel";
  cancelButton.addEventListener("click", () => {
    dialog.close();
    dialog.remove();
  });

  dialog.append(prompt, confirmButton, cancelButton);
  document.body.appendChild(dialog);
  dialog.showModal();
}

function createTodoActions(todo, todoItem, completed) {
  const actions = document.createElement("div");
  actions.className = "todo-actions";
  actions.addEventListener("click", (event) => event.stopPropagation());

  if (!completed) {
    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.textContent = "Edit";
    editButton.setAttribute("aria-label", `Bewerk ${todo.text}`);
    editButton.addEventListener("click", () => {
      createTodoEditForm(todo, todoItem);
    });
    actions.appendChild(editButton);
  }

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.textContent = "Delete";
  deleteButton.setAttribute("aria-label", `Verwijder ${todo.text}`);
  deleteButton.addEventListener("click", () => {
    confirmTodoDelete(todo, completed);
  });
  actions.appendChild(deleteButton);
  return actions;
}

function showTodoList() {
  const todoItems = document.querySelector("#todoItems");
  todoItems.innerHTML = "";
  todoItems.innerHTML = allTodos.length == 0 ? `<li class="emptyList"><p>Nog geen taken.</p></li>` : "";

  allTodos.forEach((todo, index) => {
    const todoItem = document.createElement("li");

    let isUrgent = false;
    let timeLeftString = "Geen deadline";

    if (todo.deadline) {
      const timeLeftMs = calculateTimeLeft(todo.deadline);
      timeLeftString = formatTimeLeft(timeLeftMs);
      // Urgent if deadline is within 48 hours (172800000 ms)
      if (timeLeftMs > 0 && timeLeftMs <= 172800000) {
        isUrgent = true;
      }
    }

    if (isUrgent) {
      todoItem.classList.add("urgent");
    }

    // Always visible summary of the todo item
    const summary = createTodoSummary(todo, false);
    todoItem.appendChild(summary);

    const actions = createTodoActions(todo, todoItem, false)
    todoItem.appendChild(actions);

    const doneBtn = document.createElement("button");
    doneBtn.textContent = "Done";
    doneBtn.style.opacity = "1";
    doneBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      markAsDone(index);
    });
    actions.appendChild(doneBtn);

    // Hidden details that can be toggled on click
    const details = document.createElement("div");
    details.style.display = "none";

    const subjectText = document.createElement("p");
    subjectText.textContent = `Vak: ${todo.subject || "Niet opgegeven"}`;
    details.appendChild(subjectText);

    const timeText = document.createElement("p");
    timeText.textContent = `Tijd over: ${timeLeftString}`;
    details.appendChild(timeText);

    if (todo.link) {
      const link = document.createElement("a");
      link.href = todo.link;
      link.textContent = "Bekijk de opdracht";
      link.target = "_blank";
      details.appendChild(link);
    }

    const checklistHeading = document.createElement("h4");
    checklistHeading.textContent = "Checklist";
    details.appendChild(checklistHeading);

    const checklistElement = document.createElement("div");
    checklistElement.className = "todo-checklist";
    renderChecklist(todo, checklistElement, true);
    details.appendChild(checklistElement);

    todoItem.appendChild(details);

    details.className = "todo-details";
    details.addEventListener("click", (event) => event.stopPropagation());

    // Clicking the todo item toggles the visibility of the details
    todoItem.addEventListener("click", (e) => {
      if (!e.target.closest(".todo-details")) {
        details.style.display =
          details.style.display === "none" ? "block" : "none";
      }
    });

    todoItems.appendChild(todoItem);
  });
}

function showDoneList() {
  const doneItems = document.querySelector("#doneItems");
  doneItems.innerHTML = doneTodos.length == 0 ? `<li class="emptyList"><p>Nog geen voltooide taken.</p></li>` : "";

  doneTodos.forEach((todo) => {
    const todoItem = document.createElement("li");
    todoItem.style.opacity = "0.7";

    const summary = createTodoSummary(todo, true);
    todoItem.appendChild(summary);
    todoItem.appendChild(createTodoActions(todo, todoItem, true));

    const details = document.createElement("div");
    details.style.display = "none";

    const subjectText = document.createElement("p");
    subjectText.textContent = `Vak: ${todo.subject || "Niet opgegeven"}`;
    details.appendChild(subjectText);

    if (todo.link) {
      const link = document.createElement("a");
      link.href = todo.link;
      link.textContent = "Bekijk de opdracht";
      link.target = "_blank";
      details.appendChild(link);
    }

    if (todo.checklist.length > 0) {
      const checklistHeading = document.createElement("h4");
      checklistHeading.textContent = "Checklist";
      details.appendChild(checklistHeading);

      const checklistElement = document.createElement("div");
      checklistElement.className = "todo-checklist";
      renderChecklist(todo, checklistElement, false);
      details.appendChild(checklistElement);
    }

    todoItem.appendChild(details);

    details.className = "todo-details";
    details.addEventListener("click", (event) => event.stopPropagation());

    todoItem.addEventListener("click", (e) => {
      if (!e.target.closest(".todo-details")) {
        details.style.display =
          details.style.display === "none" ? "block" : "none";
      }
    });

    doneItems.appendChild(todoItem);
  });
}

showTodoList();
showDoneList();

function calculateTimeLeft(deadline) {
  const now = new Date();
  const deadlineDate = new Date(deadline);
  const timeLeft = deadlineDate - now;
  return timeLeft;
}

function formatTimeLeft(ms) {
  if (ms < 0) return "Deadline verstreken";
  const days = Math.floor(ms / (1000 * 60 * 60 * 24));
  const hours = Math.floor((ms % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  return `${days} dagen en ${hours} uur over`;
}
