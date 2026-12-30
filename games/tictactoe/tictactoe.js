import { addGlobalEventListener, cleanHTML } from "../../scripts/components/allComponents.js";

// const sanitizer = trustedTypes.createPolicy

// window.trustedTypes.createPolicy("default", {
//   createHTML(value) {
//     console.log("Please refactor this code.");
//     return sanitize(value);
//   },
// });

const defaultScore = {
  playerX: {
    label: "X",
    quantity: 0,
  },
  playerCircle: {
    label: "O",
    quantity: 0,
  },
  draw: {
    label: "Draw",
    quantity: 0,
  },
};


let scoreList;

(function loadTTTscoreListTwoPlayer() {
  scoreList = JSON.parse(localStorage.getItem('TTTscoreListTwoPlayer')) || defaultScore;
})();

function saveTTTscoreListTwoPlayer() {
  localStorage.setItem('TTTscoreListTwoPlayer', JSON.stringify(scoreList));
};

// barebones game mostly by Kyle from "Web Dev Simplified"

const CIRCLE_CLASS = "circle";
const X_CLASS = "x";
const WINNING_COMBINATIONS = [
  [0,1,2],
  [3,4,5],
  [6,7,8],
  [0,3,6],
  [1,4,7],
  [2,5,8],
  [0,4,8],
  [2,4,6]
];
let circleTurn;

const cellElements = document.querySelectorAll('[data-cell]');

function startGame() {
  circleTurn = false;
  cellElements.forEach(cell => {
    cell.classList.remove(CIRCLE_CLASS);
    cell.classList.remove(X_CLASS);
    cell.removeEventListener("click", handleClick);
    cell.addEventListener("click", handleClick, { once: true });
  });
  setBoardHoverClass();
};


function handleClick(e) {
  const cell = e.target;
  const currentClass = circleTurn ? CIRCLE_CLASS : X_CLASS;
  placeMark(cell, currentClass);

  let isDrawFlag;
  if (checkWin(currentClass)) {
    isDrawFlag = false;
    endGame(isDrawFlag)

  } else if (isDraw()) {
    isDrawFlag = true;
    endGame(isDrawFlag);

  } else {
    swapTurns();
    setBoardHoverClass();
  };
};

function placeMark(cell, currentClass) {
  cell.classList.add(currentClass);
};

function checkWin(currentClass) {
  return WINNING_COMBINATIONS.some(combination => {
    return combination.every(index => {
      return cellElements[index].classList.contains(currentClass);
    });
  });
};

function isDraw() {
  return [...cellElements].every(cell => {
    return cell.classList.contains(X_CLASS) || cell.classList.contains(CIRCLE_CLASS);
  })
};

const messageWinningText = document.getElementById("message-winning-text");

function endGame(draw) {
  if (draw) {
    scoreList.draw.quantity++;
    messageWinningText.innerText = "Draw";
  } else if (circleTurn) {
    scoreList.playerCircle.quantity++;
    messageWinningText.innerText = "O won";
  } else {
    scoreList.playerX.quantity++;
    messageWinningText.innerText = "X won";
  };

  renderScore();
  saveTTTscoreListTwoPlayer();
  popup.showModal();
  return;
};

function swapTurns() {
  circleTurn = !circleTurn;
};

const board = document.getElementById("board");

/**
 * When hovering over the TicTacToe board, the current player gets a preview of the current symbol at each field.
 * @returns {void}
 */
function setBoardHoverClass() {
  board.classList.remove(CIRCLE_CLASS);
  board.classList.remove(X_CLASS);
  if (circleTurn) {
    board.classList.add(CIRCLE_CLASS);
  } else {
    board.classList.add(X_CLASS);
  };

  return;
};


const score = document.getElementById("score");

/**
 * Renders the score one the page for each outcome: X wins, O wins, draw.
 */
function renderScore() {
  let scoreHTML = '';

  Object.entries(scoreList).forEach(scoreArray => {
    const { label, quantity } = scoreArray[1];
    const html = `
      <div>${label}: ${quantity}</div>
    `;
    scoreHTML += html;
  });

  score.innerHTML = cleanHTML(scoreHTML);
};

addGlobalEventListener("click", ".js-button-reset-score", () => {
  scoreList = defaultScore;
  renderScore();
  saveTTTscoreListTwoPlayer();
});


const popup = document.getElementById("modal--message_winning");

// const modalButton = document.getElementById("temp-modal-button");
// modalButton.addEventListener("click", () => {
//   popup.showModal();
// });

addGlobalEventListener("click", "#restart-button", () => {
  startGame();
  popup.close();
});


startGame();
renderScore();

// console.log(DOMPurify.sanitize('<img src="x" onerror="alert(\'XSS\')"><b>Hello World</b>'));