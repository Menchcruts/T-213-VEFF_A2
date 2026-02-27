import axios from "axios";

/* =========================
   CONFIG
========================= */
const API_BASE = "https://veff-2026-quotes.netlify.app/api/v1";
const URL_BASE = "http://localhost:3000/api/v1";

/* =========================
   QUOTE FEATURE
========================= */

/**
 * Fetch a quote from the API
 * @param {string} category - quote category
 */
const loadQuote = async (category = "general") => {
  const URL = `${API_BASE}/quotes`;
  try {
    const response = await axios.get(URL, { params: { category: category } });
    const data = response.data;

    const blockquote = document.getElementById("quote-text");
    const authorblock = document.getElementById("quote-author");

    if (blockquote) blockquote.textContent = `"${data.quote}"`;
    if (authorblock) authorblock.textContent = data.author;

    console.log(data);
  } catch (error) {
    console.log(error);
  }
};

/**
 * Attach event listeners for quote feature
 */
const wireQuoteEvents = () => {
  const button = document.getElementById("new-quote-btn");
  if (button) {
    button.addEventListener("click", async () => {
      const select = document.getElementById("quote-category-select");
      const category = select?.value || "general";
      await loadQuote(category);
    });
  }

  const select = document.getElementById("quote-category-select");
  if (select) {
    select.addEventListener("change", async () => {
      const category = select?.value || "general";
      await loadQuote(category);
    });
  }
};

const postTask = async (content) => {
  const URL = `${URL_BASE}/tasks`;
  try {
    const response = await axios.post(URL, {
      task: content,
    });
    const new_task = response.data;
    console.log(new_task);
    appendTask(new_task);
  } catch (error) {
    console.error(error);
  }
};

const patchTask = async (task_id, finished) => {
  const URL = `${URL_BASE}/tasks/${task_id}`;
  try {
    const response = await axios.patch(URL, {
      finished: finished ? 1 : 0,
    });
    console.log(`Task ${task_id} updated`);
  } catch (error) {
    console.error(error);
  }
};

const getTasks = async () => {
  const URL = `${URL_BASE}/tasks`;
  try {
    const response = await axios.get(URL);
    const tasks = response.data;
    console.log("Retrieved: ", tasks);
    return tasks;
  } catch (error) {
    console.error(error);
    return [];
  }
};

const appendTask = async (task) => {
  const task_list = document.getElementsByClassName("task-list")[0];
  if (task_list) {
    const item = document.createElement("li");
    const task_id = `task-${task.id}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.id = task_id;
    checkbox.name = task.id;
    checkbox.checked = task.finished === 1;

    checkbox.addEventListener("change", async (event) => {
      const target = event.target;
      await patchTask(target.name, target.checked);
    });

    const label = document.createElement("label");
    label.htmlFor = task_id;
    label.textContent = task.task;

    item.appendChild(checkbox);
    item.appendChild(label);

    task_list.appendChild(item);
  }
};

const loadTasks = async () => {
  const tasks = await getTasks();
  tasks.forEach(appendTask);
};

const wireTaskEvents = () => {
  const button = document.getElementById("add-task-btn");
  if (button) {
    button.addEventListener("click", async () => {
      const task_input = document.getElementById("new-task");
      if (task_input) {
        if (task_input.value.trim()) {
          await postTask(task_input.value);
          task_input.value = "";
        }
      }
    });
  }
  const input = document.getElementById("new-task");
  if (input) {
    input.addEventListener("keydown", async (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        if (input.value.trim()) {
          await postTask(input.value);
          input.value = "";
        }
      }
    });
  }
};

const getNotes = async () => {
  const URL = `${URL_BASE}/notes`;
  try {
    const response = await axios.get(URL);
    console.log("Retrieved:", response.data);
    if (response.data) {
      if (response.data.notes) {
        return response.data.notes;
      }
    }
    return "";
  } catch (error) {
    console.error(error);
    return "";
  }
};

const putNotes = async (content) => {
  const URL = `${URL_BASE}/notes`;
  try {
    const response = await axios.put(URL, {
      notes: content,
    });
    console.log("Updated notes:", response.data);
  } catch (error) {
    console.error(error);
  }
};

const loadNotes = async () => {
  const notes = await getNotes();
  const notes_area = document.getElementById("notes-text");
  if (notes_area) {
    notes_area.value = notes;
  }
};

const wireNotesEvents = () => {
  const textarea = document.getElementById("notes-text");
  if (textarea) {
    textarea.addEventListener("input", async () => {
      const button = document.getElementById("save-notes-btn");
      if (button) {
        button.disabled = false;
      }
    });
  }

  const button = document.getElementById("save-notes-btn");
  if (button) {
    button.addEventListener("click", async () => {
      const notes_area = document.getElementById("notes-text");
      if (notes_area) {
        await putNotes(notes_area.value);
      }
      button.disabled = true;
    });
  }
};

/* =========================
   INIT
========================= */

/**
 * Initialize application
 */
const init = async () => {
  wireQuoteEvents();
  wireTaskEvents();
  wireNotesEvents();

  const select = document.getElementById("quote-category-select");
  const category = select?.value || "general";

  await loadQuote(category);
  await loadTasks();
  await loadNotes();
};

/* =========================
   EXPORT (DO NOT REMOVE)
========================= */

export { init, loadQuote, wireQuoteEvents };

init();
