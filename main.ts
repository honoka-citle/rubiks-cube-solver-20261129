// Build the best Rubik's Cube solver, 29 November 2026 — a make.fun bounty entry.
//
// A Kociemba two-phase solver (the house baseline's algorithm, cubejs lineage — see NOTICE)
// that refuses to stop at its first solution. The house entry takes the first solution of at
// most 22 moves from one view of the cube. This entry instead spends a fixed, counted node
// budget (never the clock, so two runs agree byte for byte) on twelve views of each cube:
//
//   * the cube as given, and its inverse;
//   * the cube picked up five other ways — each face in turn playing the U/D axis, by exact
//     whole-cube rotation at the cubie level — and each of those inverses,
//
// because phase 1 of the two-phase search is tied to one axis, and a view that puts a
// different pair of faces on that axis searches a genuinely different tree. Every view is
// given 3,000,000 search nodes, each search capped one move under the best length so far,
// so it only ever looks for something strictly shorter. Every solution found is translated
// back to the original cube and polished by commuting opposite faces into merges, and the
// shortest answer is written out. The search stops early at 14 moves, the lowest par in a
// set, where no shorter answer can score more.
//
// Local run on the practice set:
//   mkdir -p out && MAKEFUN_INPUT_DIR=<kit>/practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';
import { invertCube, polish, sixViews, uninvertMoves, unviewMoves, viewCube } from './views.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const NODES_PER_VIEW = 3_000_000;

initTables();
const views = sixViews();

function solveCube(cube) {
  // The guaranteed answer first: the house baseline's own first solution.
  let best = polish(solve(cube, { maxLength: 22, first: true }).moves ?? []);
  const improve = (viewed, undo) => {
    if (best.length <= 14) return;
    const { moves } = solve(viewed, { maxLength: best.length - 1, nodes: NODES_PER_VIEW });
    if (moves === null) return;
    const candidate = polish(undo(moves));
    if (candidate.length < best.length) best = candidate;
  };
  for (const view of views) {
    const rotated = viewCube(cube, view);
    improve(rotated, (m) => unviewMoves(m, view));
    improve(invertCube(rotated), (m) => unviewMoves(uninvertMoves(m), view));
    if (best.length <= 14) break;
  }
  return best;
}

for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  const moves = solveCube(cube);
  if (!cube.clone().apply(moves).isSolved()) throw new Error(`${id}: internal error — answer does not solve the cube`);
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), moves.map(moveName).join(' ') + '\n');
}
