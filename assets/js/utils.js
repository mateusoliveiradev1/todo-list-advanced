/**
 * utils.js
 * Módulo para funções utilitárias gerais da aplicação.
 */

// Função para gerar um ID único para as tarefas
export function generateUniqueId() {
  // timestamp + random string
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

// Função para formatar uma data para exibição amigável
export function formatDate(dateString) {
  if (!dateString) return "Sem data";
  const date = new Date(dateString + "T00:00:00"); // Adiciona T00:00:00 para evitar problemas de fuso horário

  // Verifica se a data é válida
  if (isNaN(date.getTime())) {
    return "Data inválida";
  }

  const options = { year: "numeric", month: "long", day: "numeric" };
  return date.toLocaleDateString("pt-BR", options);
}

// Função para obter o nome da prioridade formatado
export function getPriorityLabel(priorityValue) {
  switch (priorityValue) {
    case "low":
      return "Baixa";
    case "medium":
      return "Média";
    case "high":
      return "Alta";
    default:
      return "Desconhecida";
  }
}

// Função para converter o valor da prioridade em um número para ordenação
export function getPriorityWeight(priorityValue) {
  switch (priorityValue) {
    case "low":
      return 1;
    case "medium":
      return 2;
    case "high":
      return 3;
    default:
      return 0; // Para prioridade desconhecida ou nula
  }
}

// Função para validar se uma string não está vazia (útil para títulos, etc.)
export function isValidText(text) {
  return typeof text === "string" && text.trim().length > 0;
}

// Função para validar se uma data é uma data válida no formato YYYY-MM-DD
export function isValidDate(dateString) {
  if (!dateString) return true; // Data pode ser opcional
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateString)) return false;
  const date = new Date(dateString);
  return !isNaN(date.getTime());
}
