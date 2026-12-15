import { addGlobalEventListener } from "../../scripts/components/allComponents.js";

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
    messageWinningText.innerText = "Draw";
    popup.showModal();
  } else {
    messageWinningText.innerText = `${circleTurn ? "O" : "X"} won`;
    popup.showModal();
  };
};

function swapTurns() {
  circleTurn = !circleTurn;
};

const board = document.getElementById("board");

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