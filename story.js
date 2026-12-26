(() => {
  const entries = Array.isArray(window.WILD_MOMENTS) ? window.WILD_MOMENTS : [];
  const id = new URLSearchParams(window.location.search).get("entry");
  const entry = entries.find((item) => item.id === id) || entries[0];
  if (!entry) return;
  document.title = `${entry.title} — Wild Moments`;
  document.querySelector("#story-title").textContent = entry.title;
  document.querySelector("#story-label").textContent = `${entry.label} · ДЕМО-ШАБЛОН`;
  document.querySelector("#story-meta").textContent = `${entry.date}  ·  ${entry.location}`;
  const image = document.querySelector("#story-image");
  image.src = entry.image;
  image.alt = entry.alt;
  image.addEventListener("error", () => { image.src = "assets/landscape-placeholder.svg"; }, { once: true });
  document.querySelector("#story-caption").textContent = "Демонстрационная фотография — замените своей.";
  const body = document.querySelector("#story-text");
  entry.body.split("\n\n").forEach((paragraph) => {
    const node = document.createElement("p");
    node.textContent = paragraph;
    body.append(node);
  });
  document.querySelectorAll("[data-year]").forEach((node) => { node.textContent = new Date().getFullYear(); });
})();
