(() => {
  const entries = Array.isArray(window.WILD_MOMENTS) ? window.WILD_MOMENTS : [];
  const locale = window.WildMomentsLocale || {
    get: () => "ru",
    text: (key, fallback) => fallback,
    entry: (item) => item,
    apply: () => {}
  };

  locale.apply();

  document.querySelectorAll('a[href^="index.html"]').forEach((link) => {
    const target = new URL(link.getAttribute("href"), location.href);
    target.searchParams.set("lang", locale.get());
    link.href = target.pathname.split("/").pop() + target.search + target.hash;
  });

  const id = new URLSearchParams(window.location.search).get("entry");
  const rawEntry = entries.find((item) => item.id === id);

  function renderStory() {
    locale.apply();
    const entry = rawEntry ? locale.entry(rawEntry) : null;
    const image = document.querySelector("#story-image");
    const caption = document.querySelector("#story-caption");
    const body = document.querySelector("#story-text");

    body.replaceChildren();

    if (!entry) {
      document.title = locale.text("notFoundTitle", "Запись не найдена — Wild Moments");
      document.querySelector("#story-label").textContent = locale.text("notFoundLabel", "Страница не найдена");
      document.querySelector("#story-title").textContent = locale.text("notFoundTitle", "Запись не найдена");
      document.querySelector("#story-meta").textContent = locale.text("notFoundBody", "Возможно, ссылка устарела или запись была удалена.");
      image.hidden = true;
      caption.hidden = true;
      return;
    }

    document.title = `${entry.title} — Wild Moments`;
    document.querySelector("#story-title").textContent = entry.title;
    const isDemo = entry.isDemo === true || entry.id.startsWith("demo-");
    document.querySelector("#story-label").textContent = isDemo ? `${entry.label} · ${locale.text("demoTemplate", "ДЕМО-ШАБЛОН")}` : entry.label;
    document.querySelector("#story-meta").textContent = `${entry.date}  ·  ${entry.location}`;

    image.hidden = false;
    image.classList.toggle("shanghai-image", entry.id === "shanghai-2026");
    image.src = entry.image;
    image.alt = entry.alt;
    image.onerror = () => { image.src = "landscape-placeholder.svg"; };

    caption.hidden = !isDemo;
    caption.textContent = isDemo ? locale.text("demoPhotoCaption", "Демонстрационная фотография — замените своей.") : "";

    entry.body.split("\n\n").forEach((paragraph) => {
      const node = document.createElement("p");
      node.textContent = paragraph;
      body.append(node);
    });

    document.querySelectorAll("[data-year]").forEach((node) => {
      node.textContent = new Date().getFullYear();
    });
  }

  renderStory();
  window.addEventListener("wildmoments:localechange", renderStory);
})();