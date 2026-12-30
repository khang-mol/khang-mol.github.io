import { renderHeader } from "./header.js";
import { styleCodeblock } from "./styling.js";

renderHeader();
styleCodeblock();

/**
 * Wrapper function for simpler eventListeners.
 * @param {string} type click, keydown...
 * @param {string} selector classname, idname,...
 * @param {arrayCallback} callback Callback function.
 * @param {Document} parent Object from class Document, default: 'document'.
 */
export function addGlobalEventListener(type, selector, callback, parent = document) {
  parent.addEventListener(type, e => {
    if (e.target.matches(selector)) {
      callback(e);
    };
  });
};

/**
 * The size of the input field you type in increases/decreases with its content until a maximum is reached. Still with minor bugs.
 * @param {HTMLElement} input - Input with text
 * @param {Element | null} measure - Size of the input text.
 * @param {number} maxWidth - Maximum width of the input field.
 */
export function resizeWidth(input, measure, maxWidth) {
  const style = getComputedStyle(input);
  measure.style.font = style.font;
  measure.textContent = input.value || input.placeholder || " ";
  
  input.style.width = Math.min((measure.offsetWidth + 20), maxWidth) + "px";
};


/**
 * After providing an array as the first argument, the value at index i is switched with the value at index j.
 * @param {object} array - The array you want to switch the indeces of.
 * @param {number} i - Index 1.
 * @param {number} j - Index 2.
 */
export function switchIndeces(array, i, j) {
  [array[i], array[j]] = [array[j], array[i]];
};


/**
 * Takes array entry at index "oldIndex" and moves it to "newIndex".
 * Example:
 * const items = ["a", "b", "c", "d"];
 * moveIndex(items, 1, 3);
 * console.log(items); // ["a", "c", "d", "b"];
 * @param {object} array - The array you want to move the index of.
 * @param {number} oldIndex - Old index.
 * @param {number} newIndex - New index.
 */
export function moveIndex(array, oldIndex, newIndex) {
  const [item] = array.splice(oldIndex, 1);
  array.splice(newIndex, 0, item);
};


/**
 * Takes dirty string and strips it of unsanitary html. Requires the dompurify library e.g.: https://cdnjs.cloudflare.com/ajax/libs/dompurify/3.5.2/purify.min.js.
 * @param {string} input - User input as string.
 * @returns {string}
 */
export function cleanHTML(input) {
  return DOMPurify.sanitize(input, { USE_PROFILES: { html: true } }, { RETURN_TRUSTED_TYPE: true });
};