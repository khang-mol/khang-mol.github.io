//@ts-check

import { 
  addGlobalEventListener, 
  resizeWidth, 
  moveIndex 
} from "../../scripts/components/allComponents.js";

/** @type {any} */
//@ts-ignore
const Sortable = window.Sortable;



const impurityListDefault = {
  label: "",
  integral: "",
  protons: "1",
  molecularWeight: "",
  check: true,
};

const impurityList = JSON.parse(
    /** @type {string} */ (localStorage.getItem("impurityList"))
  ) || [impurityListDefault];

function saveImpurityList() {
  localStorage.setItem("impurityList", JSON.stringify(impurityList));
};



renderImpurityList();

function renderImpurityList() {
  let impurityListHTML = '';

  impurityList.forEach((impurityObject, index) => {
    const check = impurityObject.check ? "checked" : "";

    const number = index+1;

    const html = `
      <div class="container-drag">
        <div class="${index % 2 === 0 ? "container-highlight-light" : "container-highlight"}
                    js-draggable-impurities
                    draggable
                    draggable-content"
              style="padding: 8px;">
          <div>
            <input type="checkbox" name="impurity-${number}" id="impurity-${number}" class="impurity-checkbox" data-impurity-checkbox="${index}" ${check}>
            <label for="impurity-${number}">Impurity ${number}:</label>
            <label class="input-sizer">
              <input type="text" size="fit-content" id="impurity-label-${number}" class="input-resizable" placeholder="Label" value="${impurityObject.label || ""}">
              <span class="measure"></span>
            </label>
          </div>
          <div>
            <label for="impurity-integral-${number}">Integral:</label>
            <input type="number" name="impurity-integral-${number}" id="impurity-integral-${number}" min="0" value="${impurityObject.integral}" required>
          </div>
          <div>
            <label for="impurity-H-${number}">Number of protons (H):</label>
            <input type="number" name="impurity-H-${number}" id="impurity-H-${number}" value="${impurityObject.protons}" min="1" required>
          </div>
          <div>
            <label for="impurity-MW-${number}">Molecular weight:</label>
            <input type="number" name="impurity-MW-${number}" id="impurity-MW-${number}" min="0" style="width: 8rem;" value="${impurityObject.molecularWeight}" required> g/mol
          </div>
          <button class="delete-button" data-delete-button="${index}">Delete</button>
        </div>

        <div class="handle drag-handle">☰</div>
      </div>
    `;
    
    impurityListHTML += html;

    addGlobalEventListener("input", `#impurity-label-${number}`, e => {
      impurityObject.label = e.target.value;
      saveImpurityList();
    });
    addGlobalEventListener("input", `#impurity-integral-${number}`, e => {
      impurityObject.integral = e.target.value;
      saveImpurityList();
    });
    addGlobalEventListener("input", `#impurity-H-${number}`, e => {
      impurityObject.protons = e.target.value;
      saveImpurityList();
    });
    addGlobalEventListener("input", `#impurity-MW-${number}`, e => {
      impurityObject.molecularWeight = e.target.value;
      saveImpurityList();
    });
  });

  const impuritiesContainer = document.querySelector("#impurities-container");

  if (!(impuritiesContainer instanceof Element)) {
    throw new Error("impuritiesContainer not found");
  };
  
  impuritiesContainer.innerHTML = impurityListHTML;
  
  renderCheckboxes();
  renderInputLabels();
  deleteImpurity();
};


function renderCheckboxes() {
  document.querySelectorAll(".impurity-checkbox").forEach(checkbox => {
    if (!(checkbox instanceof HTMLInputElement)) {
      throw new Error("No checkboxes");
    };
      
    checkbox.addEventListener("change", () => {
      const id = Number(checkbox.dataset.impurityCheckbox);
      impurityList[id].check = checkbox.checked;
      saveImpurityList();
    });
  });
};

function renderInputLabels() {
  const container = /** @type {HTMLElement} */ (
    document.querySelector(".body-container")
  );
  
  const inputSizers = document.querySelectorAll(".input-sizer");
  inputSizers.forEach(inputSizer => {

    const input = /** @type {HTMLElement} */ (
      inputSizer.querySelector(".input-resizable")
    );

    const measure = inputSizer.querySelector(".measure");
    const maxWidth = container.clientWidth - (input.offsetLeft - container.offsetLeft + 50);
    resizeWidth(input, measure, maxWidth);
  
    input.addEventListener("input", () => {
      resizeWidth(input, measure, maxWidth);
    });
  });
};

function deleteImpurity() {
  const deleteButtons = document.querySelectorAll(".delete-button");
  deleteButtons.forEach(button => {

    if (!(button instanceof HTMLElement)) {
      throw new Error("No delete buttons");
    };
    
    button.addEventListener("click", () => {
      const index = button.dataset.deleteButton;
      impurityList.splice(index, 1);
      saveImpurityList();
      renderImpurityList();
    });
  });
};

function addImpurity() {
  impurityList.push(structuredClone(impurityListDefault));

  saveImpurityList();
  renderImpurityList();
};

addGlobalEventListener("click", "#add-impurity-button", () => {
  addImpurity();
});




function calculateVirtualMass() {
  //@ts-ignore
  let totalMass = Number(document.getElementById("total-mass").value);
  //@ts-ignore
  const productIntegral = Number(document.getElementById("product-integral").value);
  //@ts-ignore
  const productH = Number(document.getElementById("product-H").value);
  //@ts-ignore
  const productMW = Number(document.getElementById("product-MW").value);

  if (!(totalMass && productIntegral && productH && productMW)) {
    alert("Invalid numbers");
    return;
  };
  const productFraction = productIntegral/productH;

  //@ts-ignore
  const unit = document.getElementById("total-mass-select").value;
  if (unit === "g") {
    totalMass *= 1000;
  };


  let purityAcc = 0;
  let impurityAcc = 0;
  let ratio = String(productIntegral);
  
  impurityList.forEach((impurityObject, i) => {
    if (!impurityObject.check) return;

    const impurityIntegral = Number(impurityObject.integral);
    const impurityH = Number(impurityObject.protons);
    const impurityMW = Number(impurityObject.molecularWeight);

    if (!(impurityIntegral && impurityH && impurityMW)) {
      alert("Invalid numbers");
      return;
    };

    const impurityFraction = impurityIntegral / impurityH;
    
    purityAcc += impurityFraction;
    impurityAcc += impurityFraction * impurityMW;
    ratio += `:${impurityIntegral}`;
  });

  
  const purity = Math.round(productFraction / (productFraction + purityAcc) * 100);


  const productMass = (totalMass * productFraction * productMW 
    / (productFraction * productMW 
    + impurityAcc));
  
  const productMoles = Number((productMass / productMW).toPrecision(3));

  let massFactor = 1;
  if (unit === "g") {
    massFactor *= 1000;
  };
  const printedMass = (productMass / massFactor).toPrecision(3);
  let virtualMassResultHTML = `${printedMass} ${unit}, ${productMoles} mmol`;

  //@ts-ignore
  const expectedMoles = Number(document.getElementById("expected-moles").value);
  let productYield;
  if (expectedMoles) {
    productYield = Math.round((productMoles / expectedMoles) * 100);
    virtualMassResultHTML += `, ${productYield}%`;
  };

  let virtualMassHTML = `
    <div>
      <p><label for="virtual-mass__copy">Copy the short version:</label></p>
      <textarea name="virtual-mass__copy" id="virtual-mass__copy" class="js-virtual-mass__summary" cols="40" rows="2">
      </textarea>
    </div>
    <div class="tooltip">
      <button type="button" class="virtual-mass__copy-text" data-copy=".js-virtual-mass__summary"
        onmouseout="const tooltip = document.querySelector('.js-tooltiptext-virtual-mass');
                    tooltip.textContent = 'Copy to clipboard';">
        <span class="tooltiptext js-tooltiptext-virtual-mass">Copy to clipboard</span>
        <span>Copy</span>
      </button>
    </div>

    <p>The actual mass of the product can be calculated according to the following formula:</p>
    <p>
      m<sub>P</sub> =
    
      m<sub>ges</sub> &middot;
      <span class="frac">
        <span>
          <span class="frac">
            <span>I<sub>P</sub></span>
            <span class="symbol">/</span>
            <span class="bottom">H<sub>P</sub></span>
          </span>
          <span>&middot; M<sub>P</sub></span>
        </span>

        <span class="symbol">/</span>
        
        <span class="bottom">
          <span class="frac">
            <span>I<sub>P</sub></span>
            <span class="symbol">/</span>
            <span class="bottom">H<sub>P</sub></span>
          </span>
          <span>&middot; M<sub>P</sub></span>

          +

          <span class="frac">
            <span>I<sub>I1</sub></span>
            <span class="symbol">/</span>
            <span class="bottom">H<sub>I1</sub></span>
          </span>
          <span>&middot; M<sub>I1</sub></span>

          +

          ...
        </span>
      </span>
      
      =
      
      ${totalMass}&nbsp;mg &middot;
      <span class="frac">
        <span>
          <span class="frac">
            <span>${productIntegral}</span>
            <span class="symbol">/</span>
            <span class="bottom">${productH}</sub></span>
          </span>
          <span>&middot; ${productMW}&nbsp;g/mol</span>
          </span>
          
          <span class="symbol">/</span>
          
        <span class="bottom">
          <span class="frac">
            <span>${productIntegral}</span>
            <span class="symbol">/</span>
            <span class="bottom">${productH}</sub></span>
          </span>
          <span>&middot; ${productMW}&nbsp;g/mol</span>
          
          +
          
          ...
        </span>
      </span>
    </p>

    <p>= <strong>${virtualMassResultHTML}</strong></p>
  `;

  
  const extraField = document.querySelector(".js-extra-field__virtual-mass")
  if (!(extraField instanceof Element)) {
    throw new Error("No extra field");
  };
  extraField.innerHTML = virtualMassHTML;
  

  const virtualMassCopy = document.getElementById("virtual-mass__copy")
  if (!(virtualMassCopy instanceof Element)) {
    throw new Error("No virtualMassCopy");
  };
  virtualMassCopy.textContent = `
    product (${virtualMassResultHTML}), ${purity}% purity (integrals: ${ratio}).
  `.trim();

  const copyButton = document.querySelector(".virtual-mass__copy-text");
  if (!(copyButton instanceof HTMLButtonElement)) {
    throw new Error("No copyButton");
  };
  const copyButtonData = String(copyButton.dataset.copy);

  copyButton.addEventListener("click", () => {
    const targetElement = document.querySelector(copyButtonData);
    if (!(targetElement instanceof HTMLTextAreaElement)) {
      throw new Error("No targetElement");
    };
    targetElement.select(); // not really necessary
    targetElement.setSelectionRange(0, 9999); // for mobile
    navigator.clipboard.writeText(targetElement.value);

    const tooltip = document.querySelector(".js-tooltiptext-virtual-mass");
    if (!(tooltip instanceof Element)) return;
    tooltip.textContent = "Copied!";
  });
};

addGlobalEventListener("click", ".js-calculate-virtual-mass", () => {
  calculateVirtualMass();
});
addGlobalEventListener("keydown", "#virtual-mass input", e => {
  if (e.key === "Enter") {
    calculateVirtualMass();
  };
});



new Sortable(document.getElementById("impurities-container"), {
  handle: ".handle",
  animation: 150,
  ghostClass: 'ghost',
  onEnd(event) {
    moveIndex(impurityList, event.oldIndex, event.newIndex)
    saveImpurityList();
    renderImpurityList();
  }
});