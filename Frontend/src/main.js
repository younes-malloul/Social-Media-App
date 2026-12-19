// Entry point: mount the App into the #app element. All behaviour
// lives in app.js, the pages and the components.
import "./style.css";
import { App } from "./app.js";

new App(document.getElementById("app")).mount();
