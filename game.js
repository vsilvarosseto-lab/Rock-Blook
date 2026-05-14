(function() {
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    
    // Core Constants
    const GRID = 10;
    const EMPTY = -1;
    
    // Game State
    let W, H, cellSz, gridX, gridY, dpr;
    let grid = [];
    let pieces = [];
    let reserve = null;
    let dragging = null;
    let score = 0;
    let highScore = 0;
    let combo = 0;
    let linesCleared = 0;
    let gold = 0;
    let gameActive = false;
    
    // Systems
    let audioMgr;
    let ps;
    
    let shakeX = 0, shakeY = 0, shakeDur = 0;
    let lastTime = 0;

    // ========== INITIALIZATION ==========

    function resize() {
        dpr = window.devicePixelRatio || 1;
        W = window.innerWidth;
        H = window.innerHeight;
        canvas.width = W * dpr;
        canvas.height = H * dpr;
        canvas.style.width = W + 'px';
        canvas.style.height = H + 'px';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        
        const maxGrid = Math.min(W * 0.92, H * 0.48);
        cellSz = Math.floor(maxGrid / GRID);
        gridX = Math.floor((W - cellSz * GRID) / 2);
        gridY = Math.floor(H * 0.12);
    }

    function initGrid() {
        grid = [];
        for (let r = 0; r < GRID; r++) {
            grid[r] = [];
            for (let c = 0; c < GRID; c++) grid[r][c] = EMPTY;
        }
    }

    // Initial grid state for rendering
    initGrid();

    function randMineral() {
        return Math.floor(Math.random() * MINERALS.length);
    }

    function randShape(maxDiff) {
        const pool = PIECE_DEFS.filter(s => s.diff <= maxDiff);
        const s = pool[Math.floor(Math.random() * pool.length)];
        return {
            cells: [...s.cells.map(c => [...c])],
            mineral: randMineral(),
            diff: s.diff
        };
    }

    function spawnPieces() {
        // Start with a higher base difficulty (3) so 3 and 4 block pieces appear immediately
        const diff = Math.min(7, 3 + Math.floor(score / 300));
        pieces = [];
        for (let i = 0; i < 3; i++) pieces.push(randShape(diff));
    }

    // ========== GAME LOGIC ==========

    function canPlace(piece, gr, gc) {
        for (const [r, c] of piece.cells) {
            const rr = gr + r, cc = gc + c;
            if (rr < 0 || rr >= GRID || cc < 0 || cc >= GRID || grid[rr][cc] !== EMPTY) return false;
        }
        return true;
    }

    function placePiece(piece, gr, gc) {
        for (const [r, c] of piece.cells) {
            grid[gr + r][gc + c] = piece.mineral;
        }
        audioMgr.playPlace();
        
        // Emit particles at the center of each placed block
        for (const [r, c] of piece.cells) {
            const bx = gridX + (gc + c + 0.5) * cellSz;
            const by = gridY + (gr + r + 0.5) * cellSz;
            ps.emit(bx, by, MINERALS[piece.mineral].light, 6, { size: 3, glow: true });
        }
    }

    function checkLines() {
        const rows = [], cols = [];
        
        // Check rows
        for (let r = 0; r < GRID; r++) {
            let full = true;
            for (let c = 0; c < GRID; c++) {
                if (grid[r][c] === EMPTY) { full = false; break; }
            }
            if (full) rows.push(r);
        }
        
        // Check columns
        for (let c = 0; c < GRID; c++) {
            let full = true;
            for (let r = 0; r < GRID; r++) {
                if (grid[r][c] === EMPTY) { full = false; break; }
            }
            if (full) cols.push(c);
        }
        
        const total = rows.length + cols.length;
        if (total === 0) {
            combo = 0;
            return;
        }
        
        combo++;
        linesCleared += total;
        
        const linePts = [0, 100, 300, 600, 1000, 1500];
        const pts = (linePts[Math.min(total, 5)] || total * 300) * (combo >= 2 ? combo : 1);
        score += pts;
        gold += total * 5 + (combo >= 2 ? combo * 10 : 0);
        
        if (score > highScore) {
            highScore = score;
            setHighScore(highScore);
        }
        
        audioMgr.playClear(total);
        if (combo >= 2) audioMgr.playCombo(combo);
        
        // Effects
        const cx = gridX + cellSz * 5;
        const cy = gridY + cellSz * 5;
        
        ps.addText(cx, cy - 20, '+' + pts, '#fff', 24 + total * 4);
        
        if (combo >= 2) {
            const word = COMBO_WORDS[Math.min(combo - 2, COMBO_WORDS.length - 1)];
            ps.addText(cx, cy - 60, word, '#ffd700', 30 + combo * 3);
        }
        
        shakeDur = 0.15 + total * 0.05;
        
        // Clear cells and emit particles
        for (const r of rows) {
            for (let c = 0; c < GRID; c++) {
                const m = grid[r][c];
                if (m >= 0) {
                    const bx = gridX + (c + 0.5) * cellSz;
                    const by = gridY + (r + 0.5) * cellSz;
                    ps.emit(bx, by, MINERALS[m].light, 8, { size: 4, glow: true });
                }
                grid[r][c] = EMPTY;
            }
        }
        
        for (const c of cols) {
            for (let r = 0; r < GRID; r++) {
                const m = grid[r][c];
                if (m >= 0) {
                    const bx = gridX + (c + 0.5) * cellSz;
                    const by = gridY + (r + 0.5) * cellSz;
                    ps.emit(bx, by, MINERALS[m].light, 8, { size: 4, glow: true });
                }
                grid[r][c] = EMPTY;
            }
        }
    }

    function canAnyPieceFit() {
        for (const p of pieces) {
            if (!p) continue;
            for (let r = 0; r < GRID; r++) {
                for (let c = 0; c < GRID; c++) {
                    if (canPlace(p, r, c)) return true;
                }
            }
        }
        if (reserve) {
            for (let r = 0; r < GRID; r++) {
                for (let c = 0; c < GRID; c++) {
                    if (canPlace(reserve, r, c)) return true;
                }
            }
        }
        return false;
    }

    function gameOver() {
        gameActive = false;
        audioMgr.playGameOver();
        
        document.getElementById('final-score').textContent = score;
        document.getElementById('final-high-score').textContent = highScore;
        document.getElementById('final-lines').textContent = linesCleared;
        document.getElementById('final-gold').textContent = gold;
        
        const nr = document.getElementById('new-record');
        nr.classList.toggle('hidden', score < highScore);
        
        setTimeout(() => document.getElementById('game-over').classList.add('active'), 600);
    }

    function startGame() {
        document.getElementById('start-screen').classList.remove('active');
        document.getElementById('game-over').classList.remove('active');
        
        if (audioMgr) audioMgr.init();
        initGrid();
        
        score = 0;
        combo = 0;
        linesCleared = 0;
        gold = 0;
        reserve = null;
        highScore = getHighScore();
        
        if (ps) ps.clear();
        spawnPieces();
        gameActive = true;
    }

    function getHighScore() {
        try {
            return parseInt(localStorage.getItem('rb_hi')) || 0;
        } catch (e) { return 0; }
    }

    function setHighScore(val) {
        try {
            localStorage.setItem('rb_hi', val);
        } catch (e) {}
    }

    // ========== INPUT HELPERS ==========

    function pieceBounds(p) {
        let mr = 0, mc = 0;
        for (const [r, c] of p.cells) {
            mr = Math.max(mr, r);
            mc = Math.max(mc, c);
        }
        return { rows: mr + 1, cols: mc + 1 };
    }

    function getSlotRects() {
        const slotH = H * 0.22;
        const slotY = gridY + cellSz * GRID + Math.floor(H * 0.06);
        const slotW = W / 3;
        const rects = [];
        for (let i = 0; i < 3; i++) rects.push({ x: slotW * i, y: slotY, w: slotW, h: slotH, idx: i });
        return rects;
    }

    function getReserveRect() {
        const rrSize = 50;
        return { x: W - 60, y: gridY - 5, w: rrSize, h: rrSize };
    }

    // ========== DRAWING ==========

    function drawBlock(x, y, sz, mineral, alpha) {
        const m = MINERALS[mineral];
        ctx.globalAlpha = alpha || 1;
        
        // Glow effect
        ctx.shadowBlur = 8;
        ctx.shadowColor = m.glow;
        
        // Main body
        const grad = ctx.createLinearGradient(x, y, x + sz, y + sz);
        grad.addColorStop(0, m.light);
        grad.addColorStop(0.5, m.base);
        grad.addColorStop(1, m.dark);
        
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(x, y, sz, sz, 4);
        ctx.fill();
        
        // Shine/Highlight
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.beginPath();
        ctx.roundRect(x + 2, y + 2, sz * 0.4, sz * 0.3, 2);
        ctx.fill();
        
        ctx.globalAlpha = 1;
    }

    function drawGrid() {
        // Grid background with dynamic gradient
        const gridGrad = ctx.createRadialGradient(
            gridX + (cellSz * GRID) / 2, gridY + (cellSz * GRID) / 2, 0,
            gridX + (cellSz * GRID) / 2, gridY + (cellSz * GRID) / 2, cellSz * GRID * 0.8
        );
        gridGrad.addColorStop(0, 'rgba(30, 25, 60, 0.95)');
        gridGrad.addColorStop(1, 'rgba(12, 12, 25, 0.98)');
        
        ctx.fillStyle = gridGrad;
        const p = 8;
        ctx.beginPath();
        ctx.roundRect(gridX - p, gridY - p, cellSz * GRID + p * 2, cellSz * GRID + p * 2, 16);
        ctx.fill();
        
        // Grid border glow
        ctx.strokeStyle = 'rgba(124, 92, 252, 0.3)';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // Cells
        for (let r = 0; r < GRID; r++) {
            for (let c = 0; c < GRID; c++) {
                const x = gridX + c * cellSz;
                const y = gridY + r * cellSz;
                
                ctx.fillStyle = 'rgba(20, 20, 40, 0.8)';
                ctx.beginPath();
                ctx.roundRect(x + 1, y + 1, cellSz - 2, cellSz - 2, 4);
                ctx.fill();
                
                ctx.strokeStyle = 'rgba(40, 35, 70, 0.5)';
                ctx.lineWidth = 0.5;
                ctx.stroke();
                
                if (grid[r][c] !== EMPTY) {
                    drawBlock(x + 1, y + 1, cellSz - 2, grid[r][c]);
                }
            }
        }
    }

    function drawPieceAt(piece, px, py, scale) {
        const s = cellSz * scale;
        for (const [r, c] of piece.cells) {
            drawBlock(px + c * s, py + r * s, s - 1, piece.mineral);
        }
    }

    function drawGhost(piece, gr, gc) {
        if (!canPlace(piece, gr, gc)) return;
        for (const [r, c] of piece.cells) {
            const x = gridX + (gc + c) * cellSz + 1;
            const y = gridY + (gr + r) * cellSz + 1;
            drawBlock(x, y, cellSz - 2, piece.mineral, 0.3);
        }
    }

    function drawSlots() {
        const rects = getSlotRects();
        for (let i = 0; i < 3; i++) {
            const r = rects[i];
            const p = pieces[i];
            if (!p) continue;
            if (dragging && dragging.idx === i) continue;
            
            const b = pieceBounds(p);
            const scale = Math.min(0.55, (r.w - 20) / (b.cols * cellSz), (r.h - 20) / (b.rows * cellSz));
            const pw = b.cols * cellSz * scale;
            const ph = b.rows * cellSz * scale;
            const px = r.x + (r.w - pw) / 2;
            const py = r.y + (r.h - ph) / 2;
            
            drawPieceAt(p, px, py, scale);
        }
    }

    function drawReserve() {
        const rr = getReserveRect();
        ctx.strokeStyle = 'rgba(255, 215, 0, 0.3)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.roundRect(rr.x, rr.y, rr.w, rr.h, 10);
        ctx.stroke();
        ctx.setLineDash([]);
        
        ctx.font = '600 10px Outfit';
        ctx.fillStyle = 'rgba(255, 215, 0, 0.4)';
        ctx.textAlign = 'center';
        ctx.fillText('STASH', rr.x + rr.w / 2, rr.y + rr.h + 12);
        
        if (reserve && !(dragging && dragging.idx === -1)) {
            const b = pieceBounds(reserve);
            const scale = Math.min(0.35, (rr.w - 8) / (b.cols * cellSz), (rr.h - 8) / (b.rows * cellSz));
            const pw = b.cols * cellSz * scale;
            const ph = b.rows * cellSz * scale;
            drawPieceAt(reserve, rr.x + (rr.w - pw) / 2, rr.y + (rr.h - ph) / 2, scale);
        }
    }

    function drawHUD() {
        ctx.font = '800 20px Outfit';
        ctx.fillStyle = '#e0d8ff';
        ctx.textAlign = 'left';
        ctx.fillText('⛏ ' + score, gridX, gridY - 18);
        
        ctx.textAlign = 'right';
        ctx.fillStyle = '#ffd700';
        ctx.fillText('🪙 ' + gold, gridX + cellSz * GRID, gridY - 18);
        
        if (combo >= 2) {
            ctx.textAlign = 'center';
            ctx.fillStyle = '#ff6fd8';
            ctx.font = '800 16px Outfit';
            ctx.fillText('COMBO x' + combo, gridX + cellSz * 5, gridY - 18);
        }
        
        ctx.textAlign = 'left';
        ctx.font = '600 11px Outfit';
        ctx.fillStyle = 'rgba(200, 180, 255, 0.4)';
        ctx.fillText('BEST: ' + highScore, gridX, gridY - 38);
    }

    function drawDragging() {
        if (!dragging) return;
        const p = dragging.piece;
        
        // Calculate offset to center the piece under the cursor (or above it for visibility)
        const b = pieceBounds(p);
        const ox = (b.cols * cellSz) / 2;
        const oy = (b.rows * cellSz) / 2;
        
        // Shift up for better visibility on touch
        const dx = dragging.x - ox;
        const dy = dragging.y - oy - cellSz * 2.5;
        
        // Ghost on grid
        const gc = Math.round((dx - gridX) / cellSz);
        const gr = Math.round((dy - gridY) / cellSz);
        if (gc >= -2 && gc < GRID && gr >= -2 && gr < GRID) {
            drawGhost(p, gr, gc);
        }
        
        // Dragged piece
        ctx.globalAlpha = 0.9;
        for (const [r, c] of p.cells) {
            drawBlock(dx + c * cellSz, dy + r * cellSz, cellSz - 1, p.mineral);
        }
        ctx.globalAlpha = 1;
    }

    // ========== MAIN LOOP ==========

    function update(dt) {
        if (!gameActive && !dragging) return;
        
        ps.update(dt);
        
        if (shakeDur > 0) {
            shakeX = (Math.random() - 0.5) * shakeDur * 60;
            shakeY = (Math.random() - 0.5) * shakeDur * 60;
            shakeDur -= dt;
        } else {
            shakeX = 0;
            shakeY = 0;
        }
    }

    function render() {
        ctx.clearRect(0, 0, W, H);
        ctx.save();
        ctx.translate(shakeX, shakeY);
        
        drawGrid();
        drawSlots();
        drawReserve();
        drawHUD();
        drawDragging();
        ps.draw(ctx);
        
        ctx.restore();
    }

    function loop(ts) {
        const dt = Math.min(0.05, (ts - lastTime) / 1000);
        lastTime = ts;
        update(dt);
        render();
        requestAnimationFrame(loop);
    }

    // ========== INPUT HANDLERS ==========

    function getPos(e) {
        const t = e.touches ? e.touches[0] : e;
        return { x: t.clientX, y: t.clientY };
    }

    function onDown(e) {
        if (!gameActive) return;
        audioMgr.init();
        const { x, y } = getPos(e);
        
        // Check reserve
        const rr = getReserveRect();
        if (reserve && x >= rr.x && x <= rr.x + rr.w && y >= rr.y && y <= rr.y + rr.h) {
            dragging = { piece: reserve, idx: -1, x, y };
            return;
        }
        
        // Check slots
        const rects = getSlotRects();
        for (let i = 0; i < 3; i++) {
            const p = pieces[i];
            if (!p) continue;
            const r = rects[i];
            if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
                dragging = { piece: p, idx: i, x, y };
                return;
            }
        }
    }

    function onMove(e) {
        if (!dragging) return;
        const { x, y } = getPos(e);
        dragging.x = x;
        dragging.y = y;
    }

    function onUp(e) {
        if (!dragging) return;
        
        const p = dragging.piece;
        const b = pieceBounds(p);
        const ox = (b.cols * cellSz) / 2;
        const oy = (b.rows * cellSz) / 2;
        const dx = dragging.x - ox;
        const dy = dragging.y - oy - cellSz * 2.5;
        
        const gc = Math.round((dx - gridX) / cellSz);
        const gr = Math.round((dy - gridY) / cellSz);
        
        if (canPlace(p, gr, gc)) {
            placePiece(p, gr, gc);
            if (dragging.idx === -1) reserve = null;
            else pieces[dragging.idx] = null;
            
            dragging = null;
            checkLines();
            
            // Check if all pieces used
            if (pieces.every(p => p === null) && !reserve) {
                spawnPieces();
            } else if (!canAnyPieceFit()) {
                gameOver();
            }
        } else {
            // Check if dropped into reserve slot
            const rr = getReserveRect();
            if (dragging.idx >= 0 && !reserve && 
                dragging.x >= rr.x - 20 && dragging.x <= rr.x + rr.w + 20 &&
                dragging.y >= rr.y - 40 && dragging.y <= rr.y + rr.h + 40) {
                
                reserve = pieces[dragging.idx];
                pieces[dragging.idx] = null;
                if (pieces.every(p => p === null)) spawnPieces();
            }
            dragging = null;
        }
    }

    function init() {
        audioMgr = new AudioManager();
        ps = new ParticleSystem();
        
        // Event Listeners
        canvas.addEventListener('mousedown', onDown);
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
        
        canvas.addEventListener('touchstart', (e) => { e.preventDefault(); onDown(e); }, { passive: false });
        window.addEventListener('touchmove', (e) => { if(dragging) e.preventDefault(); onMove(e); }, { passive: false });
        window.addEventListener('touchend', (e) => { if(dragging) e.preventDefault(); onUp(e); }, { passive: false });

        // UI Buttons
        document.getElementById('btn-infinite').addEventListener('click', () => startGame());
        document.getElementById('btn-restart').addEventListener('click', () => startGame());
        document.getElementById('btn-menu').addEventListener('click', () => {
            document.getElementById('game-over').classList.remove('active');
            document.getElementById('start-screen').classList.add('active');
        });

        window.addEventListener('resize', resize);
        highScore = getHighScore();
        document.getElementById('menu-high-score').textContent = highScore;
        
        // Ensure pieces array is initialized for rendering slots
        pieces = [null, null, null];
        
        resize();
        requestAnimationFrame(loop);
    }

    // roundRect polyfill
    if (!ctx.roundRect) {
        CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, r) {
            if (typeof r === 'number') r = { tl: r, tr: r, br: r, bl: r };
            else r = Object.assign({ tl: 0, tr: 0, br: 0, bl: 0 }, r);
            this.beginPath(); // Ensure a path is started
            this.moveTo(x + r.tl, y);
            this.lineTo(x + w - r.tr, y);
            this.quadraticCurveTo(x + w, y, x + w, y + r.tr);
            this.lineTo(x + w, y + h - r.br);
            this.quadraticCurveTo(x + w, y + h, x + w - r.br, y + h);
            this.lineTo(x + r.bl, y + h);
            this.quadraticCurveTo(x, y + h, x, y + h - r.bl);
            this.lineTo(x, y + r.tl);
            this.quadraticCurveTo(x, y, x + r.tl, y);
            this.closePath();
            return this;
        };
    }

    if (document.readyState === 'complete') init();
    else window.addEventListener('load', init);
})();
