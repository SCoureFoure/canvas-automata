import { lifeSeed, wireworldSeed, antSeed, sandSeed } from './seeds.mjs';
import { step as lifeStep } from './engines/life.mjs';
import { step as wireworldStep } from './engines/wireworld.mjs';
import { step as antStep } from './engines/ant.mjs';
import { step as sandStep } from './engines/sand.mjs';
import { draw } from './render.mjs';

const SCENES = {
  life:      { label: "Conway's Life", seed: lifeSeed,      step: lifeStep,      cellSize: 8, palette: ['#101014', '#4ade80'] },
  wireworld: { label: 'Wireworld',     seed: wireworldSeed, step: wireworldStep, cellSize: 16, palette: ['#101014', '#7c5a1e', '#60a5fa', '#f8fafc'] },
  ant:       { label: "Langton's Ant", seed: antSeed,       step: antStep,       cellSize: 6, palette: ['#101014', '#f59e0b'],
               overlay: (ctx, meta, cs) => {
                 ctx.fillStyle = '#ef4444';
                 ctx.fillRect(meta.ant.x * cs, meta.ant.y * cs, cs, cs);
               } },
  sand:      { label: 'Falling Sand',  seed: sandSeed,      step: sandStep,      cellSize: 10, palette: ['#101014', '#6b7280', '#eab308', '#3b82f6'] },
};

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const sceneSelect = document.getElementById('scene');
const playButton = document.getElementById('play');
const stepButton = document.getElementById('step');
const resetButton = document.getElementById('reset');

for (const key of Object.keys(SCENES)) {
  const option = document.createElement('option');
  option.value = key;
  option.textContent = SCENES[key].label;
  sceneSelect.appendChild(option);
}

let sceneKey;
let state; // { grid, meta }
let playing = false;

function loadScene(key) {
  sceneKey = key;
  state = SCENES[key].seed();
  sceneSelect.value = key;
}

function render() {
  const scene = SCENES[sceneKey];
  canvas.width = state.grid.w * scene.cellSize;
  canvas.height = state.grid.h * scene.cellSize;
  draw(ctx, state.grid, scene.palette, scene.cellSize);
  if (scene.overlay) scene.overlay(ctx, state.meta, scene.cellSize);
}

function doStep() {
  const scene = SCENES[sceneKey];
  state = scene.step(state.grid, state.meta);
}

function setPlaying(next) {
  playing = next;
  playButton.textContent = playing ? 'Pause' : 'Play';
}

function loop() {
  if (playing) {
    doStep();
    render();
  }
  requestAnimationFrame(loop);
}

sceneSelect.addEventListener('change', () => {
  setPlaying(false);
  loadScene(sceneSelect.value);
  render();
});

playButton.addEventListener('click', () => {
  setPlaying(!playing);
});

stepButton.addEventListener('click', () => {
  doStep();
  render();
});

resetButton.addEventListener('click', () => {
  setPlaying(false);
  loadScene(sceneKey);
  render();
});

const params = new URLSearchParams(window.location.search);
const requestedScene = params.get('scene');
// UNDECIDED: contract does not say what happens when ?scene= names an unknown key; falling back to the default (life) here.
const initialScene = requestedScene && SCENES[requestedScene] ? requestedScene : 'life';
loadScene(initialScene);

const stepsParam = params.get('steps');
const steps = stepsParam ? parseInt(stepsParam, 10) : 0;
for (let i = 0; i < steps; i++) {
  doStep();
}

setPlaying(false);
render();

window.__ready = true;

requestAnimationFrame(loop);
