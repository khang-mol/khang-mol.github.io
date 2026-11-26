import { addGlobalEventListener } from "../../scripts/components/allComponents.js";

const popup = document.getElementById("modal--message_winning");
// popup.showModal();


const modalButton = document.getElementById("temp-modal-button");
modalButton.addEventListener("click", () => {
  popup.showModal();
});

addGlobalEventListener("click", "#restart-button", () => {
  popup.close();
});