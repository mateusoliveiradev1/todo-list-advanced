/**
 * StorageManager.js
 * Módulo para gerenciar a persistência de dados no localStorage.
 */

const STORAGE_KEY = "taskList"; // Chave para armazenar e recuperar dados no localStorage

export const StorageManager = {
  /**
   * Carrega as tarefas do localStorage.
   * @returns {Array} Um array de objetos de tarefas.
   */
  loadTasks() {
    try {
      const tasksJson = localStorage.getItem(STORAGE_KEY);
      return tasksJson ? JSON.parse(tasksJson) : [];
    } catch (error) {
      console.error("Erro ao carregar tarefas do localStorage:", error);
      return [];
    }
  },

  /**
   * Salva as tarefas no localStorage.
   * @param {Array} tasks - O array de objetos de tarefas a serem salvos.
   */
  saveTasks(tasks) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
      console.error("Erro ao salvar tarefas no localStorage:", error);
    }
  },
};
