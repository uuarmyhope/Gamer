 const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreElement = document.getElementById("score");
const gameOverText = document.getElementById("gameOver");

// Personagem
let player = {
  x: 230,
  y: 350,
  width: 40,
  height: 40,
  color: "blue",
  speed: 5
};

let bullets = [];
let enemies = [];

let score = 0;
let gameOver = false;
let keys = {};

window.addEventListener("keydown", function (e) {
  keys[e.key] = true;
  if (e.key === " " && !gameOver) {
    shoot();
  }
});

window.addEventListener("keyup", function (e) {
  keys[e.key] = false;
});

function shoot() {
  let bullet = {
    x: player.x + player.width / 2 - 3,
    y: player.y,
    width: 6,
    height: 15,
    color: "red",
    speed: 7
  };
  bullets.push(bullet);
}

function spawnEnemy() {
  if (gameOver) return;
  let enemy = {
    x: Math.random() * (canvas.width - 40),
    y: -40,
    width: 40,
    height: 40,
    color: "green",
    speed: 2 + Math.random() * 3
  };
  enemies.push(enemy);
}
setInterval(spawnEnemy, 2000);

function isColliding(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

function update() {
  if (gameOver) return;

  if (keys["ArrowUp"]) player.y -= player.speed;
  if (keys["ArrowDown"]) player.y += player.speed;
  if (keys["ArrowLeft"]) player.x -= player.speed;
  if (keys["ArrowRight"]) player.x += player.speed;

  // Impedir sair da tela
  player.x = Math.max(0, Math.min(player.x, canvas.width - player.width));
  player.y = Math.max(0, Math.min(player.y, canvas.height - player.height));

  // Atualizar tiros
  for (let i = 0; i < bullets.length; i++) {
    bullets[i].y -= bullets[i].speed;
    if (bullets[i].y + bullets[i].height < 0) {
      bullets.splice(i, 1);
      i--;
    }
  }

  // Atualizar inimigos
  for (let i = 0; i < enemies.length; i++) {
    enemies[i].y += enemies[i].speed;
    if (enemies[i].y > canvas.height) {
      enemies.splice(i, 1);
      i--;
    }
  }

  // Colisão tiro com inimigo
  for (let i = 0; i < bullets.length; i++) {
    for (let j = 0; j < enemies.length; j++) {
      if (isColliding(bullets[i], enemies[j])) {
        bullets.splice(i, 1);
        enemies.splice(j, 1);
        score += 10;
        scoreElement.textContent = score;
        i--;
        break;
      }
    }
  }

  // Colisão inimigo com jogador
  for (let j = 0; j < enemies.length; j++) {
    if (isColliding(player, enemies[j])) {
      endGame();
    }
  }
}

function endGame() {
  gameOver = true;
  gameOverText.style.display = "block";
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Jogador
  ctx.fillStyle = player.color;
  ctx.fillRect(player.x, player.y, player.width, player.height);

  // Tiros
  bullets.forEach(bullet => {
    ctx.fillStyle = bullet.color;
    ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
  });

  // Inimigos
  enemies.forEach(enemy => {
    ctx.fillStyle = enemy.color;
    ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
  });
}

function gameLoop() {
  update();
  draw();
  if (!gameOver) requestAnimationFrame(gameLoop);
}

gameLoop();
