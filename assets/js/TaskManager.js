/**
 * TaskManager.js
 * Módulo para gerenciar a lógica de negócio das tarefas: CRUD, filtros e ordenação.
 */

import { StorageManager } from "./StorageManager.js";
import { generateUniqueId, getPriorityWeight } from "./utils.js";

class Task {
  constructor(id, title, description, dueDate, priority, completed = false) {
    this.id = id;
    this.title = title;
    this.description = description;
    this.dueDate = dueDate; // Formato YYYY-MM-DD
    this.priority = priority; // low, medium, high
    this.completed = completed;
    this.createdAt = new Date().toISOString(); // Timestamp de criação
  }
}

export const TaskManager = {
  _tasks: [], // Array privado para armazenar as tarefas em memória

  /**
   * Inicializa o TaskManager, carregando as tarefas do armazenamento.
   */
  init() {
    this._tasks = StorageManager.loadTasks();
    // Garante que todas as tarefas carregadas tenham a estrutura completa (para compatibilidade futura)
    this._tasks = this._tasks.map((task) => ({
      ...new Task(
        task.id,
        task.title,
        task.description,
        task.dueDate,
        task.priority,
        task.completed
      ),
      // Garante que createdAt exista, ou define um novo se for uma tarefa antiga sem essa propriedade
      createdAt: task.createdAt || new Date().toISOString(),
    }));
  },

  /**
   * Retorna todas as tarefas atualmente gerenciadas.
   * @returns {Array<Task>} Uma cópia do array de tarefas.
   */
  getAllTasks() {
    return [...this._tasks];
  },

  /**
   * Adiciona uma nova tarefa ao gerenciador.
   * @param {string} title
   * @param {string} description
   * @param {string} dueDate
   * @param {string} priority
   * @returns {Task} A tarefa recém-criada.
   */
  addTask(title, description = "", dueDate = "", priority = "medium") {
    const id = generateUniqueId();
    const newTask = new Task(id, title, description, dueDate, priority);
    this._tasks.push(newTask);
    this._save();
    return newTask;
  },

  /**
   * Retorna uma tarefa pelo seu ID.
   * @param {string} id - O ID da tarefa.
   * @returns {Task|undefined} A tarefa encontrada ou undefined.
   */
  getTaskById(id) {
    return this._tasks.find((task) => task.id === id);
  },

  /**
   * Atualiza uma tarefa existente.
   * @param {string} id - O ID da tarefa a ser atualizada.
   * @param {object} updates - Um objeto contendo as propriedades a serem atualizadas.
   * @returns {Task|null} A tarefa atualizada ou null se não encontrada.
   */
  updateTask(id, updates) {
    const taskIndex = this._tasks.findIndex((task) => task.id === id);
    if (taskIndex > -1) {
      this._tasks[taskIndex] = { ...this._tasks[taskIndex], ...updates };
      this._save();
      return this._tasks[taskIndex];
    }
    return null;
  },

  /**
   * Marca uma tarefa como concluída ou ativa.
   * @param {string} id - O ID da tarefa.
   * @param {boolean} completedStatus - O status de conclusão.
   */
  toggleTaskCompletion(id, completedStatus) {
    const task = this.getTaskById(id);
    if (task) {
      task.completed = completedStatus;
      this._save();
    }
  },

  /**
   * Remove uma tarefa pelo seu ID.
   * @param {string} id - O ID da tarefa a ser removida.
   * @returns {boolean} True se a tarefa foi removida, false caso contrário.
   */
  deleteTask(id) {
    const initialLength = this._tasks.length;
    this._tasks = this._tasks.filter((task) => task.id !== id);
    if (this._tasks.length < initialLength) {
      this._save();
      return true;
    }
    return false;
  },

  /**
   * Filtra e ordena as tarefas com base nos critérios fornecidos.
   * @param {string} filterStatus - 'all', 'active', 'completed'.
   * @param {string} filterPriority - 'all', 'low', 'medium', 'high'.
   * @param {string} sortBy - 'dueDateAsc', 'dueDateDesc', 'priorityHigh', 'priorityLow'.
   * @param {string} searchTerm - Termo de busca para título/descrição.
   * @returns {Array<Task>} Um array de tarefas filtradas e ordenadas.
   */
  getFilteredAndSortedTasks(
    filterStatus,
    filterPriority,
    sortBy,
    searchTerm = ""
  ) {
    let filteredTasks = [...this._tasks];

    // 1. Filtrar por termo de busca
    if (searchTerm) {
      const lowerCaseSearchTerm = searchTerm.toLowerCase();
      filteredTasks = filteredTasks.filter(
        (task) =>
          task.title.toLowerCase().includes(lowerCaseSearchTerm) ||
          (task.description &&
            task.description.toLowerCase().includes(lowerCaseSearchTerm))
      );
    }

    // 2. Filtrar por status
    if (filterStatus === "active") {
      filteredTasks = filteredTasks.filter((task) => !task.completed);
    } else if (filterStatus === "completed") {
      filteredTasks = filteredTasks.filter((task) => task.completed);
    }

    // 3. Filtrar por prioridade
    if (filterPriority !== "all") {
      filteredTasks = filteredTasks.filter(
        (task) => task.priority === filterPriority
      );
    }

    // 4. Ordenar
    filteredTasks.sort((a, b) => {
      if (sortBy === "dueDateAsc") {
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1; // Tarefas sem data no final
        if (!b.dueDate) return -1;
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      } else if (sortBy === "dueDateDesc") {
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1; // Tarefas sem data no final
        if (!b.dueDate) return -1;
        return new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime();
      } else if (sortBy === "priorityHigh") {
        return getPriorityWeight(b.priority) - getPriorityWeight(a.priority);
      } else if (sortBy === "priorityLow") {
        return getPriorityWeight(a.priority) - getPriorityWeight(b.priority);
      }
      return 0; // Não altera a ordem se sortBy for desconhecido
    });

    // Colocar tarefas concluídas no final, independentemente da ordenação (geralmente uma UX melhor)
    filteredTasks.sort((a, b) => {
      if (a.completed && !b.completed) return 1;
      if (!a.completed && b.completed) return -1;
      return 0;
    });

    return filteredTasks;
  },

  /**
   * Retorna a contagem de tarefas por status.
   * @returns {{total: number, active: number, completed: number}}
   */
  getTaskCounts() {
    const total = this._tasks.length;
    const active = this._tasks.filter((task) => !task.completed).length;
    const completed = total - active;
    return { total, active, completed };
  },

  /**
   * Salva as tarefas atuais no localStorage. Protegido/privado.
   */
  _save() {
    StorageManager.saveTasks(this._tasks);
  },
};
