/**
 * UIManager.js
 * Módulo para gerenciar toda a interação com a interface do usuário (DOM).
 */

import { TaskManager } from "./TaskManager.js";
import {
  formatDate,
  getPriorityLabel,
  isValidText,
  isValidDate,
} from "./utils.js";

const DARK_MODE_STORAGE_KEY = "darkModeEnabled"; // Chave para localStorage

export class UIManager {
  constructor() {
    this.elements = {
      taskFormWrapper: document.querySelector(".task-form-wrapper"),
      taskForm: document.getElementById("task-form"),
      toggleAddTaskFormBtn: document.getElementById("toggle-add-task-form"),
      taskIdInput: document.getElementById("task-id"),
      taskTitleInput: document.getElementById("task-title"),
      taskDescriptionInput: document.getElementById("task-description"),
      taskDueDateInput: document.getElementById("task-due-date"),
      taskPrioritySelect: document.getElementById("task-priority"),
      saveTaskBtn: document.getElementById("save-task-btn"),
      cancelTaskEditBtn: document.getElementById("cancel-task-edit-btn"),
      taskList: document.getElementById("task-list"),
      noTasksMessage: document.querySelector(".no-tasks-message"),
      totalTasksCount: document.getElementById("total-tasks-count"),
      activeTasksCount: document.getElementById("active-tasks-count"),
      completedTasksCount: document.getElementById("completed-tasks-count"),
      filterStatusSelect: document.getElementById("filter-status"),
      filterPrioritySelect: document.getElementById("filter-priority"),
      sortBySelect: document.getElementById("sort-by"),
      searchTermInput: document.getElementById("search-term"),

      toastContainer: document.getElementById("toast-container"),

      taskTitleError: document.getElementById("task-title-error"),
      taskDescriptionError: document.getElementById("task-description-error"),
      taskDueDateError: document.getElementById("task-due-date-error"),
      taskPriorityError: document.getElementById("task-priority-error"),

      confirmationModal: document.getElementById("confirmation-modal"),
      modalCloseBtn: document.querySelector(
        "#confirmation-modal .modal-close-btn"
      ),
      confirmationMessage: document.getElementById("confirmation-message"),
      cancelConfirmBtn: document.getElementById("cancel-confirm-btn"),
      confirmActionBtn: document.getElementById("confirm-action-btn"),

      // --- NOVO: Elementos para Dark Mode ---
      darkModeToggle: document.getElementById("dark-mode-toggle"),
      moonIcon: document.querySelector("#dark-mode-toggle .moon-icon"),
      sunIcon: document.querySelector("#dark-mode-toggle .sun-icon"),
    };

    this._confirmResolver = null;
  }

  /**
   * Inicializa o UIManager, adicionando event listeners.
   */
  init() {
    this._addEventListeners();
    this._loadDarkModeSetting(); // Carrega a preferência de Dark Mode
    this.renderTasks();
    this.updateTaskCounts();
    this._updateSaveButtonState();
  }

  /**
   * Adiciona todos os event listeners necessários para a interface.
   * @private
   */
  _addEventListeners() {
    // ... (Mantém todos os event listeners existentes) ...

    this.elements.toggleAddTaskFormBtn.addEventListener("click", () =>
      this.toggleTaskFormVisibility()
    );

    this.elements.taskForm.addEventListener("submit", (e) =>
      this._handleFormSubmit(e)
    );

    this.elements.cancelTaskEditBtn.addEventListener("click", () =>
      this.resetFormAndHide()
    );

    this.elements.taskList.addEventListener("click", (e) =>
      this._handleTaskListClick(e)
    );

    this.elements.filterStatusSelect.addEventListener("change", () =>
      this._handleFilterSortChange()
    );
    this.elements.filterPrioritySelect.addEventListener("change", () =>
      this._handleFilterSortChange()
    );
    this.elements.sortBySelect.addEventListener("change", () =>
      this._handleFilterSortChange()
    );
    this.elements.searchTermInput.addEventListener("input", () =>
      this._handleFilterSortChange()
    );

    this.elements.taskTitleInput.addEventListener("input", () => {
      this._validateField(
        this.elements.taskTitleInput,
        this.elements.taskTitleError,
        "Título é obrigatório.",
        isValidText,
        true
      );
      this._updateSaveButtonState();
    });

    this.elements.taskDueDateInput.addEventListener("change", () => {
      this._validateField(
        this.elements.taskDueDateInput,
        this.elements.taskDueDateError,
        "Data inválida.",
        isValidDate,
        false
      );
      this._updateSaveButtonState();
    });

    this.elements.taskPrioritySelect.addEventListener("change", () => {
      this._updateSaveButtonState();
    });

    this.elements.modalCloseBtn.addEventListener("click", () =>
      this._handleModalResponse(false)
    );
    this.elements.cancelConfirmBtn.addEventListener("click", () =>
      this._handleModalResponse(false)
    );
    this.elements.confirmActionBtn.addEventListener("click", () =>
      this._handleModalResponse(true)
    );
    this.elements.confirmationModal.addEventListener("click", (e) => {
      if (e.target === this.elements.confirmationModal) {
        this._handleModalResponse(false);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (
        e.key === "Escape" &&
        this.elements.confirmationModal.classList.contains("show")
      ) {
        this._handleModalResponse(false);
      }
    });

    // --- NOVO: Event Listener para o Dark Mode Toggle ---
    this.elements.darkModeToggle.addEventListener("click", () =>
      this._toggleDarkMode()
    );
  }

  // Restante da Classe UIManager permanece o mesmo (toggleTaskFormVisibility, _handleFormSubmit, etc.)
  // Exceto pela adição dos métodos _toggleDarkMode e _loadDarkModeSetting

  /**
   * Alterna a visibilidade do formulário de adicionar/editar tarefa.
   */
  toggleTaskFormVisibility() {
    /* ... código existente ... */
    this.elements.taskForm.classList.toggle("show");
    const isFormVisible = this.elements.taskForm.classList.contains("show");
    this.elements.toggleAddTaskFormBtn.querySelector("span").textContent =
      isFormVisible ? "Esconder Formulário" : "Adicionar Tarefa";
    this.elements.toggleAddTaskFormBtn.querySelector("svg").outerHTML =
      isFormVisible
        ? `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M19 11H5v2h14z"></path></svg>`
        : `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M11 11V5h2v6h6v2h-6v6h-2v-6H5v-2z"></path></svg>`;
  }

  _handleFormSubmit(e) {
    /* ... código existente ... */
    e.preventDefault();

    const isTitleValid = this._validateField(
      this.elements.taskTitleInput,
      this.elements.taskTitleError,
      "Título é obrigatório.",
      isValidText,
      true
    );
    const isDueDateValid = this._validateField(
      this.elements.taskDueDateInput,
      this.elements.taskDueDateError,
      "Data inválida.",
      isValidDate,
      false
    );

    if (!isTitleValid || !isDueDateValid) {
      this.showToast("Preencha os campos obrigatórios corretamente.", "error");
      return;
    }

    const id = this.elements.taskIdInput.value;
    const title = this.elements.taskTitleInput.value.trim();
    const description = this.elements.taskDescriptionInput.value.trim();
    const dueDate = this.elements.taskDueDateInput.value;
    const priority = this.elements.taskPrioritySelect.value;

    if (id) {
      TaskManager.updateTask(id, { title, description, dueDate, priority });
      this.showToast("Tarefa atualizada com sucesso!", "success");
    } else {
      TaskManager.addTask(title, description, dueDate, priority);
      this.showToast("Tarefa adicionada com sucesso!", "success");
    }

    this.resetFormAndHide();
    this.renderTasks();
    this.updateTaskCounts();
  }

  resetFormAndHide() {
    /* ... código existente ... */
    this.elements.taskForm.reset();
    this.elements.taskIdInput.value = "";
    this.elements.saveTaskBtn.textContent = "Salvar Tarefa";
    this.elements.cancelTaskEditBtn.style.display = "none";

    this._clearAllErrorMessages();
    this._updateSaveButtonState();

    if (this.elements.taskForm.classList.contains("show")) {
      this.toggleTaskFormVisibility();
    }
  }

  async _handleTaskListClick(e) {
    /* ... código existente ... */
    const taskItem = e.target.closest(".task-item");
    if (!taskItem) return;

    const taskId = taskItem.dataset.id;

    if (e.target.type === "checkbox") {
      TaskManager.toggleTaskCompletion(taskId, e.target.checked);
      this.renderTasks();
      this.updateTaskCounts();
      this.showToast(
        e.target.checked
          ? "Tarefa marcada como concluída!"
          : "Tarefa marcada como ativa.",
        "info"
      );
      return;
    }

    if (e.target.closest(".delete-btn")) {
      const confirmDelete = await this.showConfirmation(
        "Tem certeza que deseja DELETAR esta tarefa?"
      );
      if (confirmDelete) {
        const taskElementToRemove = taskItem;

        TaskManager.deleteTask(taskId);

        this._removeTaskElementWithAnimation(taskElementToRemove);

        this.renderTasks();
        this.updateTaskCounts();

        this.showToast("Tarefa excluída!", "success");
      } else {
        this.showToast("Exclusão cancelada.", "info");
      }
      return;
    }

    if (e.target.closest(".edit-btn")) {
      this._populateFormForEdit(taskId);
      return;
    }
  }

  _populateFormForEdit(taskId) {
    /* ... código existente ... */
    const task = TaskManager.getTaskById(taskId);
    if (task) {
      this.elements.taskIdInput.value = task.id;
      this.elements.taskTitleInput.value = task.title;
      this.elements.taskDescriptionInput.value = task.description;
      this.elements.taskDueDateInput.value = task.dueDate;
      this.elements.taskPrioritySelect.value = task.priority;

      this.elements.saveTaskBtn.textContent = "Atualizar Tarefa";
      this.elements.cancelTaskEditBtn.style.display = "inline-flex";

      this._clearAllErrorMessages();
      this._updateSaveButtonState();

      if (!this.elements.taskForm.classList.contains("show")) {
        this.toggleTaskFormVisibility();
      }
      this.elements.taskTitleInput.focus();
      this.showToast("Modo de edição ativado.", "info");
    }
  }

  _handleFilterSortChange() {
    /* ... código existente ... */
    this.renderTasks();
    this.updateTaskCounts();
  }

  renderTasks() {
    /* ... código existente ... */
    const filterStatus = this.elements.filterStatusSelect.value;
    const filterPriority = this.elements.filterPrioritySelect.value;
    const sortBy = this.elements.sortBySelect.value;
    const searchTerm = this.elements.searchTermInput.value;

    const tasksToRender = TaskManager.getFilteredAndSortedTasks(
      filterStatus,
      filterPriority,
      sortBy,
      searchTerm
    );

    const currentTaskElements = Array.from(
      this.elements.taskList.children
    ).filter((el) => el.classList.contains("task-item"));
    const currentTaskElementMap = new Map(
      currentTaskElements.map((el) => [el.dataset.id, el])
    );

    if (tasksToRender.length === 0) {
      this.elements.noTasksMessage.style.display = "block";
    } else {
      this.elements.noTasksMessage.style.display = "none";
    }

    currentTaskElements.forEach((taskElement) => {
      const taskInRenderList = tasksToRender.find(
        (task) => task.id === taskElement.dataset.id
      );
      if (!taskInRenderList) {
        this._removeTaskElementWithAnimation(taskElement);
      }
    });

    tasksToRender.forEach((task) => {
      let existingTaskElement = currentTaskElementMap.get(task.id);

      if (existingTaskElement) {
        const isCompleted = task.completed;
        existingTaskElement.innerHTML = this._buildTaskItemInnerHtml(task);
        existingTaskElement.querySelector('input[type="checkbox"]').checked =
          isCompleted;

        if (isCompleted) {
          existingTaskElement.classList.add("completed");
        } else {
          existingTaskElement.classList.remove("completed");
        }
        existingTaskElement.classList.remove("entering", "active-entry");
      } else {
        const newTaskElement = document.createElement("div");
        newTaskElement.classList.add("task-item", "entering");
        if (task.completed) {
          newTaskElement.classList.add("completed");
        }
        newTaskElement.dataset.id = task.id;
        newTaskElement.innerHTML = this._buildTaskItemInnerHtml(task);
        newTaskElement.querySelector('input[type="checkbox"]').checked =
          task.completed;

        this.elements.taskList.appendChild(newTaskElement);

        requestAnimationFrame(() => {
          newTaskElement.classList.remove("entering");
          newTaskElement.classList.add("active-entry");
        });
      }
    });
  }

  _buildTaskItemInnerHtml(task) {
    /* ... código existente ... */
    return `
            <input type="checkbox">
            <div class="task-content">
                <h3 title="${task.title}">${task.title}</h3>
                ${task.description ? `<p>${task.description}</p>` : ""}
                <div class="task-meta">
                    <span>
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-calendar"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                        ${
                          task.dueDate && task.dueDate !== ""
                            ? formatDate(task.dueDate)
                            : "Sem data"
                        }
                    </span>
                    <span class="priority-tag priority-${
                      task.priority
                    }">${getPriorityLabel(task.priority)}</span>
                </div>
            </div>
            <div class="task-actions">
                <button class="edit-btn" title="Editar Tarefa">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-edit"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                </button>
                <button class="delete-btn" title="Excluir Tarefa">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-trash-2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                 </button>
            </div>
        `;
  }

  updateTaskCounts() {
    /* ... código existente ... */
    const counts = TaskManager.getTaskCounts();
    if (this.elements.totalTasksCount)
      this.elements.totalTasksCount.textContent = counts.total;
    if (this.elements.activeTasksCount)
      this.elements.activeTasksCount.textContent = counts.active;
    if (this.elements.completedTasksCount)
      this.elements.completedTasksCount.textContent = counts.completed;
  }

  _validateField(
    inputElement,
    errorElement,
    errorMessage,
    validationFn = isValidText,
    isRequired = true
  ) {
    /* ... código existente ... */
    const value = inputElement.value.trim();
    let isValid = true;

    if (isRequired && !isValidText(value)) {
      isValid = false;
    } else if (!isRequired && !isValidText(value)) {
      isValid = true;
    } else {
      isValid = validationFn(value);
    }

    if (!isRequired && value === "") {
      isValid = true;
    }

    if (!isValid) {
      inputElement.classList.add("invalid");
      errorElement.textContent = errorMessage;
      errorElement.classList.add("show");
    } else {
      inputElement.classList.remove("invalid");
      errorElement.textContent = "";
      errorElement.classList.remove("show");
    }
    return isValid;
  }

  _clearAllErrorMessages() {
    /* ... código existente ... */
    this.elements.taskTitleInput.classList.remove("invalid");
    this.elements.taskTitleError.textContent = "";
    this.elements.taskTitleError.classList.remove("show");

    if (this.elements.taskDescriptionInput) {
      this.elements.taskDescriptionInput.classList.remove("invalid");
    }
    if (this.elements.taskDescriptionError) {
      this.elements.taskDescriptionError.textContent = "";
      this.elements.taskDescriptionError.classList.remove("show");
    }

    this.elements.taskDueDateInput.classList.remove("invalid");
    this.elements.taskDueDateError.textContent = "";
    this.elements.taskDueDateError.classList.remove("show");

    this.elements.taskPrioritySelect.classList.remove("invalid");
    this.elements.taskPriorityError.textContent = "";
    this.elements.taskPriorityError.classList.remove("show");
  }

  _updateSaveButtonState() {
    /* ... código existente ... */
    const isTitleValid = isValidText(this.elements.taskTitleInput.value);
    const isDueDateValid =
      this.elements.taskDueDateInput.value === "" ||
      isValidDate(this.elements.taskDueDateInput.value);

    const isFormGloballyValid = isTitleValid && isDueDateValid;
    this.elements.saveTaskBtn.disabled = !isFormGloballyValid;
  }

  _removeTaskElementWithAnimation(taskElement) {
    /* ... código existente ... */
    taskElement.classList.add("leaving");
    taskElement.addEventListener(
      "transitionend",
      () => {
        taskElement.remove();
      },
      { once: true }
    );
  }

  showToast(message, type = "info", duration = 3000) {
    /* ... código existente ... */
    if (!this.elements.toastContainer) return;

    const toast = document.createElement("div");
    toast.classList.add("toast", type);

    let iconSvg = "";
    switch (type) {
      case "success":
        iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2z"/></svg>`;
        break;
      case "error":
        iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>`;
        break;
      case "warning":
        iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2V8h2v6z"/></svg>`;
        break;
      case "info":
      default:
        iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>`;
        break;
    }

    toast.innerHTML = `${iconSvg}<span>${message}</span>`;
    this.elements.toastContainer.appendChild(toast);

    requestAnimationFrame(() => {
      toast.classList.add("show");
    });

    setTimeout(() => {
      toast.classList.add("hide");
      toast.addEventListener("transitionend", () => toast.remove());
    }, duration);
  }

  // --- NOVO: Métodos para o modal de confirmação customizado ---

  /**
   * Exibe o modal de confirmação e retorna uma Promise que resolve para true (confirmar) ou false (cancelar).
   * @param {string} message - A mensagem a ser exibida no modal.
   * @returns {Promise<boolean>}
   */
  showConfirmation(message) {
    return new Promise((resolve) => {
      this._confirmResolver = resolve;
      this.elements.confirmationMessage.textContent = message;
      this.elements.confirmationModal.classList.add("show");
      document.body.style.overflow = "hidden";
    });
  }

  /**
   * Lida com a resposta do modal de confirmação (Confirmar/Cancelar/Fechar).
   * @param {boolean} result - True para confirmar, false para cancelar.
   * @private
   */
  _handleModalResponse(result) {
    if (this._confirmResolver) {
      this._confirmResolver(result);
      this._confirmResolver = null;
    }
    this.elements.confirmationModal.classList.remove("show");
    document.body.style.overflow = "";
  }

  // --- NOVO: Métodos para Dark Mode ---
  /**
   * Carrega e aplica a configuração de Dark Mode do localStorage.
   * @private
   */
  _loadDarkModeSetting() {
    const isDarkMode = localStorage.getItem(DARK_MODE_STORAGE_KEY) === "true";
    this._setDarkMode(isDarkMode); // Aplica a configuração carregada
  }

  /**
   * Alterna entre o modo claro e escuro.
   * @private
   */
  _toggleDarkMode() {
    const isDarkModeEnabled = document.body.classList.toggle("dark-mode");
    localStorage.setItem(DARK_MODE_STORAGE_KEY, isDarkModeEnabled);
    this._updateDarkModeToggleIcon(isDarkModeEnabled); // Atualiza o ícone
    this.showToast(
      `Tema ${isDarkModeEnabled ? "escuro" : "claro"} ativado.`,
      "info"
    );
  }

  /**
   * Aplica o modo escuro ou claro.
   * @param {boolean} enable - True para ativar o dark mode, false para desativar.
   * @private
   */
  _setDarkMode(enable) {
    if (enable) {
      document.body.classList.add("dark-mode");
    } else {
      document.body.classList.remove("dark-mode");
    }
    this._updateDarkModeToggleIcon(enable);
  }

  /**
   * Atualiza o ícone do botão de alternância do Dark Mode (sol/lua).
   * @param {boolean} isDarkModeEnabled - Estado atual do dark mode.
   * @private
   */
  _updateDarkModeToggleIcon(isDarkModeEnabled) {
    if (this.elements.moonIcon && this.elements.sunIcon) {
      if (isDarkModeEnabled) {
        this.elements.moonIcon.style.display = "none";
        this.elements.sunIcon.style.display = "inline";
      } else {
        this.elements.moonIcon.style.display = "inline";
        this.elements.sunIcon.style.display = "none";
      }
    }
  }
}
