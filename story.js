(() => {
  const entries = Array.isArray(window.WILD_MOMENTS) ? window.WILD_MOMENTS : [];
  const locale = window.WildMomentsLocale || { get: () => "ru", text: (key, fallback) => fallback, entry: (item) => item, apply: () => {} };
  locale.apply();
  document.querySelectorAll('a[href^="index.html"]').forEach((link) => {
    const target = new URL(link.getAttribute("href"), location.href);
    target.searchParams.set("lang", locale.get());
    link.href = target.pathname.split("/").pop() + target.search + target.hash;
  });
  const id = new URLSearchParams(window.location.search).get("entry");
  const rawEntry = entries.find((item) => item.id === id);
  const entry = rawEntry ? locale.entry(rawEntry) : null;
  if (!entry) {
    document.title = locale.text("notFoundTitle", "Запись не найдена — Wild Moments");
    document.querySelector("#story-label").textContent = locale.text("notFoundLabel", "Страница не найдена");
    document.querySelector("#story-title").textContent = locale.text("notFoundTitle", "Запись не найдена");
    document.querySelector("#story-meta").textContent = locale.text("notFoundBody", "Возможно, ссылка устарела или запись была удалена.");
    document.querySelector("#story-image").hidden = true;
    document.querySelector("#story-caption").hidden = true;
    document.querySelector("#story-text").textContent = "";
    return;
  }
  document.title = `${entry.title} — Wild Moments`;
  document.querySelector("#story-title").textContent = entry.title;
  document.querySelector("#story-label").textContent = `${entry.label} · ${locale.text("demoTemplate", "ДЕМО-ШАБЛОН")}`;
  document.querySelector("#story-meta").textContent = `${entry.date}  ·  ${entry.location}`;
  const image = document.querySelector("#story-image");
  image.src = entry.image;
  image.alt = entry.alt;
  image.addEventListener("error", () => { image.src = "landscape-placeholder.svg"; }, { once: true });
  document.querySelector("#story-caption").textContent = locale.text("demoPhotoCaption", "Демонстрационная фотография — замените своей.");
  const body = document.querySelector("#story-text");
  entry.body.split("\n\n").forEach((paragraph) => {
    const node = document.createElement("p");
    node.textContent = paragraph;
    body.append(node);
  });
  document.querySelectorAll("[data-year]").forEach((node) => { node.textContent = new Date().getFullYear(); });
})();
