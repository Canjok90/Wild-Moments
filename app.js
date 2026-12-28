(() => {
  const entries = Array.isArray(window.WILD_MOMENTS) ? window.WILD_MOMENTS : [];
  const locale = window.WildMomentsLocale || { get: () => "ru", text: (key, fallback) => fallback, entry: (item) => item, apply: () => {} };
  locale.apply();
  document.querySelectorAll('a[href^="index.html"]').forEach((link) => {
    const target = new URL(link.getAttribute("href"), location.href);
    target.searchParams.set("lang", locale.get());
    link.href = target.pathname.split("/").pop() + target.search + target.hash;
  });
  const imageFallback = "landscape-placeholder.svg";

  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);

  const cardMarkup = (rawEntry, extraClass = "") => { const entry = locale.entry(rawEntry); const isDemo = rawEntry.isDemo === true || rawEntry.id.startsWith("demo-"); return `
    <article class="entry-card ${extraClass}">
      <a class="entry-image image-trigger" href="story.html?entry=${encodeURIComponent(entry.id)}&lang=${locale.get()}" data-image="${escapeHtml(entry.image)}" data-alt="${escapeHtml(entry.alt)}" data-caption="${escapeHtml(entry.title)}" aria-label="${escapeHtml(locale.text("openPhoto", "Открыть фотографию"))}: ${escapeHtml(entry.title)}">
        <img src="${escapeHtml(entry.image)}" alt="${escapeHtml(entry.alt)}" loading="lazy" />
        <span class="image-open" aria-hidden="true">↗</span>
        ${isDemo ? `<span class="demo-tag">${escapeHtml(locale.text("demoTag", "ДЕМО"))}</span>` : ""}
      </a>
      <div class="entry-meta"><span>${escapeHtml(entry.label)}</span><span>${escapeHtml(entry.date)}</span></div>
      <h3><a href="story.html?entry=${encodeURIComponent(entry.id)}&lang=${locale.get()}">${escapeHtml(entry.title)}</a></h3>
      <p class="entry-location">⌖ ${escapeHtml(entry.location)}</p>
      <p class="entry-excerpt">${escapeHtml(entry.excerpt)}</p>
      <a class="entry-more" href="story.html?entry=${encodeURIComponent(entry.id)}&lang=${locale.get()}">${escapeHtml(locale.text("readEntry", "Читать запись"))} <span aria-hidden="true">↗</span></a>
    </article>`; };

  function renderCollection(name, filter = "all") {
    const target = document.querySelector(`[data-entry-list="${name}"]`);
    if (!target) return;
    const matching = entries.filter((entry) => entry.collections.includes(name) && (filter === "all" || entry.category === filter));
    target.innerHTML = matching.length
      ? matching.map((entry) => cardMarkup(entry, name === "moments" ? "moment-card" : "")).join("")
      : `<p class="empty-state">${escapeHtml(locale.text("emptyState", "Пока нет записей в этой категории."))}</p>`;
  }

  let activeFilter = "all";
  document.querySelectorAll("[data-entry-list]").forEach((list) => renderCollection(list.dataset.entryList));
  window.addEventListener("wildmoments:localechange", () => {
    document.querySelectorAll("[data-entry-list]").forEach((list) => {
      renderCollection(list.dataset.entryList, list.dataset.entryList === "journal" ? activeFilter : "all");
    });
  });

  document.querySelectorAll(".filter-button").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".filter-button").forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      activeFilter = button.dataset.filter;
      renderCollection("journal", activeFilter);
    });
  });

  const menuToggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".site-nav");
  if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!expanded));
      nav.classList.toggle("is-open", !expanded);
    });
    nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
      menuToggle.setAttribute("aria-expanded", "false");
      nav.classList.remove("is-open");
    }));
  }

  const dialog = document.querySelector(".lightbox");
  if (dialog) {
    const photo = dialog.querySelector("img");
    const caption = dialog.querySelector("figcaption");
    let gallery = [];
    let currentIndex = 0;
    const show = (index) => {
      if (!gallery.length) return;
      currentIndex = (index + gallery.length) % gallery.length;
      const item = gallery[currentIndex];
      photo.src = item.image;
      photo.alt = item.alt;
      caption.textContent = item.caption;
    };
    document.addEventListener("click", (event) => {
      const trigger = event.target.closest(".image-trigger");
      if (!trigger) return;
      event.preventDefault();
      gallery = [...document.querySelectorAll(".image-trigger")].map((item) => ({
        image: item.dataset.image,
        alt: item.dataset.alt || "",
        caption: item.dataset.caption || ""
      }));
      show(gallery.findIndex((item) => item.image === trigger.dataset.image));
      dialog.showModal();
    });
    dialog.querySelector(".lightbox-close").addEventListener("click", () => dialog.close());
    dialog.querySelector(".lightbox-prev").addEventListener("click", () => show(currentIndex - 1));
    dialog.querySelector(".lightbox-next").addEventListener("click", () => show(currentIndex + 1));
    dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
  }

  document.querySelectorAll("img").forEach((img) => {
    img.addEventListener("error", () => {
      if (!img.src.endsWith(imageFallback)) img.src = imageFallback;
    }, { once: true });
  });
  document.querySelectorAll("[data-year]").forEach((node) => { node.textContent = new Date().getFullYear(); });
})();
