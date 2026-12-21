//global parameters
const CANVAS = document.getElementById("gameboard");
const CTX = CANVAS?.getContext("2d");
const CANVAS_SIZE = CANVAS?.width;
const TOTAL_SLOT = 10;
const TILE_SIZE = CANVAS_SIZE / TOTAL_SLOT;
let globalSnake = [{ x: 3, y: 1 }];
let isGaming = false;
let isStop = false;
let isWin = false;
let isWating = false;
let refreshRate = 300;
let latestRefreshRate = 300;
let gameInterval = null;
let currentDirection = "RIGHT";
let presetDirection = "RIGHT";
let foodPosition = null;
let isOpenPanel = false;
let selectedIndex = 0;

async function delay(ms) {
  return new Promise((resolve, reject) => {
    setTimeout(resolve, ms);
  });
}

function drawMap() {
  if (!CANVAS) {
    console.log("canvas is not found!");
    return;
  }

  CTX.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
  CTX.fillStyle = "#54657eff";
  CTX.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
}

function testRemove() {
  if (!CANVAS) {
    console.log("canvas is not found!");
    return;
  }

  CTX.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
}

function drawSnake() {
  if (!CANVAS) {
    console.log("canvas is not found!");
    return;
  }

  const snake = [
    { x: 10, y: 10 }, // Head
    { x: 9, y: 10 }, // Body
    { x: 8, y: 10 }, // Body
    { x: 8, y: 11 }, // Tail (bent downward so you can test corners)
  ];

  globalSnake.forEach((segment, index) => {
    CTX.fillStyle = index === 0 ? "#de4a5bff" : "#22c55e";
    // if (index === 0) CTX.fillStyle = index === 0 ? "#4ade80" : "#22c55e";

    const pixelX = TILE_SIZE * segment.x;
    const pixelY = TILE_SIZE * segment.y;

    CTX.fillRect(pixelX + 1, pixelY + 1, TILE_SIZE - 2, TILE_SIZE - 2);

    // console.log(segment.x, segment.y);
  });
}

//function start
function newFood() {
  const emptySlot = [];

  for (let x = 0; x < TOTAL_SLOT; x++) {
    for (let y = 0; y < TOTAL_SLOT; y++) {
      const isTaken = globalSnake.some(
        (segment) => segment.x == x && segment.y == y,
      );

      if (!isTaken) emptySlot.push({ x, y });
    }
  }

  if (emptySlot.length === 0) {
    return null;
  }

  const food = emptySlot[Math.floor(Math.random() * emptySlot.length)];
  foodPosition = food;
  return food;
}

function drawFood() {
  if (!foodPosition) {
    isWin = true;
    return;
  }

  const FOOD_FRAME = 7;
  const FOOD_FILLING = TILE_SIZE - FOOD_FRAME * 2;
  const foodX = foodPosition.x * TILE_SIZE;
  const foodY = foodPosition.y * TILE_SIZE;
  //Draw food frame
  CTX.fillStyle = "#c5c5c5ff";
  CTX.fillRect(foodX, foodY, FOOD_FRAME, TILE_SIZE);
  CTX.fillRect(foodX + TILE_SIZE - FOOD_FRAME, foodY, FOOD_FRAME, TILE_SIZE);
  CTX.fillRect(foodX, foodY, TILE_SIZE, FOOD_FRAME);
  CTX.fillRect(foodX, foodY + TILE_SIZE - FOOD_FRAME, TILE_SIZE, FOOD_FRAME);

  //Draw food filling
  CTX.fillStyle = "#fff";
  CTX.fillRect(
    foodX + FOOD_FRAME,
    foodY + FOOD_FRAME,
    FOOD_FILLING,
    FOOD_FILLING,
  );
}

function move() {
  const head = { ...globalSnake[0] };
  switch (presetDirection) {
    case "UP":
      head.y--;
      break;
    case "DOWN":
      head.y++;
      break;
    case "LEFT":
      head.x--;
      break;
    case "RIGHT":
      head.x++;
      break;
  }

  currentDirection = presetDirection;
  globalSnake.unshift(head);
}

function isEating() {
  const head = globalSnake[0];

  if (head.x === foodPosition.x && head.y === foodPosition.y) {
    updateRefreshRate();

    clearInterval(gameInterval);
    gameInterval = setInterval(gameControl, latestRefreshRate);

    foodPosition = newFood();
  } else {
    // console.log("before pop:", globalSnake);
    globalSnake.pop();
    // console.log("after pop:", globalSnake);
  }

  drawMap();
  drawFood();
}

async function gameControl() {
  if (!isGaming) return;

  await forgiveness();
  move();
  collisionChecking();

  if (!isGaming) return;

  isEating();
  drawSnake();
}

function startGame() {
  isGaming = true;

  newFood();
  gameInterval = setInterval(() => {
    gameControl();
  }, refreshRate);
}

function keyPressHandler(event) {
  if (isOpenPanel) {
    controlHandler(event);
    return;
  }

  if (isWating) {
    console.log("Please wait...");
    return;
  }

  let toStart = false;

  switch (event.code) {
    case "ArrowUp":
    case "KeyW":
      if (globalSnake.length < 2) {
        presetDirection = "UP";
        break;
      }

      if (currentDirection === "DOWN") {
        presetDirection = "DOWN";
      } else {
        presetDirection = "UP";
      }

      event.preventDefault();
      toStart = true;
      break;

    case "ArrowDown":
    case "KeyS":
      if (globalSnake.length < 2) {
        presetDirection = "DOWN";
        break;
      }

      if (currentDirection === "UP") {
        presetDirection = "UP";
      } else {
        presetDirection = "DOWN";
      }

      event.preventDefault();
      toStart = true;
      break;

    case "ArrowLeft":
    case "KeyA":
      if (globalSnake.length < 2) {
        presetDirection = "LEFT";
        break;
      }

      if (currentDirection === "RIGHT") {
        presetDirection = "RIGHT";
      } else {
        presetDirection = "LEFT";
      }

      event.preventDefault();
      toStart = true;
      // Move left
      break;

    case "ArrowRight":
    case "KeyD":
      if (globalSnake.length < 2) {
        presetDirection = "RIGHT";
        break;
      }

      if (currentDirection === "LEFT") {
        presetDirection = "LEFT";
      } else {
        presetDirection = "RIGHT";
      }

      event.preventDefault();
      toStart = true;
      // Move right
      break;

    case "Escape":
    case "Space":
      if (event.repeat) break;

      event.preventDefault();

      toStart = true;
      if (!isGaming) {
        break;
      }

      if (!isStop) {
        isStop = true;
        pauseGame();
      } else if (isWating) {
        console.log("Please wait...");
      } else {
        resumeGame();
      }

      // Pause or restart
      break;
  }

  if (!toStart) return;
  if (!isGaming) {
    isGaming = true;
    startGame();
    return;
  }
}

function pauseGame() {
  console.log("Game Stop!");

  clearInterval(gameInterval);
  gameInterval = null;

  //show the control panel
  toggleControlPanel();
}

async function resumeGame() {
  if (!isGaming) return;

  isWating = true;
  toggleControlPanel();

  await delay(3000);

  console.log("Game Resume!");
  isStop = false;
  isWating = false;
  gameInterval = setInterval(() => {
    gameControl();
  }, refreshRate);
}

async function forgiveness() {
  const head = globalSnake[0];
  let isDangerous = false;

  globalSnake.some((segment, index) => {
    if (index === 0) return false;
    if (
      (segment.x === head.x + 1 &&
        segment.y === head.y &&
        presetDirection === "RIGHT") ||
      (segment.x === head.x - 1 &&
        segment.y === head.y &&
        presetDirection === "LEFT") ||
      (segment.x === head.x &&
        segment.y === head.y + 1 &&
        presetDirection === "DOWN") ||
      (segment.x === head.x - 1 &&
        segment.y === head.y - 1 &&
        presetDirection === "UP")
    ) {
      console.log("Dangerous!");
      isDangerous = true;
      return true;
    }
  });

  if (
    (head.x === 0 && presetDirection === "LEFT") ||
    (head.x === TOTAL_SLOT - 1 && presetDirection === "RIGHT") ||
    (head.y === 0 && presetDirection === "UP") ||
    (head.y === TOTAL_SLOT - 1 && presetDirection === "DOWN") ||
    isDangerous
  ) {
    console.log("Dangerous!");

    clearInterval(gameInterval);

    await delay(700);

    gameInterval = setInterval(gameControl, latestRefreshRate);

    isDangerous = false;
  }
}

function collisionChecking() {
  const head = globalSnake[0];

  if (
    head.x < 0 ||
    head.x > TOTAL_SLOT - 1 ||
    head.y < 0 ||
    head.y > TOTAL_SLOT - 1
  ) {
    console.log("colided!");
    resetGame();
  }

  globalSnake.some((segment, index) => {
    if (index === 0) return false;
    if (segment.x === head.x && segment.y === head.y) {
      console.log("colided!");
      resetGame();
      return true;
    }
  });
}

function resetGame() {
  if (!isGaming) {
    const controlPanel = document.getElementById("GameOverBackground");

    if (controlPanel) controlPanel.style.display = "none";
    isOpenPanel = false;
    return;
  }

  isGaming = false;
  isStop = false;
  isWating = false;

  latestRefreshRate = refreshRate;

  presetDirection = "RIGHT";

  // console.log(gameInterval);
  clearInterval(gameInterval);
  // console.log("gameInterval is Cleared!");

  toggleControlPanel();

  CTX.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

  globalSnake = [{ x: 3, y: 1 }];
  foodPosition = null;

  drawMap();
}

function toggleControlPanel() {
  const controlPanel = document.getElementById("GameOverBackground");
  let isDisplay = null;

  const resumeButton = document.getElementById("resume");
  if (resumeButton)
    isGaming
      ? (resumeButton.style.display = "block")
      : (resumeButton.style.display = "none");

  if (controlPanel)
    isDisplay = window.getComputedStyle(controlPanel).display !== "none";

  // console.log("display value: ", window.getComputedStyle(controlPanel).display);
  // console.log(
  //   "isDisplayed: ",
  //   window.getComputedStyle(controlPanel).display !== "none",
  // );

  if (controlPanel && isDisplay) {
    controlPanel.style.display = "none";

    isOpenPanel = false;

    document.activeElement?.blur();
  } else if (controlPanel && !isDisplay) {
    controlPanel.style.display = "flex";

    isOpenPanel = true;

    selectedIndex = 0;

    const buttons = getEnabledButtons();

    buttons[selectedIndex]?.focus();
  }
}

function getEnabledButtons() {
  const controlPanel = document.getElementById("GameOverBackground");
  let buttons = null;

  if (controlPanel)
    buttons = Array.from(
      controlPanel.querySelectorAll("button:not(:disabled)"),
    ).filter((btn) => btn.style.display !== "none");

  // console.log(buttons);
  return buttons;
}

function controlHandler(event) {
  const buttons = getEnabledButtons();

  switch (event.code) {
    case "ArrowDown":
    case "KeyD":
      console.log("key is pressed!");
      event.preventDefault();
      selectedIndex = (selectedIndex + 1) % buttons.length;
      buttons[selectedIndex].focus();
      break;

    case "ArrowUp":
    case "KeyW":
      console.log("key is pressed!");
      event.preventDefault();
      selectedIndex = Math.abs(selectedIndex - 1) % buttons.length;
      buttons[selectedIndex].focus();
      break;

    case "Enter":
    case "Space":
      event.preventDefault();
      if (!event.repeat) {
        buttons[selectedIndex].click();
      }
      break;

    case "Escape":
      event.preventDefault();

      if (!isStop) {
        isStop = true;
        pauseGame();
      } else if (isWating) {
        console.log("Please wait...");
      } else {
        resumeGame();
      }
  }
}

function updateRefreshRate() {
  latestRefreshRate < 250
    ? latestRefreshRate < 214
      ? (latestRefreshRate = latestRefreshRate)
      : (latestRefreshRate = latestRefreshRate - 2)
    : (latestRefreshRate = latestRefreshRate - 8);
  console.log(latestRefreshRate, "ms");
}
const btn = document.getElementById("btn1");
btn?.addEventListener("click", (e) => {
  drawMap();
});

const btn2 = document.getElementById("btn2");
btn2?.addEventListener("click", (e) => {
  testRemove();
});
const btn3 = document.getElementById("btn3");
btn3?.addEventListener("click", (e) => {
  drawSnake();
});
const btn4 = document.getElementById("btn4");
btn4?.addEventListener("click", (e) => {
  drawFood();
});
const btn5 = document.getElementById("btn5");
btn5?.addEventListener("click", (e) => {
  gameControl();
});
const btn6 = document.getElementById("btn6");
btn6?.addEventListener("click", (e) => {
  startGame();
});

const controlPanel = document.getElementById("GameOverBackground");
const resumeButton = document.getElementById("resume");
resumeButton?.addEventListener("click", (e) => {
  resumeGame();
  if (controlPanel) controlPanel.style.display = "none";
});

const againButton = document.getElementById("again");
againButton?.addEventListener("click", (e) => {
  resetGame();
  startGame();
});
document.addEventListener("keydown", (e) => {
  keyPressHandler(e);
});
