const TILE_SIZE = 20;

function testDraw() {
  const canvas = document.getElementById("gameboard");
  const ctx = canvas?.getContext("2d");

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#54657eff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function testRemove() {
  const canvas = document.getElementById("gameboard");
  const ctx = canvas?.getContext("2d");

  ctx.clearRect(0, 0, canvas?.width, canvas.height);
}

const btn = document.getElementById("btn1");
btn?.addEventListener("click", (e) => {
  testDraw();
});

const btn2 = document.getElementById("btn2");
btn2?.addEventListener("click", (e) => {
  testRemove();
});

function testDrawSnake() {
  const canvas = document.getElementById("gameboard");
  const ctx = canvas?.getContext("2d");
  if (!canvas || !ctx) return;

  const snake = [
    { x: 10, y: 10 }, // Head
    { x: 9, y: 10 }, // Body
    { x: 8, y: 10 }, // Body
    { x: 8, y: 11 }, // Tail (bent downward so you can test corners)
  ];

  snake.forEach((segment, index) => {
    if (index === 0) ctx.fillStyle = index === 0 ? "#4ade80" : "#22c55e";

    const pixelX = TILE_SIZE * segment.x;
    const pixelY = TILE_SIZE * segment.y;

    ctx.fillRect(pixelX + 1, pixelY + 1, TILE_SIZE - 2, TILE_SIZE - 2);
  });
}

const btn3 = document.getElementById("btn3");
btn3?.addEventListener("click", (e) => {
  testDrawSnake();
});


//function start
function drawFood(){
    
}