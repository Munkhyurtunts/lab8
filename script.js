(function () {
  "use strict";

  const CONFIG = {
    GAME_STATES: {
      IDLE: "idle",
      PLAYING: "playing",
      WON: "won",
      LOST: "lost",
    },
    MAX_INCORRECT_GUESSES: 6,
    SVG_NAMESPACE: "http://www.w3.org/2000/svg",
    STROKE_COLOR: "#4338ca",
    STROKE_WIDTH: "3",
  };

  const GAME_DATA = {
    questions: [
      "Biggest Mammal?",
      "Fastest vehicle?",
      "Largest ocean?",
      "Longest river?",
      "Highest mountain?",
    ],
    answers: ["WHALE", "JET", "PACIFIC OCEAN", "AMAZON RIVER", "EVEREST"],
    messages: {
      won: "You Won! 🎉",
      lost: (answer) => `You Lost! The answer was: ${answer}`,
    },
  };

  const BODY_PARTS = [
    { type: "circle", attrs: { cx: "150", cy: "70", r: "20" } },
    { type: "line", attrs: { x1: "150", y1: "90", x2: "150", y2: "160" } },
    { type: "line", attrs: { x1: "150", y1: "110", x2: "120", y2: "130" } },
    { type: "line", attrs: { x1: "150", y1: "110", x2: "180", y2: "130" } },
    { type: "line", attrs: { x1: "150", y1: "160", x2: "120", y2: "200" } },
    { type: "line", attrs: { x1: "150", y1: "160", x2: "180", y2: "200" } },
  ];

  // ==================== GAME STATE ====================
  const gameState = {
    state: CONFIG.GAME_STATES.IDLE,
    currentQuestion: "",
    currentAnswer: "",
    guessedLetters: new Set(),
    incorrectGuesses: 0,
  };

  // ==================== DOM ELEMENTS ====================
  const elements = {
    startScreen: null,
    startButton: null,
    gameContent: null,
    questionDisplay: null,
    answerDisplay: null,
    letterButtonsContainer: null,
    resultMessage: null,
    restartButton: null,
    bodyPartsGroup: null,
  };

  const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

  // ==================== UTILITY FUNCTIONS ====================
  const utils = {
    getRandomIndex: (array) => Math.floor(Math.random() * array.length),

    createSVGElement: (type, attributes = {}) => {
      const element = document.createElementNS(CONFIG.SVG_NAMESPACE, type);
      Object.entries(attributes).forEach(([key, value]) => {
        element.setAttribute(key, value);
      });
      return element;
    },

    toggleVisibility: (element, show) => {
      if (!element) return;
      element.classList.toggle("hidden", !show);
    },

    validateGameData: () => {
      if (
        !GAME_DATA.questions.length ||
        GAME_DATA.questions.length !== GAME_DATA.answers.length
      ) {
        console.error("Invalid game data");
        return false;
      }
      return true;
    },
  };

  // ==================== GAME LOGIC ====================
  const gameLogic = {
    initialize: () => {
      if (!utils.validateGameData()) return;

      const randomIndex = utils.getRandomIndex(GAME_DATA.questions);
      gameState.currentQuestion = GAME_DATA.questions[randomIndex];
      gameState.currentAnswer = GAME_DATA.answers[randomIndex].toUpperCase();
      gameState.guessedLetters.clear();
      gameState.incorrectGuesses = 0;
      gameState.state = CONFIG.GAME_STATES.PLAYING;
    },

    isLetterInAnswer: (letter) => {
      return gameState.currentAnswer.includes(letter);
    },

    isGameWon: () => {
      const answerLetters = gameState.currentAnswer
        .split("")
        .filter((char) => char !== " ");
      return answerLetters.every((char) => gameState.guessedLetters.has(char));
    },

    isGameLost: () => {
      return gameState.incorrectGuesses >= CONFIG.MAX_INCORRECT_GUESSES;
    },

    processGuess: (letter) => {
      if (
        gameState.state !== CONFIG.GAME_STATES.PLAYING ||
        gameState.guessedLetters.has(letter)
      ) {
        return false;
      }

      gameState.guessedLetters.add(letter);

      if (!gameLogic.isLetterInAnswer(letter)) {
        gameState.incorrectGuesses++;
        if (gameLogic.isGameLost()) {
          gameState.state = CONFIG.GAME_STATES.LOST;
        }
      } else if (gameLogic.isGameWon()) {
        gameState.state = CONFIG.GAME_STATES.WON;
      }

      return true;
    },
  };

  // ==================== USER INTERFACE ====================
  const ui = {
    initializeElements: () => {
      elements.startScreen = document.getElementById("start-screen");
      elements.startButton = document.getElementById("start-button");
      elements.gameContent = document.getElementById("game-content");
      elements.questionDisplay = document.getElementById("question-display");
      elements.answerDisplay = document.getElementById("answer-display");
      elements.letterButtonsContainer =
        document.getElementById("letter-buttons");
      elements.resultMessage = document.getElementById("result-message");
      elements.restartButton = document.getElementById("restart-button");
      elements.bodyPartsGroup = document.getElementById("body-parts");

      // Validate DOM elements exist
      const missingElements = Object.entries(elements).filter(
        ([_, element]) => !element
      );
      if (missingElements.length > 0) {
        console.error("DOM elements not found:", missingElements);
        return false;
      }
      return true;
    },

    showStartScreen: () => {
      utils.toggleVisibility(elements.startScreen, true);
      utils.toggleVisibility(elements.gameContent, false);
    },

    showGameScreen: () => {
      utils.toggleVisibility(elements.startScreen, false);
      utils.toggleVisibility(elements.gameContent, true);
      utils.toggleVisibility(elements.resultMessage, false);
      utils.toggleVisibility(elements.restartButton, false);
    },

    updateQuestion: () => {
      if (elements.questionDisplay) {
        elements.questionDisplay.textContent = gameState.currentQuestion;
      }
    },

    updateAnswerDisplay: () => {
      if (!elements.answerDisplay) return;

      const display = gameState.currentAnswer
        .split("")
        .map((char) => {
          if (char === " ") return " ";
          return gameState.guessedLetters.has(char) ? char : "_";
        })
        .join(" ");

      elements.answerDisplay.textContent = display;
    },

    createLetterButton: (letter) => {
      const button = document.createElement("button");
      button.className = "letter-button";
      button.textContent = letter;
      button.setAttribute("aria-label", `Select letter ${letter}`);
      button.setAttribute("type", "button");

      const isGuessed = gameState.guessedLetters.has(letter);
      const isDisabled = gameState.state !== CONFIG.GAME_STATES.PLAYING;

      if (isGuessed) {
        button.classList.add("guessed");
        button.disabled = true;
      }

      if (isDisabled) {
        button.disabled = true;
      } else {
        button.addEventListener("click", () =>
          handlers.handleLetterClick(letter)
        );
      }

      return button;
    },

    renderLetterButtons: () => {
      if (!elements.letterButtonsContainer) return;

      elements.letterButtonsContainer.innerHTML = "";
      const fragment = document.createDocumentFragment();

      ALPHABET.forEach((letter) => {
        fragment.appendChild(ui.createLetterButton(letter));
      });

      elements.letterButtonsContainer.appendChild(fragment);
    },

    drawBodyPart: (partIndex) => {
      if (!elements.bodyPartsGroup || partIndex >= BODY_PARTS.length) return;

      const part = BODY_PARTS[partIndex];
      const element = utils.createSVGElement(part.type, {
        ...part.attrs,
        stroke: CONFIG.STROKE_COLOR,
        "stroke-width": CONFIG.STROKE_WIDTH,
        fill: part.type === "circle" ? "none" : undefined,
      });

      elements.bodyPartsGroup.appendChild(element);
    },

    renderGallows: () => {
      if (!elements.bodyPartsGroup) return;

      elements.bodyPartsGroup.innerHTML = "";

      for (let i = 0; i < gameState.incorrectGuesses; i++) {
        ui.drawBodyPart(i);
      }
    },

    showResult: (won) => {
      if (!elements.resultMessage || !elements.restartButton) return;

      utils.toggleVisibility(elements.resultMessage, true);
      utils.toggleVisibility(elements.restartButton, true);

      if (won) {
        elements.resultMessage.textContent = GAME_DATA.messages.won;
        elements.resultMessage.className = "result-message won";
      } else {
        elements.resultMessage.textContent = GAME_DATA.messages.lost(
          gameState.currentAnswer
        );
        elements.resultMessage.className = "result-message lost";
      }
    },

    resetUI: () => {
      ui.showGameScreen();
      ui.updateQuestion();
      ui.updateAnswerDisplay();
      ui.renderLetterButtons();
      ui.renderGallows();
    },
  };

  // ==================== EVENT HANDLERS ====================
  const handlers = {
    handleStartGame: () => {
      gameLogic.initialize();
      ui.resetUI();
    },

    handleLetterClick: (letter) => {
      const wasProcessed = gameLogic.processGuess(letter);

      if (!wasProcessed) return;

      ui.updateAnswerDisplay();
      ui.renderLetterButtons();
      ui.renderGallows();

      if (gameState.state === CONFIG.GAME_STATES.WON) {
        ui.showResult(true);
      } else if (gameState.state === CONFIG.GAME_STATES.LOST) {
        ui.showResult(false);
      }
    },
  };

  // ==================== INITIALIZATION ====================
  const init = () => {
    if (!ui.initializeElements()) {
      console.error("Failed to initialize game");
      return;
    }

    if (elements.startButton) {
      elements.startButton.addEventListener("click", handlers.handleStartGame);
    }

    if (elements.restartButton) {
      elements.restartButton.addEventListener(
        "click",
        handlers.handleStartGame
      );
    }

    // Keyboard support
    document.addEventListener("keydown", (event) => {
      if (gameState.state !== CONFIG.GAME_STATES.PLAYING) return;

      const key = event.key.toUpperCase();
      if (ALPHABET.includes(key) && !gameState.guessedLetters.has(key)) {
        handlers.handleLetterClick(key);
      }
    });
  };

  // Initialize when DOM is ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
