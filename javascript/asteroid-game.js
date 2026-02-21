// Game Canvas Setup
let canvas, ctx;
let gameInitialized = false;

// Game State
let gameState = 'start'; // 'start', 'playing', 'gameOver'
let score = 0;
let highScore = localStorage.getItem('asteroidHighScore') || 0;
let animationId;

// Initialize game when modal opens
function initGame() {
    if (gameInitialized) return;
    
    canvas = document.getElementById('gameCanvas');
    if (!canvas) return;
    
    ctx = canvas.getContext('2d');
    
    // Set canvas size
    canvas.width = 800;
    canvas.height = 600;
    
    // Update high score display
    const highScoreElement = document.getElementById('highScore');
    if (highScoreElement) {
        highScoreElement.textContent = highScore;
    }
    
    // Reset game state
    resetGameState();
    
    // Setup event listeners
    setupEventListeners();
    
    // Handle resize
    handleResize();
    
    gameInitialized = true;
}

// Setup Event Listeners
function setupEventListeners() {
    const startButton = document.getElementById('startButton');
    const restartButton = document.getElementById('restartButton');
    
    if (startButton) {
        startButton.addEventListener('click', startGame);
    }
    
    if (restartButton) {
        restartButton.addEventListener('click', restartGame);
    }
}

// Reset game state
function resetGameState() {
    gameState = 'start';
    score = 0;
    asteroids = [];
    if (canvas) {
        ship.x = canvas.width / 2;
        ship.y = canvas.height - 60;
    }
    updateScore();
    
    // Show start screen
    const startScreen = document.getElementById('startScreen');
    const gameOverScreen = document.getElementById('gameOverScreen');
    if (startScreen) startScreen.style.display = 'flex';
    if (gameOverScreen) gameOverScreen.style.display = 'none';
}

// Stop game when modal closes
function stopGameModal() {
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }
    gameState = 'start';
}

// Reset game when modal opens
function resetGameModal() {
    if (!gameInitialized) {
        initGame();
    } else {
        resetGameState();
    }
}

// Ship Object
const ship = {
    x: 400,
    y: 540,
    width: 40,
    height: 40,
    speed: 5,
    color: '#00ffcc'
};

// Asteroids Array
let asteroids = [];

// Keys Object
const keys = {
    ArrowUp: false,
    ArrowDown: false,
    ArrowLeft: false,
    ArrowRight: false,
    w: false,
    a: false,
    s: false,
    d: false
};

// Keyboard Event Listeners
document.addEventListener('keydown', (e) => {
    // Only handle game keys if modal is open and game is playing
    const modal = document.getElementById('asteroidGameModal');
    if (modal && modal.classList.contains('active') && gameState === 'playing') {
        if (keys.hasOwnProperty(e.key)) {
            keys[e.key] = true;
            e.preventDefault();
        }
    }
});

document.addEventListener('keyup', (e) => {
    const modal = document.getElementById('asteroidGameModal');
    if (modal && modal.classList.contains('active')) {
        if (keys.hasOwnProperty(e.key)) {
            keys[e.key] = false;
            e.preventDefault();
        }
    }
});

// Start Game Function
function startGame() {
    if (!canvas || !ctx) {
        initGame();
        if (!canvas || !ctx) return;
    }
    
    gameState = 'playing';
    const startScreen = document.getElementById('startScreen');
    if (startScreen) startScreen.style.display = 'none';
    score = 0;
    asteroids = [];
    ship.x = canvas.width / 2;
    ship.y = canvas.height - 60;
    updateScore();
    gameLoop();
}

// Restart Game Function
function restartGame() {
    if (!canvas || !ctx) {
        initGame();
        if (!canvas || !ctx) return;
    }
    
    gameState = 'playing';
    const gameOverScreen = document.getElementById('gameOverScreen');
    if (gameOverScreen) gameOverScreen.style.display = 'none';
    score = 0;
    asteroids = [];
    ship.x = canvas.width / 2;
    ship.y = canvas.height - 60;
    updateScore();
    gameLoop();
}

// Update Score Display
function updateScore() {
    const scoreElement = document.getElementById('score');
    const highScoreElement = document.getElementById('highScore');
    
    if (scoreElement) scoreElement.textContent = score;
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('asteroidHighScore', highScore);
        if (highScoreElement) highScoreElement.textContent = highScore;
    }
}

// Create Asteroid
function createAsteroid() {
    if (!canvas) return;
    
    const size = Math.random() * 30 + 20; // Random size between 20-50
    const asteroid = {
        x: Math.random() * (canvas.width - size),
        y: -size,
        width: size,
        height: size,
        speed: Math.random() * 3 + 2, // Random speed between 2-5
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.1,
        // Pre-generate asteroid shape points for consistent rendering
        points: []
    };
    
    // Generate asteroid shape points once
    const sides = 8;
    const radius = size / 2;
    for (let i = 0; i < sides; i++) {
        const angle = (Math.PI * 2 * i) / sides;
        const variation = 0.7 + Math.random() * 0.3;
        asteroid.points.push({
            x: Math.cos(angle) * radius * variation,
            y: Math.sin(angle) * radius * variation
        });
    }
    
    asteroids.push(asteroid);
}

// Update Ship Position
function updateShip() {
    if (keys.ArrowLeft || keys.a) {
        ship.x = Math.max(ship.width / 2, ship.x - ship.speed);
    }
    if (keys.ArrowRight || keys.d) {
        ship.x = Math.min(canvas.width - ship.width / 2, ship.x + ship.speed);
    }
    if (keys.ArrowUp || keys.w) {
        ship.y = Math.max(ship.height / 2, ship.y - ship.speed);
    }
    if (keys.ArrowDown || keys.s) {
        ship.y = Math.min(canvas.height - ship.height / 2, ship.y + ship.speed);
    }
}

// Update Asteroids
function updateAsteroids() {
    // Create new asteroids
    if (Math.random() < 0.02) {
        createAsteroid();
    }

    // Update existing asteroids
    for (let i = asteroids.length - 1; i >= 0; i--) {
        const asteroid = asteroids[i];
        asteroid.y += asteroid.speed;
        asteroid.rotation += asteroid.rotationSpeed;

        // Remove asteroids that are off screen
        if (asteroid.y > canvas.height + asteroid.height) {
            asteroids.splice(i, 1);
            score += 10;
            updateScore();
        }
    }
}

// Check Collisions
function checkCollisions() {
    for (let asteroid of asteroids) {
        const dx = ship.x - asteroid.x;
        const dy = ship.y - asteroid.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const minDistance = (ship.width / 2) + (asteroid.width / 2);

        if (distance < minDistance) {
            gameOver();
            return;
        }
    }
}

// Draw Ship
function drawShip() {
    ctx.save();
    ctx.translate(ship.x, ship.y);
    
    // Draw ship body (triangle)
    ctx.beginPath();
    ctx.moveTo(0, -ship.height / 2);
    ctx.lineTo(-ship.width / 2, ship.height / 2);
    ctx.lineTo(ship.width / 2, ship.height / 2);
    ctx.closePath();
    
    // Fill with gradient
    const gradient = ctx.createLinearGradient(0, -ship.height / 2, 0, ship.height / 2);
    gradient.addColorStop(0, '#00ffcc');
    gradient.addColorStop(1, '#0099cc');
    ctx.fillStyle = gradient;
    ctx.fill();
    
    // Outline
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Engine glow
    ctx.beginPath();
    ctx.moveTo(-ship.width / 4, ship.height / 2);
    ctx.lineTo(0, ship.height / 2 + 10);
    ctx.lineTo(ship.width / 4, ship.height / 2);
    ctx.closePath();
    ctx.fillStyle = '#ff6600';
    ctx.fill();
    
    ctx.restore();
}

// Draw Asteroids
function drawAsteroids() {
    if (!ctx) return;
    
    for (let asteroid of asteroids) {
        ctx.save();
        ctx.translate(asteroid.x + asteroid.width / 2, asteroid.y + asteroid.height / 2);
        ctx.rotate(asteroid.rotation);
        
        // Draw asteroid using pre-generated points
        ctx.beginPath();
        if (asteroid.points && asteroid.points.length > 0) {
            ctx.moveTo(asteroid.points[0].x, asteroid.points[0].y);
            for (let i = 1; i < asteroid.points.length; i++) {
                ctx.lineTo(asteroid.points[i].x, asteroid.points[i].y);
            }
        } else {
            // Fallback if points weren't generated
            const sides = 8;
            const radius = asteroid.width / 2;
            for (let i = 0; i < sides; i++) {
                const angle = (Math.PI * 2 * i) / sides;
                const x = Math.cos(angle) * radius;
                const y = Math.sin(angle) * radius;
                if (i === 0) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }
            }
        }
        ctx.closePath();
        
        // Fill with gradient
        const radius = asteroid.width / 2;
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
        gradient.addColorStop(0, '#888888');
        gradient.addColorStop(1, '#444444');
        ctx.fillStyle = gradient;
        ctx.fill();
        
        // Outline
        ctx.strokeStyle = '#666666';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        ctx.restore();
    }
}

// Draw Stars Background
function drawStars() {
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 100; i++) {
        const x = (i * 37) % canvas.width;
        const y = (i * 53) % canvas.height;
        const size = (i % 3) + 1;
        ctx.fillRect(x, y, size, size);
    }
}

// Clear Canvas
function clearCanvas() {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

// Game Over
function gameOver() {
    gameState = 'gameOver';
    const finalScoreElement = document.getElementById('finalScore');
    const gameOverScreen = document.getElementById('gameOverScreen');
    
    if (finalScoreElement) finalScoreElement.textContent = score;
    if (gameOverScreen) gameOverScreen.style.display = 'flex';
    
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }
}

// Game Loop
function gameLoop() {
    if (gameState !== 'playing' || !canvas || !ctx) {
        return;
    }

    clearCanvas();
    drawStars();
    
    updateShip();
    updateAsteroids();
    checkCollisions();
    
    drawAsteroids();
    drawShip();
    
    animationId = requestAnimationFrame(gameLoop);
}

// Handle window resize
function handleResize() {
    if (!canvas) return;
    
    const maxWidth = Math.min(800, window.innerWidth - 80);
    const maxHeight = Math.min(600, window.innerHeight - 300);
    
    const aspectRatio = 800 / 600;
    let newWidth = maxWidth;
    let newHeight = newWidth / aspectRatio;
    
    if (newHeight > maxHeight) {
        newHeight = maxHeight;
        newWidth = newHeight * aspectRatio;
    }
    
    canvas.style.width = newWidth + 'px';
    canvas.style.height = newHeight + 'px';
}

window.addEventListener('resize', handleResize);

// Initialize when DOM is ready (for modal)
document.addEventListener('DOMContentLoaded', function() {
    // Don't auto-initialize, wait for modal to open
    // This prevents errors if canvas doesn't exist yet
});

