// - - - tilt on cards - - - 

// wait for page to fully load , then run functions
document.addEventListener("DOMContentLoaded", () => {
  setupTiltCards();
  setupCalculator();
  setupHistoryTypewriter();
});

// creating function for tilt effect
function setupTiltCards() {
  // creating variable containing every HTML element with '.tilt-card' class
  const cards = document.querySelectorAll(".tilt-card");
  // if no cards with '.tilt-card' class , then function stops performing
  if (!cards.length) return;

  cards.forEach((card) => {
    // when mouse is inside card ...
    card.addEventListener("mousemove", (e) => {
      // creating variable of exact boundaries of card
      const rect = card.getBoundingClientRect();
      // creating variable of the mouse's x (horizontal) position subctracting card's left side
      const x = e.clientX - rect.left;
      // creating variable of the mouse's y position (vertical) subtracting card's top 
      const y = e.clientY - rect.top;

      // calculate rotation up/down
      const rotateX = ((y / rect.height) - 0.5) * 10;
      // calculate rotation left/right
      const rotateY = ((x / rect.width) - 0.5) * -10;
      // perspective = makes 3D appearance ; rotateX() = moves forward/backward ; rotateY() moves left/right; scale = adjusts size
      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
    });

    // when mouse gets off of card ...
    card.addEventListener("mouseleave", () => {
      // card returns to normal (no rotation or scaling)
      card.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg) scale(1)";
    });
  });
}


// - - - calculator - - -

// creating function for calculator 
function setupCalculator() {
  // creating function for main display (curent numbers)
  const currentDisplay = document.getElementById("current-operation");
  // creating function for smaller display (previous numbers)
  const previousDisplay = document.getElementById("previous-operation");

  // if not on calc page then stop
  if (!currentDisplay || !previousDisplay) return;

  // creating variable of all buttons 
  const buttons = document.querySelectorAll(".calculator-buttons .btn");
  // creating variable of all elements with id: history-list 
  const historyList = document.getElementById("history-list");
  // creating variable of no calculations yet message
  const historyEmptyMessage = document.querySelector(".history-empty-message");

  //setting initial states:
  // current number being typed
  let currentOperand = "0";
  // the number entered before operator
  let previousOperand = "";
  // the operator
  let currentOperator = null;
  // the stored value using the memory keys
  let memoryValue = 0;
  // becomes true after "=" so next number resets
  let justComputed = false;

  // creating function to update calc displaycon
  function updateDisplay() {
    // updates display to show current number typed
    currentDisplay.textContent = currentOperand;
    // checks if operator has been selected or number has been stored
    if (currentOperator && previousOperand !== "") {
      // updates top line of calc display (previous operators)
      previousDisplay.textContent = `${previousOperand} ${displayOperator(currentOperator)}`;
    } else {
      // clears smaller line
      previousDisplay.textContent = "";
    }
  }

  // function to clear once user presses 'C'
  function clearAll() {
    currentOperand = "0";
    previousOperand = "";
    currentOperator = null;
    justComputed = false;
    updateDisplay();
  }

  // function to delete last digit
  function deleteLast() {
    if (justComputed) {
      // if last action was a computation, del acts as a full reset
      clearAll();
      return;
    }
    //if number's length is 1 digit -> del makes it 0; if number is 0 -> del makes it 0
    if (currentOperand.length <= 1 || currentOperand === "0") {
      currentOperand = "0";
    } else {
      // number has more than 1 digit -> del removes last character
      currentOperand = currentOperand.slice(0, -1);
    }
    // updates new display value
    updateDisplay();
  }

  function appendNumber(number) {
    // resets back to 0 after error message
    if (currentOperand === "No." || currentOperand === "Error") {
      currentOperand = "0";
    }

    if (justComputed) {
      // typing new number starts fresh after '='; not stick to same result
      currentOperand = number;
      justComputed = false;
      updateDisplay();
      return;
    }

    // if display is 0, number typed will replace that 0; if number is 0 then a decimal will follow after the 0
    if (currentOperand === "0" && number !== ".") {
      currentOperand = number;
    } else {
      // typed numbers will append the new typed number
      currentOperand += number;
    }
    updateDisplay();
  }

  // after an operation, pressing '.' will follow 0
  function addDecimal() {
    if (justComputed) {
      currentOperand = "0.";
      justComputed = false;
      updateDisplay();
      return;
    }

    // prevents multiple decimals
    if (!currentOperand.includes(".")) {
      currentOperand += ".";
      updateDisplay();
    }
  }

  function chooseOperator(operator) {
    // ignores if received error message
    if (currentOperand === "No." || currentOperand === "Error") return;

    // handles chain operations
    if (previousOperand !== "" && currentOperator && !justComputed) {
      compute();
    }

    // saves number typed and remembers operator
    previousOperand = currentOperand;
    currentOperand = "0";
    currentOperator = operator;
    justComputed = false;
    updateDisplay();
  }

  // converts code operators to math symbols
  function displayOperator(op) {
    switch (op) {
      case "/":
        return "÷";
      case "*":
        return "×";
      case "-":
        return "−";
      case "+":
        return "+";
      default:
        return op;
    }
  }

  function compute() {
    // if theres no previous number/operator then nothing to perform
    if (previousOperand === "" || currentOperator === null) return;

    // converts stored strings to real numbers
    const prev = parseFloat(previousOperand);
    const current = parseFloat(currentOperand);

    // if neither is a valid number, nothing is performed
    if (isNaN(prev) || isNaN(current)) return;

    // created variable to store answer
    let result;

    // division by 0 check :
    if (currentOperator === "/" && current === 0) {
      currentOperand = "No.";
      previousOperand = "";
      currentOperator = null;
      justComputed = true;
      updateDisplay();
      return;
    }

    // operator chosen and the action resulting in chosen operator
    switch (currentOperator) {
      case "+":
        result = prev + current;
        break;
      case "-":
        result = prev - current;
        break;
      case "*":
        result = prev * current;
        break;
      case "/":
        result = prev / current;
        break;
      default:
        return;
    }

    // keeps up to 10 decimals
    result = +result.toFixed(10);

    // adds to history list
    addToHistory(prev, currentOperator, current, result);

    currentOperand = result.toString();
    previousOperand = "";
    currentOperator = null;
    justComputed = true;
    updateDisplay();
  }

  // function created for percents
  function handlePercent() {
    // converts to number
    const value = parseFloat(currentOperand);
    // if not a valid number, no action performed
    if (isNaN(value)) return;
    // divide by 100 and convert back to string (%)
    currentOperand = (value / 100).toString();
    updateDisplay();
  }

  // created function for memory button actions
  function handleMemory(action) {
    const value = parseFloat(currentOperand);
    switch (action) {
      // sets memoryValue = 0 (clears memory)
      case "mc":
        memoryValue = 0;
        break;
      // puts stores memory value back to display 
      case "mr":
        currentOperand = memoryValue.toString();
        justComputed = false;
        break;
      // adds current display number to memory
      case "m+":
        if (!isNaN(value)) memoryValue += value;
        break;
      // subtracts current display number from memory
      case "m-":
        if (!isNaN(value)) memoryValue -= value;
        break;
    }
    updateDisplay();
  }

  // created function for history list 
  function addToHistory(prev, operator, current, result) {
    // if no <ul id="history-list"> then no action performed
    if (!historyList) return;

    // hides history empty message
    if (historyEmptyMessage) {
      historyEmptyMessage.style.display = "none";
    }

    // creates new listed item in history list
    const li = document.createElement("li");

    // creates span to hold expression
    const expressionSpan = document.createElement("span");
    // adds class history-expression so able to be styled
    expressionSpan.classList.add("history-expression");
    // fills with texts of previous operations
    expressionSpan.textContent = `${prev} ${displayOperator(operator)} ${current} =`;

    // creates span to hold result
    const resultSpan = document.createElement("span");
    // adds class history-result so able to be styles 
    resultSpan.classList.add("history-result");
    // fills with result text
    resultSpan.textContent = result;

    // puts spans inside the li
    li.appendChild(expressionSpan);
    li.appendChild(resultSpan);

    // clicking a history item recalls the result
    li.addEventListener("click", () => {
      // puts result back on calculator screen
      currentOperand = result.toString();
      // clears any previous number/operator
      previousOperand = "";
      currentOperator = null;
      justComputed = true;
      updateDisplay();
    });

    // adds new li on top of list (our most recent calculation)
    historyList.prepend(li);
  }

  function handleButtonClick(button) {
    const number = button.getAttribute("data-number");
    const operator = button.getAttribute("data-operator");
    const action = button.getAttribute("data-action");
    const memoryAction = button.getAttribute("data-memory");

    // if number is not null , appendNumber function performs
    if (number !== null) {
      appendNumber(number);
      return;
    }

    // if operator is not null , chooseOperator function performs
    if (operator !== null) {
      chooseOperator(operator);
      return;
    }

    // if there's data-memory value , handleMemory function performs
    if (memoryAction) {
      handleMemory(memoryAction);
      return;
    }

    // if button has no data-action , nothing performed
    if (!action) return;

    // if button has data-action , then run function
    switch (action) {
      case "clear":
        clearAll();
        break;
      case "delete":
        deleteLast();
        break;
      case "decimal":
        addDecimal();
        break;
      case "equals":
        compute();
        break;
      case "percent":
        handlePercent();
        break;
    }
  }

  // for each button , run handleButtonClick function once clicked
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => handleButtonClick(btn));
  });

  // keyboard support
  window.addEventListener("keydown", (e) => {
    const key = e.key;

    // if user presses any number key , run appendNumber
    if (key >= "0" && key <= "9") {
      appendNumber(key);
      return;
    }

    // if user presses '.', run addDecimal
    if (key === ".") {
      addDecimal();
      return;
    }

    // if user presses an operator , run chooseOperator
    if (key === "+" || key === "-" || key === "*" || key === "/") {
      chooseOperator(key);
      return;
    }

    // if user presses Enter or = , run compute()
    if (key === "Enter" || key === "=") {
      // allows only custom code to run
      e.preventDefault();
      compute();
      return;
    }

    // if user presses Backspace , run deleteLast
    if (key === "Backspace") {
      deleteLast();
      return;
    }

    // if user presses Escape , run clearAll
      if (key === "Escape") {
      clearAll();
      return;
    }

    // if user presses % , run handlePercent
    if (key === "%") {
      handlePercent();
      return;
    }
  });

  updateDisplay();
}


// - - - typewriter effect - - - 

// create function for typewriter animation
function setupHistoryTypewriter() {
  // create variable of all elements with '.history-card' class
  const historyCards = document.querySelectorAll(".history-card");

  // if we're not on the history page , nothing performed
  if (!historyCards.length) return;

  // loop through each card
  historyCards.forEach((card) => {
    // create variables for different elements inside card
    const bodyEl = card.querySelector(".history-card-body");
    const deviceEl = card.querySelector(".history-device");
    const yearEl = card.querySelector(".history-year");

    // if element missing , skip card
    if (!bodyEl || !deviceEl || !yearEl) return;

    // create variables with original text
    const deviceText = deviceEl.textContent.trim();
    const yearText = yearEl.textContent.trim();

    // store text in dataset
    deviceEl.dataset.fullText = deviceText;
    yearEl.dataset.fullText = yearText;

    // lock body height so row doesn't jump when typing 
    const fullHeight = bodyEl.scrollHeight;
    bodyEl.style.height = fullHeight + "px";

    // runs when mouse enters card
    card.addEventListener("mouseenter", () => {
      // prevents overlap with animation
      if (card.dataset.typing === "true") return;
      card.dataset.typing = "true";

      // create variables with full original text dataset
      const fullDevice = deviceEl.dataset.fullText;
      const fullYear = yearEl.dataset.fullText;

      // clears current text
      deviceEl.textContent = "";
      yearEl.textContent = "";

      // set up counters
      let i = 0;
      let j = 0;

      // create variables for type speed
      const deviceSpeed = 120;
      const yearSpeed = 100;

      function typeDevice() {
        // if i is less than or equal to the total number of characters
        if (i <= fullDevice.length) {
          // show slices of text from character 0 up to character i
          deviceEl.textContent = fullDevice.slice(0, i);
          // moves to next character by 1
          i++;
          setTimeout(typeDevice, deviceSpeed);
        } else {
          // delay before year starts typing
          setTimeout(typeYear, 300);
        }
      }

      function typeYear() {
        if (j <= fullYear.length) {
          yearEl.textContent = fullYear.slice(0, j);
          // moves to next number by 1
          j++;
          setTimeout(typeYear, yearSpeed);
        } else {
          // allows for typing to occur again next time user hovers over
          card.dataset.typing = "false";
        }
      }

      typeDevice();
    });
  });
}