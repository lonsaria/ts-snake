import "./assets/styles/styles.scss";

import { Renderer } from "./game/renderer";

const canvas = document.getElementById("game") as HTMLCanvasElement;
const renderer = new Renderer(canvas, 20);

renderer.clear();
renderer.drawGrid();
