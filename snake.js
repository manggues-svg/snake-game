const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const grid = 20;
let count = 0;
let snake = { x: 160, y: 160, dx: grid, dy: 0, cells: [], maxCells: 1 };
let apple = { x: 320, y: 320 };
let score = 0;
let obstacles = [];
let tailGrowInterval = null;

function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min)) + min;
}

function addObstacle() {
    let valid = false;
    let ox, oy;
    while (!valid) {
        ox = getRandomInt(0, 20) * grid;
        oy = getRandomInt(0, 20) * grid;
        valid = (ox !== snake.x || oy !== snake.y) && (ox !== apple.x || oy !== apple.y);
        for (let j = 0; j < obstacles.length; j++) {
            if (obstacles[j].x === ox && obstacles[j].y === oy) {
                valid = false;
                break;
            }
        }
    }
    obstacles.push({ x: ox, y: oy });
}

function startTailAndObstacleGrowth() {
    if (tailGrowInterval) clearInterval(tailGrowInterval);
    tailGrowInterval = setInterval(() => {
        snake.maxCells++;
        addObstacle();
    }, 10000);
}

function resetGame() {
    if (tailGrowInterval) clearInterval(tailGrowInterval);
    snake.x = 160;
    snake.y = 160;
    snake.dx = grid;
    snake.dy = 0;
    snake.cells = [];
    snake.maxCells = 1;
    apple.x = getRandomInt(0, 20) * grid;
    apple.y = getRandomInt(0, 20) * grid;
    score = 0;
    obstacles = [];
    addObstacle(); // 항상 1개만 추가
    startTailAndObstacleGrowth();
}

document.addEventListener('keydown', function (e) {
    if (["ArrowLeft", "ArrowUp", "ArrowRight", "ArrowDown"].includes(e.key)) {
        e.preventDefault();
    }
    if (e.key === 'ArrowLeft' && snake.dx === 0) {
        snake.dx = -grid; snake.dy = 0;
    } else if (e.key === 'ArrowUp' && snake.dy === 0) {
        snake.dy = -grid; snake.dx = 0;
    } else if (e.key === 'ArrowRight' && snake.dx === 0) {
        snake.dx = grid; snake.dy = 0;
    } else if (e.key === 'ArrowDown' && snake.dy === 0) {
        snake.dy = grid; snake.dx = 0;
    }
});

function gameLoop() {
    requestAnimationFrame(gameLoop);
    if (++count < 4) return;
    count = 0;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    snake.x += snake.dx;
    snake.y += snake.dy;

    if (snake.x < 0 || snake.x >= canvas.width || snake.y < 0 || snake.y >= canvas.height) {
        resetGame();
        return;
    }

    // 장애물 충돌 체크
    for (let i = 0; i < obstacles.length; i++) {
        if (snake.x === obstacles[i].x && snake.y === obstacles[i].y) {
            resetGame();
            return;
        }
    }

    snake.cells.unshift({ x: snake.x, y: snake.y });
    if (snake.cells.length > snake.maxCells) snake.cells.pop();

    // 뱀 그리기
    ctx.fillStyle = '#0f0';
    snake.cells.forEach(cell => ctx.fillRect(cell.x, cell.y, grid - 2, grid - 2));

    // 사과 그리기
    ctx.fillStyle = 'red';
    ctx.fillRect(apple.x, apple.y, grid - 2, grid - 2);

    // 장애물 그리기
    ctx.fillStyle = '#f00';
    obstacles.forEach(obs => ctx.fillRect(obs.x, obs.y, grid - 2, grid - 2));

    // 사과 먹기
    if (snake.x === apple.x && snake.y === apple.y) {
        score++;
        apple.x = getRandomInt(0, 20) * grid;
        apple.y = getRandomInt(0, 20) * grid;
    }

    // 자기 몸 충돌 체크
    for (let i = 1; i < snake.cells.length; i++) {
        if (snake.x === snake.cells[i].x && snake.y === snake.cells[i].y) {
            resetGame();
            return;
        }
    }

    ctx.fillStyle = '#fff';
    ctx.font = '16px Arial';
    ctx.fillText('Score: ' + score, 10, 390);
    ctx.fillText('Obstacles: ' + obstacles.length, 320, 390);
    ctx.fillText('Tail: ' + snake.maxCells, 160, 390);
}

resetGame();
gameLoop();
