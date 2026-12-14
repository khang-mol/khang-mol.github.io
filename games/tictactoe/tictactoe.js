import { addGlobalEventListener } from "../../scripts/components/allComponents.js";

const CIRCLE_CLASS = "circle";
const X_CLASS = "x";
let circleTurn;

const cellElements = document.querySelectorAll('[data-cell]');

function startGame() {
  circleTurn = false;
  cellElements.forEach(cell => {
    cell.addEventListener("click", handleClick, { once: true });
  });
  setBoardHoverClass();
};


function handleClick(e) {
  const cell = e.target;
  const currentClass = circleTurn ? CIRCLE_CLASS : X_CLASS;
  placeMark(cell, currentClass);
  // place mark
  // check for win
  // check for draw
  swapTurns();
  setBoardHoverClass();
};

function placeMark(cell, currentClass) {
  cell.classList.add(currentClass);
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

const modalButton = document.getElementById("temp-modal-button");
modalButton.addEventListener("click", () => {
  popup.showModal();
});

addGlobalEventListener("click", "#restart-button", () => {
  popup.close();
});


startGame();