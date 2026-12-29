// Single-qubit gates as [a, b, c, d] for the matrix (a b; c d).
// Every entry is a complex number [re, im].
const r = Math.SQRT1_2;

const FIXED = {
  H: [[r, 0], [r, 0], [r, 0], [-r, 0]],
  X: [[0, 0], [1, 0], [1, 0], [0, 0]],
  Y: [[0, 0], [0, -1], [0, 1], [0, 0]],
  Z: [[1, 0], [0, 0], [0, 0], [-1, 0]],
  S: [[1, 0], [0, 0], [0, 0], [0, 1]],
  T: [[1, 0], [0, 0], [0, 0], [r, r]],
};

// R_n(angle) = exp(-i * angle/2 * n), a rotation by `angle` about the Bloch axis n.
const ROTATIONS = {
  RX: (c, s) => [[c, 0], [0, -s], [0, -s], [c, 0]],
  RY: (c, s) => [[c, 0], [-s, 0], [s, 0], [c, 0]],
  RZ: (c, s) => [[c, -s], [0, 0], [0, 0], [c, s]],
};

export function gateMatrix(gate, angle) {
  if (ROTATIONS[gate]) return ROTATIONS[gate](Math.cos(angle / 2), Math.sin(angle / 2));
  return FIXED[gate];
}
