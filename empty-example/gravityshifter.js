// Gravity Shifter - A minimalist platformer with gravity-flip mechanics
// Game States
let gameState = 'landing'; // 'landing', 'levelSelect', 'playing', 'gameOver', 'levelComplete'
let currentLevel = null;

// Camera
let camera = {
  x: 0,
  y: 0
};

// Level dimensions
let levelWidth = 4000; // Extended width for Geometry Dash style

// Player
let player = {
  x: 50,
  y: 300,
  w: 20,
  h: 20,
  vx: 0,
  vy: 0,
  speed: 5,
  jumpForce: 12,
  gravity: 0.6,
  gravityDirection: 1, // 1 for down, -1 for up
  onGround: false,
  color: '#00ff88'
};

// Game stats
let deaths = 0;
let timer = 0;
let starsCollected = 0;
let checkpointX = 50;
let checkpointY = 300;

// Level data
let platforms = [];
let spikes = [];
let stars = [];
let movingPlatforms = [];
let exit = null;

// UI
let buttons = [];

function setup() {
  createCanvas(800, 600);
  setupLandingPage();
}

function draw() {
  background(20, 20, 30);
  
  if (gameState === 'landing') {
    drawLandingPage();
  } else if (gameState === 'levelSelect') {
    drawLevelSelect();
  } else if (gameState === 'playing') {
    updateGame();
    drawGame();
  } else if (gameState === 'levelComplete') {
    drawLevelComplete();
  } else if (gameState === 'gameOver') {
    drawGameOver();
  }
}

// ===== LANDING PAGE =====
function setupLandingPage() {
  buttons = [];
  buttons.push({
    x: width/2 - 100,
    y: height/2 + 50,
    w: 200,
    h: 60,
    text: 'START',
    action: () => {
      gameState = 'levelSelect';
      setupLevelSelect();
    }
  });
}

function drawLandingPage() {
  // Title
  fill(0, 255, 136);
  textAlign(CENTER, CENTER);
  textSize(64);
  text('GRAVITY SHIFTER', width/2, height/2 - 100);
  
  // Subtitle
  fill(200);
  textSize(20);
  text('Press SPACE to flip gravity', width/2, height/2 - 30);
  text('Arrow keys to move and jump', width/2, height/2);
  
  // Start button
  drawButtons();
}

// ===== LEVEL SELECT =====
function setupLevelSelect() {
  buttons = [];
  let buttonY = height/2 - 50;
  
  buttons.push({
    x: width/2 - 280,
    y: buttonY,
    w: 150,
    h: 60,
    text: 'EASY',
    action: () => startLevel('easy')
  });
  
  buttons.push({
    x: width/2 - 75,
    y: buttonY,
    w: 150,
    h: 60,
    text: 'AVERAGE',
    action: () => startLevel('average')
  });
  
  buttons.push({
    x: width/2 + 130,
    y: buttonY,
    w: 150,
    h: 60,
    text: 'DIFFICULT',
    action: () => startLevel('difficult')
  });
  
  buttons.push({
    x: width/2 - 100,
    y: height/2 + 80,
    w: 200,
    h: 50,
    text: 'BACK',
    action: () => {
      gameState = 'landing';
      setupLandingPage();
    }
  });
}

function drawLevelSelect() {
  // Title
  fill(0, 255, 136);
  textAlign(CENTER, CENTER);
  textSize(48);
  text('SELECT DIFFICULTY', width/2, height/2 - 150);
  
  // Draw buttons
  drawButtons();
}

// ===== GAME LOGIC =====
function startLevel(difficulty) {
  currentLevel = difficulty;
  gameState = 'playing';
  deaths = 0;
  timer = 0;
  starsCollected = 0;
  
  // Reset player
  player.x = 50;
  player.y = 300;
  player.vx = 0;
  player.vy = 0;
  player.gravityDirection = 1;
  player.onGround = false;
  checkpointX = 50;
  checkpointY = 300;
  
  // Reset camera
  camera.x = 0;
  camera.y = 0;
  
  // Load level based on difficulty
  if (difficulty === 'difficult') {
    loadDifficultLevel();
  } else if (difficulty === 'average') {
    loadAverageLevel();
  } else {
    loadEasyLevel();
  }
}

function loadDifficultLevel() {
  platforms = [];
  spikes = [];
  stars = [];
  movingPlatforms = [];
  
  // Floor and ceiling (extended length)
  platforms.push({ x: 0, y: 580, w: levelWidth, h: 20 });
  platforms.push({ x: 0, y: 0, w: levelWidth, h: 20 });
  
  // Starting wall
  platforms.push({ x: 0, y: 0, w: 20, h: 600 });
  
  // Section 1: Initial platforming (0-600)
  platforms.push({ x: 150, y: 480, w: 100, h: 20 });
  platforms.push({ x: 300, y: 380, w: 80, h: 20 });
  platforms.push({ x: 420, y: 480, w: 120, h: 20 });
  
  spikes.push({ x: 260, y: 560, w: 40, h: 20, direction: 'up' });
  stars.push({ x: 350, y: 340, collected: false });
  
  // Section 2: Gravity flip required (600-1200)
  platforms.push({ x: 650, y: 180, w: 100, h: 20 });
  platforms.push({ x: 800, y: 120, w: 120, h: 20 });
  platforms.push({ x: 970, y: 180, w: 100, h: 20 });
  platforms.push({ x: 1100, y: 480, w: 80, h: 20 });
  
  spikes.push({ x: 650, y: 200, w: 100, h: 20, direction: 'down' });
  spikes.push({ x: 600, y: 560, w: 80, h: 20, direction: 'up' });
  spikes.push({ x: 740, y: 560, w: 100, h: 20, direction: 'up' });
  
  stars.push({ x: 860, y: 80, collected: false });
  
  movingPlatforms.push({ 
    x: 600, 
    y: 350, 
    w: 80, 
    h: 15, 
    startX: 600, 
    endX: 750, 
    speed: 2, 
    direction: 1 
  });
  
  // Section 3: Spike gauntlet (1200-1800)
  platforms.push({ x: 1200, y: 480, w: 100, h: 20 });
  platforms.push({ x: 1350, y: 380, w: 80, h: 20 });
  platforms.push({ x: 1480, y: 480, w: 100, h: 20 });
  platforms.push({ x: 1620, y: 380, w: 80, h: 20 });
  platforms.push({ x: 1750, y: 480, w: 100, h: 20 });
  
  spikes.push({ x: 1310, y: 560, w: 60, h: 20, direction: 'up' });
  spikes.push({ x: 1440, y: 560, w: 80, h: 20, direction: 'up' });
  spikes.push({ x: 1590, y: 560, w: 70, h: 20, direction: 'up' });
  spikes.push({ x: 1720, y: 560, w: 60, h: 20, direction: 'up' });
  
  stars.push({ x: 1550, y: 340, collected: false });
  
  // Section 4: Ceiling section (1800-2400)
  platforms.push({ x: 1850, y: 150, w: 120, h: 20 });
  platforms.push({ x: 2020, y: 200, w: 100, h: 20 });
  platforms.push({ x: 2170, y: 150, w: 120, h: 20 });
  platforms.push({ x: 2340, y: 200, w: 100, h: 20 });
  
  spikes.push({ x: 1850, y: 170, w: 120, h: 20, direction: 'down' });
  spikes.push({ x: 2170, y: 170, w: 120, h: 20, direction: 'down' });
  spikes.push({ x: 1900, y: 560, w: 100, h: 20, direction: 'up' });
  spikes.push({ x: 2050, y: 560, w: 100, h: 20, direction: 'up' });
  spikes.push({ x: 2200, y: 560, w: 100, h: 20, direction: 'up' });
  
  stars.push({ x: 2100, y: 110, collected: false });
  
  movingPlatforms.push({ 
    x: 1900, 
    y: 400, 
    w: 80, 
    h: 15, 
    startX: 1900, 
    endX: 2100, 
    speed: 2.5, 
    direction: 1 
  });
  
  // Section 5: Mixed chaos (2400-3200)
  platforms.push({ x: 2500, y: 480, w: 100, h: 20 });
  platforms.push({ x: 2650, y: 280, w: 100, h: 20 });
  platforms.push({ x: 2550, y: 180, w: 80, h: 20 });
  platforms.push({ x: 2800, y: 380, w: 120, h: 20 });
  platforms.push({ x: 2970, y: 480, w: 100, h: 20 });
  platforms.push({ x: 2870, y: 150, w: 100, h: 20 });
  platforms.push({ x: 3120, y: 280, w: 100, h: 20 });
  
  spikes.push({ x: 2610, y: 560, w: 80, h: 20, direction: 'up' });
  spikes.push({ x: 2750, y: 560, w: 80, h: 20, direction: 'up' });
  spikes.push({ x: 2930, y: 560, w: 80, h: 20, direction: 'up' });
  spikes.push({ x: 3080, y: 560, w: 80, h: 20, direction: 'up' });
  spikes.push({ x: 2550, y: 200, w: 80, h: 20, direction: 'down' });
  spikes.push({ x: 2870, y: 170, w: 100, h: 20, direction: 'down' });
  
  stars.push({ x: 2700, y: 240, collected: false });
  stars.push({ x: 2920, y: 110, collected: false });
  
  movingPlatforms.push({ 
    x: 2450, 
    y: 350, 
    w: 80, 
    h: 15, 
    startX: 2450, 
    endX: 2600, 
    speed: 1.8, 
    direction: 1 
  });
  
  movingPlatforms.push({ 
    x: 3000, 
    y: 250, 
    w: 80, 
    h: 15, 
    startX: 3000, 
    endX: 3150, 
    speed: 2, 
    direction: 1 
  });
  
  // Section 6: Final stretch (3200-4000)
  platforms.push({ x: 3250, y: 480, w: 120, h: 20 });
  platforms.push({ x: 3420, y: 380, w: 100, h: 20 });
  platforms.push({ x: 3320, y: 180, w: 100, h: 20 });
  platforms.push({ x: 3570, y: 280, w: 120, h: 20 });
  platforms.push({ x: 3740, y: 480, w: 120, h: 20 });
  
  spikes.push({ x: 3380, y: 560, w: 80, h: 20, direction: 'up' });
  spikes.push({ x: 3530, y: 560, w: 80, h: 20, direction: 'up' });
  spikes.push({ x: 3700, y: 560, w: 80, h: 20, direction: 'up' });
  spikes.push({ x: 3320, y: 200, w: 100, h: 20, direction: 'down' });
  
  stars.push({ x: 3470, y: 340, collected: false });
  stars.push({ x: 3370, y: 140, collected: false });
  
  movingPlatforms.push({ 
    x: 3650, 
    y: 380, 
    w: 80, 
    h: 15, 
    startX: 3650, 
    endX: 3750, 
    speed: 2, 
    direction: 1 
  });
  
  // Exit at the end
  exit = { x: 3900, y: 440, w: 40, h: 40 };
}

function loadAverageLevel() {
  platforms = [];
  spikes = [];
  stars = [];
  movingPlatforms = [];
  
  // Floor and ceiling
  platforms.push({ x: 0, y: 580, w: 800, h: 20 });
  platforms.push({ x: 0, y: 0, w: 800, h: 20 });
  platforms.push({ x: 0, y: 0, w: 20, h: 600 });
  platforms.push({ x: 780, y: 0, w: 20, h: 600 });
  
  platforms.push({ x: 150, y: 480, w: 120, h: 20 });
  platforms.push({ x: 350, y: 400, w: 150, h: 20 });
  platforms.push({ x: 550, y: 480, w: 120, h: 20 });
  
  spikes.push({ x: 280, y: 560, w: 50, h: 20, direction: 'up' });
  
  stars.push({ x: 200, y: 440, collected: false });
  stars.push({ x: 420, y: 360, collected: false });
  stars.push({ x: 600, y: 440, collected: false });
  
  exit = { x: 700, y: 440, w: 40, h: 40 };
}

function loadEasyLevel() {
  platforms = [];
  spikes = [];
  stars = [];
  movingPlatforms = [];
  
  // Floor and ceiling
  platforms.push({ x: 0, y: 580, w: 800, h: 20 });
  platforms.push({ x: 0, y: 0, w: 800, h: 20 });
  platforms.push({ x: 0, y: 0, w: 20, h: 600 });
  platforms.push({ x: 780, y: 0, w: 20, h: 600 });
  
  platforms.push({ x: 200, y: 480, w: 150, h: 20 });
  platforms.push({ x: 450, y: 480, w: 150, h: 20 });
  
  stars.push({ x: 300, y: 440, collected: false });
  stars.push({ x: 500, y: 440, collected: false });
  stars.push({ x: 700, y: 540, collected: false });
  
  exit = { x: 720, y: 520, w: 40, h: 40 };
}

function updateGame() {
  timer++;
  
  // Player movement
  if (keyIsDown(LEFT_ARROW)) {
    player.vx = -player.speed;
  } else if (keyIsDown(RIGHT_ARROW)) {
    player.vx = player.speed;
  } else {
    player.vx = 0;
  }
  
  // Jump
  if (keyIsDown(UP_ARROW) && player.onGround) {
    player.vy = -player.jumpForce * player.gravityDirection;
    player.onGround = false;
  }
  
  // Apply gravity
  player.vy += player.gravity * player.gravityDirection;
  
  // Update position
  player.x += player.vx;
  player.y += player.vy;
  
  // Reset onGround
  player.onGround = false;
  
  // Check platform collisions
  checkPlatformCollisions(platforms);
  checkPlatformCollisions(movingPlatforms);
  
  // Update moving platforms
  for (let mp of movingPlatforms) {
    mp.x += mp.speed * mp.direction;
    if (mp.x >= mp.endX || mp.x <= mp.startX) {
      mp.direction *= -1;
    }
  }
  
  // Check spike collisions
  for (let spike of spikes) {
    if (player.x < spike.x + spike.w &&
        player.x + player.w > spike.x &&
        player.y < spike.y + spike.h &&
        player.y + player.h > spike.y) {
      resetToCheckpoint();
    }
  }
  
  // Check star collection
  for (let star of stars) {
    if (!star.collected) {
      let dist = Math.sqrt(Math.pow(player.x + player.w/2 - star.x, 2) + 
                          Math.pow(player.y + player.h/2 - star.y, 2));
      if (dist < 20) {
        star.collected = true;
        starsCollected++;
      }
    }
  }
  
  // Check exit collision
  if (player.x < exit.x + exit.w &&
      player.x + player.w > exit.x &&
      player.y < exit.y + exit.h &&
      player.y + player.h > exit.y) {
    gameState = 'levelComplete';
  }
  
  // Update camera to follow player (Geometry Dash style)
  camera.x = player.x - width / 3; // Keep player at 1/3 of screen
  camera.x = constrain(camera.x, 0, levelWidth - width);
}

function checkPlatformCollisions(platformList) {
  for (let p of platformList) {
    if (player.x < p.x + p.w &&
        player.x + player.w > p.x &&
        player.y < p.y + p.h &&
        player.y + player.h > p.y) {
      
      // Collision from top (normal gravity) or bottom (inverted gravity)
      if (player.gravityDirection === 1 && player.vy > 0) {
        player.y = p.y - player.h;
        player.vy = 0;
        player.onGround = true;
      } else if (player.gravityDirection === -1 && player.vy < 0) {
        player.y = p.y + p.h;
        player.vy = 0;
        player.onGround = true;
      }
      // Side collisions
      else if (player.vx > 0) {
        player.x = p.x - player.w;
      } else if (player.vx < 0) {
        player.x = p.x + p.w;
      }
    }
  }
}

function resetToCheckpoint() {
  deaths++;
  player.x = checkpointX;
  player.y = checkpointY;
  player.vx = 0;
  player.vy = 0;
  player.gravityDirection = 1;
}

function drawGame() {
  push();
  // Apply camera transform
  translate(-camera.x, -camera.y);
  
  // Draw platforms
  fill(100, 100, 120);
  for (let p of platforms) {
    rect(p.x, p.y, p.w, p.h);
  }
  
  // Draw moving platforms
  fill(120, 120, 180);
  for (let mp of movingPlatforms) {
    rect(mp.x, mp.y, mp.w, mp.h);
  }
  
  // Draw spikes
  fill(255, 50, 50);
  for (let spike of spikes) {
    drawSpike(spike);
  }
  
  // Draw stars
  for (let star of stars) {
    if (!star.collected) {
      fill(255, 215, 0);
      drawStar(star.x, star.y, 8, 15, 5);
    }
  }
  
  // Draw exit
  fill(0, 255, 136);
  rect(exit.x, exit.y, exit.w, exit.h);
  fill(20, 20, 30);
  textAlign(CENTER, CENTER);
  textSize(12);
  text('EXIT', exit.x + exit.w/2, exit.y + exit.h/2);
  
  // Draw player
  fill(player.color);
  rect(player.x, player.y, player.w, player.h);
  
  // Draw gravity indicator
  fill(255);
  if (player.gravityDirection === 1) {
    triangle(player.x + player.w/2, player.y + player.h + 5,
             player.x + player.w/2 - 5, player.y + player.h + 15,
             player.x + player.w/2 + 5, player.y + player.h + 15);
  } else {
    triangle(player.x + player.w/2, player.y - 5,
             player.x + player.w/2 - 5, player.y - 15,
             player.x + player.w/2 + 5, player.y - 15);
  }
  
  pop();
  
  // Draw HUD (fixed to screen)
  drawHUD();
}

function drawSpike(spike) {
  beginShape();
  if (spike.direction === 'up') {
    for (let i = 0; i < spike.w; i += 20) {
      vertex(spike.x + i, spike.y + spike.h);
      vertex(spike.x + i + 10, spike.y);
      vertex(spike.x + i + 20, spike.y + spike.h);
    }
  } else {
    for (let i = 0; i < spike.w; i += 20) {
      vertex(spike.x + i, spike.y);
      vertex(spike.x + i + 10, spike.y + spike.h);
      vertex(spike.x + i + 20, spike.y);
    }
  }
  endShape(CLOSE);
}

function drawStar(x, y, radius1, radius2, npoints) {
  let angle = TWO_PI / npoints;
  let halfAngle = angle / 2.0;
  beginShape();
  for (let a = -PI/2; a < TWO_PI - PI/2; a += angle) {
    let sx = x + cos(a) * radius2;
    let sy = y + sin(a) * radius2;
    vertex(sx, sy);
    sx = x + cos(a + halfAngle) * radius1;
    sy = y + sin(a + halfAngle) * radius1;
    vertex(sx, sy);
  }
  endShape(CLOSE);
}

function drawHUD() {
  fill(255);
  textAlign(LEFT, TOP);
  textSize(16);
  text('Time: ' + floor(timer/60) + 's', 10, 10);
  text('Deaths: ' + deaths, 10, 30);
  text('Stars: ' + starsCollected + '/8', 10, 50);
  text('Press SPACE to flip gravity', 10, 70);
  
  textAlign(RIGHT, TOP);
  text('Difficulty: ' + currentLevel.toUpperCase(), width - 10, 10);
  
  // Progress bar
  let progressWidth = 200;
  let progressHeight = 10;
  let progressX = width - progressWidth - 10;
  let progressY = 40;
  
  noFill();
  stroke(100, 100, 120);
  strokeWeight(2);
  rect(progressX, progressY, progressWidth, progressHeight);
  
  let progress = player.x / levelWidth;
  fill(0, 255, 136);
  noStroke();
  rect(progressX + 2, progressY + 2, (progressWidth - 4) * progress, progressHeight - 4);
  
  fill(255);
  textAlign(RIGHT, TOP);
  textSize(12);
  text(floor(progress * 100) + '%', width - 10, progressY + progressHeight + 5);
}

function drawLevelComplete() {
  fill(0, 255, 136);
  textAlign(CENTER, CENTER);
  textSize(48);
  text('LEVEL COMPLETE!', width/2, height/2 - 100);
  
  fill(255);
  textSize(24);
  text('Time: ' + floor(timer/60) + 's', width/2, height/2 - 30);
  text('Deaths: ' + deaths, width/2, height/2);
  text('Stars: ' + starsCollected + '/8', width/2, height/2 + 30);
  
  textSize(16);
  fill(150);
  text('Press R to restart or ESC for menu', width/2, height/2 + 100);
}

function drawGameOver() {
  fill(255, 50, 50);
  textAlign(CENTER, CENTER);
  textSize(48);
  text('GAME OVER', width/2, height/2);
  
  fill(150);
  textSize(16);
  text('Press R to restart', width/2, height/2 + 50);
}

// ===== UI HELPERS =====
function drawButtons() {
  for (let btn of buttons) {
    let isHover = mouseX > btn.x && mouseX < btn.x + btn.w &&
                  mouseY > btn.y && mouseY < btn.y + btn.h;
    
    // Button background
    if (isHover) {
      fill(0, 255, 136);
      stroke(255);
    } else {
      fill(60, 60, 80);
      stroke(100, 100, 120);
    }
    strokeWeight(2);
    rect(btn.x, btn.y, btn.w, btn.h, 5);
    
    // Button text
    fill(isHover ? 20 : 255);
    noStroke();
    textAlign(CENTER, CENTER);
    textSize(20);
    text(btn.text, btn.x + btn.w/2, btn.y + btn.h/2);
  }
}

function mousePressed() {
  for (let btn of buttons) {
    if (mouseX > btn.x && mouseX < btn.x + btn.w &&
        mouseY > btn.y && mouseY < btn.y + btn.h) {
      btn.action();
    }
  }
}

function keyPressed() {
  // Gravity flip
  if (key === ' ' && gameState === 'playing') {
    player.gravityDirection *= -1;
  }
  
  // Restart
  if (key === 'r' || key === 'R') {
    if (gameState === 'levelComplete' || gameState === 'gameOver') {
      startLevel(currentLevel);
    }
  }
  
  // Back to menu
  if (keyCode === ESCAPE) {
    if (gameState === 'playing' || gameState === 'levelComplete' || gameState === 'gameOver') {
      gameState = 'levelSelect';
      setupLevelSelect();
    }
  }
}