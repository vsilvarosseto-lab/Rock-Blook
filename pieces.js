// ========== PIECE DEFINITIONS ==========
const PIECE_DEFS = [
    // 1 block
    { cells: [[0,0]], diff: 1 },
    // 2 blocks
    { cells: [[0,0],[0,1]], diff: 1 },
    { cells: [[0,0],[1,0]], diff: 1 },
    // 3 blocks - line
    { cells: [[0,0],[0,1],[0,2]], diff: 2 },
    { cells: [[0,0],[1,0],[2,0]], diff: 2 },
    // 3 blocks - L
    { cells: [[0,0],[1,0],[1,1]], diff: 2 },
    { cells: [[0,0],[0,1],[1,0]], diff: 2 },
    { cells: [[0,0],[0,1],[1,1]], diff: 2 },
    { cells: [[0,1],[1,1],[1,0]], diff: 2 },
    // 4 blocks - line
    { cells: [[0,0],[0,1],[0,2],[0,3]], diff: 3 },
    { cells: [[0,0],[1,0],[2,0],[3,0]], diff: 3 },
    // 4 blocks - L / J
    { cells: [[0,0],[1,0],[2,0],[2,1]], diff: 3 },
    { cells: [[0,0],[0,1],[0,2],[1,0]], diff: 3 },
    { cells: [[0,0],[0,1],[1,1],[2,1]], diff: 3 },
    { cells: [[0,0],[1,0],[0,1],[0,2]], diff: 3 },
    { cells: [[0,1],[1,1],[2,1],[2,0]], diff: 3 },
    { cells: [[0,0],[1,0],[1,1],[1,2]], diff: 3 },
    { cells: [[0,0],[0,1],[1,0],[2,0]], diff: 3 },
    { cells: [[0,0],[0,1],[0,2],[1,2]], diff: 3 },
    // 4 blocks - T
    { cells: [[0,0],[0,1],[0,2],[1,1]], diff: 3 },
    { cells: [[0,0],[1,0],[2,0],[1,1]], diff: 3 },
    { cells: [[1,0],[1,1],[1,2],[0,1]], diff: 3 },
    { cells: [[0,1],[1,1],[2,1],[1,0]], diff: 3 },
    // 4 blocks - S/Z
    { cells: [[0,0],[0,1],[1,1],[1,2]], diff: 3 },
    { cells: [[0,1],[0,2],[1,0],[1,1]], diff: 3 },
    { cells: [[0,0],[1,0],[1,1],[2,1]], diff: 3 },
    { cells: [[0,1],[1,0],[1,1],[2,0]], diff: 3 },
    // 4 blocks - square
    { cells: [[0,0],[0,1],[1,0],[1,1]], diff: 2 },
    // 5 blocks - line
    { cells: [[0,0],[0,1],[0,2],[0,3],[0,4]], diff: 4 },
    { cells: [[0,0],[1,0],[2,0],[3,0],[4,0]], diff: 4 },
    // 5 blocks - L big
    { cells: [[0,0],[1,0],[2,0],[2,1],[2,2]], diff: 5 },
    { cells: [[0,0],[0,1],[0,2],[1,0],[2,0]], diff: 5 },
    // 5 blocks - plus/cross
    { cells: [[0,1],[1,0],[1,1],[1,2],[2,1]], diff: 5 },
    // 5 blocks - U / C
    { cells: [[0,0],[0,2],[1,0],[1,1],[1,2]], diff: 5 },
    { cells: [[0,0],[0,1],[1,0],[2,0],[2,1]], diff: 5 },
    { cells: [[0,0],[0,1],[0,2],[1,0],[1,2]], diff: 5 },
    // 5 blocks - P
    { cells: [[0,0],[0,1],[1,0],[1,1],[2,0]], diff: 5 },
    { cells: [[0,0],[0,1],[1,0],[1,1],[2,1]], diff: 5 },
    // 5 blocks - W
    { cells: [[0,0],[1,0],[1,1],[2,1],[2,2]], diff: 5 },
    // 5 blocks - F
    { cells: [[0,1],[0,2],[1,0],[1,1],[2,1]], diff: 6 },
    // 6 blocks - line
    { cells: [[0,0],[0,1],[0,2],[0,3],[0,4],[0,5]], diff: 6 },
    { cells: [[0,0],[1,0],[2,0],[3,0],[4,0],[5,0]], diff: 6 },
    // 6 blocks - rectangles
    { cells: [[0,0],[0,1],[0,2],[1,0],[1,1],[1,2]], diff: 5 },
    { cells: [[0,0],[0,1],[1,0],[1,1],[2,0],[2,1]], diff: 5 },
    // 6 blocks - stair
    { cells: [[0,0],[0,1],[1,1],[1,2],[2,2],[2,3]], diff: 7 },
    // 6 blocks - T long
    { cells: [[0,0],[0,1],[0,2],[0,3],[0,4],[1,2]], diff: 6 },
    // 6 blocks - L long
    { cells: [[0,0],[1,0],[2,0],[3,0],[4,0],[4,1]], diff: 6 },
    // 3x3 square (9 blocks)
    { cells: [[0,0],[0,1],[0,2],[1,0],[1,1],[1,2],[2,0],[2,1],[2,2]], diff: 7 },
];

// Block mineral types
const MINERALS = [
    { name: 'Ruby',     base: '#ff3d5e', light: '#ff8095', dark: '#c4002f', glow: 'rgba(255,61,94,0.8)' },
    { name: 'Sapphire', base: '#2e7bff', light: '#70a5ff', dark: '#004ec4', glow: 'rgba(46,123,255,0.8)' },
    { name: 'Emerald',  base: '#00e676', light: '#66ffa6', dark: '#00b248', glow: 'rgba(0,230,118,0.8)' },
    { name: 'Amethyst', base: '#b452ff', light: '#d194ff', dark: '#7c00e6', glow: 'rgba(180,82,255,0.8)' },
    { name: 'Citrine',  base: '#ffc107', light: '#ffe082', dark: '#c49000', glow: 'rgba(255,193,7,0.8)' },
    { name: 'Diamond',  base: '#00e5ff', light: '#84ffff', dark: '#00b2cc', glow: 'rgba(0,229,255,0.8)' },
];


const COMBO_WORDS = ['CRUSH!', 'RICH!', 'DIAMOND!', 'LEGENDARY!', 'GODLIKE!'];

window.PIECE_DEFS = PIECE_DEFS;
window.MINERALS = MINERALS;
window.COMBO_WORDS = COMBO_WORDS;
