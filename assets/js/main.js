/**
 * main.js
 * Ponto de entrada principal da aplicação.
 * Inicializa os módulos TaskManager e UIManager.
 */

import { TaskManager } from "./TaskManager.js";
import { UIManager } from "./UIManager.js"; // Importa a CLASSE UIManager

// Declara a instância do UIManager globalmente
let uiManagerInstance;

// Função para inicializar toda a aplicação
function initializeApp() {
  console.log("Inicializando Gerenciador de Tarefas Avançado...");

  // 1. Inicializa o TaskManager (carrega as tarefas do localStorage)
  TaskManager.init();

  // 2. Adicionar tarefas de exemplo na primeira execução (se o localStorage estiver vazio)
  // Este bloco é executado APENAS se não houver tarefas salvas.
  // Assim, ao recarregar a página com tarefas, ele não adicionará duplicatas.
  if (TaskManager.getAllTasks().length === 0) {
    console.log("Nenhuma tarefa encontrada, adicionando exemplos...");
    TaskManager.addTask(
      "Aprender HTML Semântico",
      "Estudar tags como header, footer, article, section, aside.",
      "2023-11-05",
      "high"
    );
    TaskManager.addTask(
      "Estilizar com CSS Moderno",
      "Explorar Flexbox, Grid, variáveis CSS e design responsivo com media queries.",
      "2023-11-10",
      "high"
    );
    TaskManager.addTask(
      "Dominar JavaScript Puro",
      "Focar em manipulação de DOM, event delegation, módulos ES6 e programação orientada a objetos (classes).",
      "2023-11-15",
      "high"
    );
    TaskManager.addTask(
      "Criar projeto pessoal completo",
      "Aplicar todos os conhecimentos em um projeto Full-stack simulado.",
      "2023-12-01",
      "medium"
    );
    TaskManager.addTask(
      "Fazer compras",
      "Arroz, feijão, ovos, pão de queijo, café, leite.",
      "",
      "low"
    );
    TaskManager.addTask(
      "Agendar consulta com dentista",
      "Revisão anual e limpeza.",
      "2023-10-30",
      "medium"
    );

    // Marca uma como concluída para demonstração
    const completedTaskId = TaskManager.addTask(
      "Pagar contas de outubro",
      "Água, luz, internet, aluguel.",
      "2023-10-25",
      "low"
    ).id;
    TaskManager.toggleTaskCompletion(completedTaskId, true);
  }

  // 3. Cria uma instância do UIManager e a inicializa
  uiManagerInstance = new UIManager(); // Instancia a CLASSE
  uiManagerInstance.init(); // Chama o init() na instância, que configura todos os listeners e renderiza a UI

  // 4. Preencher o ano atual no footer
  const currentYearSpan = document.getElementById("current-year");
  if (currentYearSpan) {
    currentYearSpan.textContent = new Date().getFullYear();
  }

  console.log("Aplicação inicializada com sucesso!");
}

// Garante que o DOM esteja completamente carregado antes de inicializar a aplicação
document.addEventListener("DOMContentLoaded", initializeApp);
