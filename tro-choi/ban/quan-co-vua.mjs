// Original, font-independent silhouettes drawn on a 48 × 48 grid.
const bodies = {
  k: "M15 32H33L37 22C40 15 32 11 27 17L24 22L21 17C16 11 8 15 11 22Z M16 32H32L34 37H14Z",
  q: "M14 33L8 16L17 23L24 10L31 23L40 16L34 33Z M14 33H34L36 37H12Z",
  r: "M11 10H18V16H21V10H27V16H30V10H37V21L32 26V34H16V26L11 21Z M16 34H32L36 37H12Z",
  b: "M13 31C14 26 17 24 19 23C14 20 16 14 24 8C32 14 34 20 29 23C31 25 34 27 35 31L33 35H15Z",
  n: "M13 35C13 26 19 22 24 18L18 20L12 25L7 22L10 16L19 10L19 6L25 9C36 10 39 22 35 35Z",
  p: "M17 34C17 30 19 26 21 22A6 6 0 1 1 27 22C29 26 31 30 31 34Z",
};
const detail = {
  k: "M24 7V16M20 11H28M15 28H33",
  q: "M15 29H33",
  r: "M12 21H36M17 29H31",
  b: "M26 12L22 19M16 31H32",
  n: "M16 15H17M26 12C31 15 33 20 33 24",
  p: "M19 30H29",
};
const ns = "http://www.w3.org/2000/svg";
export function quanCoVua(type, color) {
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 48 48");
  svg.setAttribute("class", "chess-piece " + (color === "w" ? "chess-white" : "chess-black"));
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  function path(d, className) {
    const node = document.createElementNS(ns, "path");
    node.setAttribute("d", d);
    if (className) node.setAttribute("class", className);
    svg.append(node);
  }
  path(bodies[type]);
  path("M14 35H34L37 39V43H11V39Z");
  path(detail[type], "chess-detail");
  return svg;
}
