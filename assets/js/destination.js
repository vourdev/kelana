/**
 * Kelana — destination gallery page.
 *
 * Reads ?place=<key> from the URL, loads that destination from
 * assets/data/data.json, and renders its images in a masonry grid
 * with a skeleton placeholder per image.
 */
document.addEventListener("DOMContentLoaded", () => {
  const titleEl = document.getElementById("destination-title");
  const gridEl = document.getElementById("masonry-grid");
  const loadingEl = document.getElementById("loading-message");
  const errorEl = document.getElementById("error-message");

  if (!titleEl || !gridEl) return;

  function showError(message) {
    console.error(`[Kelana] ${message}`);
    loadingEl.hidden = true;
    titleEl.hidden = true;
    titleEl.nextElementSibling?.setAttribute("hidden", "");
    errorEl.hidden = false;
    document.title = "Kelana - Destination not found";
  }

  // data.json links full-size Pexels originals (several MB each).
  // Ask the Pexels CDN for a compressed copy sized for a gallery column.
  function optimizeUrl(url) {
    if (!url.startsWith("https://images.pexels.com/") || url.includes("?")) return url;
    return `${url}?auto=compress&cs=tinysrgb&w=900`;
  }

  function renderGallery(destination) {
    document.title = `Kelana - ${destination.title}`;
    titleEl.textContent = destination.title;

    const fragment = document.createDocumentFragment();

    destination.images.forEach((url, index) => {
      const wrapper = document.createElement("div");
      wrapper.className = "image-wrapper skeleton-loading";
      wrapper.style.setProperty("--i", index);

      const img = document.createElement("img");
      img.alt = `${destination.title} photo ${index + 1}`;
      img.loading = index < 6 ? "eager" : "lazy";
      img.decoding = "async";

      img.addEventListener("load", () => {
        wrapper.classList.remove("skeleton-loading");
        img.classList.add("animate-in");
      });

      img.addEventListener("error", () => {
        wrapper.classList.remove("skeleton-loading");
        wrapper.classList.add("image-error");
        wrapper.insertAdjacentHTML(
          "beforeend",
          '<i class="ri-image-line" aria-hidden="true"></i>'
        );
        console.warn(`[Kelana] Failed to load image: ${url}`);
      });

      img.src = optimizeUrl(url);
      wrapper.appendChild(img);
      fragment.appendChild(wrapper);
    });

    gridEl.appendChild(fragment);
    loadingEl.hidden = true;
  }

  async function init() {
    const placeKey = new URLSearchParams(window.location.search).get("place");

    if (!placeKey) {
      showError("No destination specified.");
      return;
    }

    try {
      const response = await fetch("assets/data/data.json");
      if (!response.ok) throw new Error(`data.json responded with ${response.status}`);

      const data = await response.json();
      const destination = data[placeKey.toLowerCase()];

      if (!destination || !Array.isArray(destination.images)) {
        throw new Error(`Destination "${placeKey}" not found in data.json`);
      }

      renderGallery(destination);
    } catch (error) {
      showError(error.message);
    }
  }

  init();
});
