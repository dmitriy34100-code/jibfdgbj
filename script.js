const BOARD_SIZE = 8;
let score = 0;
let gridState = Array(BOARD_SIZE).fill().map(() => Array(BOARD_SIZE).fill(0));

// Фигуры и их цвета
const SHAPES = [
    { coords: [[0,0], [0,1], [1,0], [1,1]], color: 'color-1' }, // Квадрат
    { coords: [[0,0], [0,1], [0,2]], color: 'color-2' },         // Линия 3
    { coords: [[0,0], [1,0], [2,0]], color: 'color-3' },         // Вертикаль 3
    { coords: [[0,0], [1,0], [1,1]], color: 'color-4' },         // Уголок
    { coords: [[0,0]], color: 'color-5' }                        // Точка
];

document.getElementById('start-btn').addEventListener('click', () => {
    document.getElementById('welcome-screen').classList.add('hidden');
    document.getElementById('game-container').classList.remove('hidden');
    initBoard();
});

function initBoard() {
    const boardEl = document.getElementById('board');
    boardEl.innerHTML = '';
    for (let r = 0; r < BOARD_SIZE; r++) {
        for (let c = 0; c < BOARD_SIZE; c++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.id = `cell-${r}-${c}`;
            boardEl.appendChild(cell);
        }
    }
    spawnShapes();
}

function spawnShapes() {
    const shelf = document.getElementById('shapes-container');
    shelf.innerHTML = '';
    for (let i = 0; i < 3; i++) {
        const data = SHAPES[Math.floor(Math.random() * SHAPES.length)];
        shelf.appendChild(createShape(data));
    }
}

function createShape(data) {
    const el = document.createElement('div');
    el.className = 'shape-preview';
    el.draggable = true;
    
    const rows = Math.max(...data.coords.map(p => p[0])) + 1;
    const cols = Math.max(...data.coords.map(p => p[1])) + 1;
    
    el.style.gridTemplateRows = `repeat(${rows}, 30px)`;
    el.style.gridTemplateColumns = `repeat(${cols}, 30px)`;

    data.coords.forEach(([r, c]) => {
        const block = document.createElement('div');
        block.style.gridRowStart = r + 1;
        block.style.gridColumnStart = c + 1;
        block.classList.add(data.color);
        block.style.borderRadius = '4px';
        el.appendChild(block);
    });

    el.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('shapeData', JSON.stringify(data));
        el.classList.add('dragging');
    });

    return el;
}

const boardEl = document.getElementById('board');
boardEl.addEventListener('dragover', (e) => e.preventDefault());

boardEl.addEventListener('drop', (e) => {
    e.preventDefault();
    const data = JSON.parse(e.dataTransfer.getData('shapeData'));
    const rect = boardEl.getBoundingClientRect();
    
    // Вычисляем в какую именно ячейку упал курсор
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const col = Math.floor(x / 50); // 45px ячейка + 5px gap
    const row = Math.floor(y / 50);

    if (canPlace(data.coords, row, col)) {
        placeShape(data, row, col);
        clearLines();
        
        const dragged = document.querySelector('.dragging');
        if (dragged) dragged.remove();
        
        if (document.getElementById('shapes-container').children.length === 0) {
            spawnShapes();
        }
    }
});

function canPlace(coords, startR, startC) {
    return coords.every(([dr, dc]) => {
        const r = startR + dr;
        const c = startC + dc;
        return r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE && gridState[r][c] === 0;
    });
}

function placeShape(data, startR, startC) {
    data.coords.forEach(([dr, dc]) => {
        const r = startR + dr;
        const c = startC + dc;
        gridState[r][c] = 1;
        const cell = document.getElementById(`cell-${r}-${c}`);
        cell.classList.add(data.color);
        cell.dataset.filledColor = data.color;
    });
}

function clearLines() {
    let rowsToClear = [];
    let colsToClear = [];

    for (let i = 0; i < BOARD_SIZE; i++) {
        if (gridState[i].every(v => v === 1)) rowsToClear.push(i);
        if (gridState.every(r => r[i] === 1)) colsToClear.push(i);
    }

    rowsToClear.forEach(r => {
        gridState[r].fill(0);
        for (let c = 0; c < BOARD_SIZE; c++) resetCell(r, c);
        score += 100;
    });

    colsToClear.forEach(c => {
        for (let r = 0; r < BOARD_SIZE; r++) {
            gridState[r][c] = 0;
            resetCell(r, c);
        }
        score += 100;
    });

    document.getElementById('score').innerText = score;
}

function resetCell(r, c) {
    const cell = document.getElementById(`cell-${r}-${c}`);
    cell.className = 'cell'; // удаляет все классы цветов
    delete cell.dataset.filledColor;
}
