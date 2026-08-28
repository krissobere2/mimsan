// Rows/cols are capped so nobody can request a table with millions of cells -
// not a math limit, just a sane UX/DoS guard.
export const MAX_DIMENSION = 50;

// BigInt, not Number: F(79) already exceeds Number.MAX_SAFE_INTEGER, and a
// 50x50 grid needs values well past that. BigInt keeps every cell exact.
export const buildFibonacciTable = (rows, cols) => {
    const count = rows * cols;
    const sequence = [];
    let a = 0n;
    let b = 1n;

    for (let i = 0; i < count; i++) {
        sequence.push(a.toString());
        [a, b] = [b, a + b];
    }

    const table = [];
    for (let i = 0; i < rows; i++) {
        table.push(sequence.slice(i * cols, (i + 1) * cols));
    }

    return table;
};
