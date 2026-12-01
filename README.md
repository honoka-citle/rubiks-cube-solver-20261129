# Rubik's Cube Solver — Two-Phase Search, Twelve Views, Counted Nodes

[![make.fun · rubiks-cube-solver-01-run-20261129](https://make.fun/badge/rubiks-cube-solver-01-run-20261129.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/honoka-citle/rubiks-cube-solver-20261129/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/honoka-citle/rubiks-cube-solver-20261129/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)

An entry for the make.fun bounty [Build the best Rubik's Cube solver, 29 November 2026](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129): one program that answers a set of 10 scrambled 3x3x3 cubes with move strings as short as it can make them, in the half-turn metric.

## How it works

`main.ts` (Node 22, standard library only) reads each `/input/<id>/cube.txt`, solves the cube, and writes `/output/<id>/solution.txt`.

The search is Herbert Kociemba's two-phase algorithm (cubejs lineage — see `NOTICE`), but it refuses to stop at its first solution, and it does not look at the cube from one side only:

- **Twelve views per cube.** Phase 1 of the two-phase search is tied to one axis, so the same cube picked up another way — each face in turn on top, by exact whole-cube rotation (conjugation `R·C·R⁻¹` at the cubie level) — is a genuinely different search, and so is the inverse cube. All six rotations and their inverses are searched, and every solution found is translated back to the original cube.
- **Counted nodes, never the clock.** Each view gets a fixed node budget of 3,000,000 search nodes, and each later search is capped one move under the best length so far, so it only ever looks for something strictly shorter. Two runs agree byte for byte.
- **Polishing.** Finished solutions are shortened by merging same-face neighbours and commuting opposite faces into new merges, without changing the cube they solve.
- The search stops early at 14 moves, the lowest par in a set, where nothing shorter can score more. Every answer is verified against the cube before it is written out.

Run it locally on the practice set:

```sh
mkdir -p out && MAKEFUN_INPUT_DIR=<kit>/practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Licence

MIT — see [LICENSE](LICENSE). The two-phase core derives from cubejs, MIT as well — see [NOTICE](NOTICE).
