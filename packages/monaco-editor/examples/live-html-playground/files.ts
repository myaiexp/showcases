// The playground's starting HTML, CSS and JavaScript

export const HTML = `<main class="card">
  <h1>Hello</h1>
  <button id="go">Clicked 0 times</button>
</main>`;

export const CSS = `body {
  margin: 0;
  height: 100vh;
  display: grid;
  place-items: center;
  background: #1b1d24;
  font-family: system-ui, sans-serif;
}
.card {
  padding: 16px 28px;
  border-radius: 12px;
  background: #3b82f6;
  color: white;
  text-align: center;
}
button {
  font: inherit;
  border: 0;
  border-radius: 6px;
  padding: 4px 10px;
}`;

export const JS = `const button = document.getElementById("go");
let clicks = 0;
button.addEventListener("click", () => {
  clicks += 1;
  button.textContent = "Clicked " + clicks + " times";
});`;
