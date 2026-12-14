// Code both entry points need (in a real app: the bundled framework, request layer, etc.).
window.shared = {
  greet: (who) => `Hello from shared.js, loaded by ${who}`,
};
