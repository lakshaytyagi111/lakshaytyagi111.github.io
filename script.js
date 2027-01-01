/*
  PERSONALISE THESE VALUES BEFORE PUBLISHING.
  Keep the full Spotify share URL (playlist or album) here; the script builds
  the Spotify embed URL for you. No API key is required for a standard embed.
*/
const SITE_CONFIG = {
  calendarUrl: "https://calendar.notion.so/meet/lakshay_tyagi111/meet",
  spotifyProfileUrl: "https://open.spotify.com/user/31mdtepumjeu7q4nmgokf5uj2oue?si=522f612ef2724f6e",
  spotifyPlaylistUrl: "https://open.spotify.com/playlist/37i9dQZEVXgyUBb9fzAfz0?si=3464affa9fbf42db"
};

const isPlaceholder = (value) => !value || value.startsWith("PASTE_YOUR_");

function setExternalLink(selector, url, fallback) {
  document.querySelectorAll(selector).forEach((link) => {
    if (isPlaceholder(url)) {
      link.href = fallback;
    } else {
      link.href = url;
    }
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  });
}

function getSpotifyEmbedUrl(shareUrl) {
  try {
    const parsed = new URL(shareUrl);
    if (!["open.spotify.com", "spotify.link"].some((host) => parsed.hostname === host || parsed.hostname.endsWith(`.${host}`))) {
      return null;
    }

    // spotify.link short links need to be replaced with a regular open.spotify.com share URL.
    if (parsed.hostname === "spotify.link") return null;

    const parts = parsed.pathname.split("/").filter(Boolean);
    if (parts[0] === "embed" && parts[1] && parts[2]) {
      return `https://open.spotify.com/${parts.join("/")}?utm_source=generator&theme=0`;
    }

    const supportedTypes = ["playlist", "album", "track", "episode", "show"];
    if (!supportedTypes.includes(parts[0]) || !parts[1]) return null;
    return `https://open.spotify.com/embed/${parts[0]}/${parts[1]}?utm_source=generator&theme=0`;
  } catch {
    return null;
  }
}

function initialiseSpotify() {
  const profileUrl = isPlaceholder(SITE_CONFIG.spotifyProfileUrl)
    ? "https://open.spotify.com/"
    : SITE_CONFIG.spotifyProfileUrl;
  setExternalLink(".spotify-profile, .spotify-social", profileUrl, "https://open.spotify.com/");

  const embed = document.getElementById("spotify-embed");
  const emptyState = document.getElementById("spotify-empty");
  const embedUrl = isPlaceholder(SITE_CONFIG.spotifyPlaylistUrl)
    ? null
    : getSpotifyEmbedUrl(SITE_CONFIG.spotifyPlaylistUrl);

  if (embedUrl) {
    embed.src = embedUrl;
    embed.hidden = false;
    emptyState.hidden = true;
  } else {
    embed.hidden = true;
    emptyState.hidden = false;
  }
}

function initialiseCalendar() {
  const calendarLinks = document.querySelectorAll(".calendar-link");
  calendarLinks.forEach((link) => {
    if (!isPlaceholder(SITE_CONFIG.calendarUrl)) {
      link.href = SITE_CONFIG.calendarUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    } else {
      // Keep a useful contact action until the booking URL is added.
      link.href = "mailto:tyagilakshay511@gmail.com?subject=Let's%20schedule%20a%20call";
    }
  });
}

function initialiseImages() {
  document.querySelectorAll(".image-slot img").forEach((image) => {
    const slot = image.closest(".image-slot");
    const markMissing = () => slot.classList.add("image-missing");
    image.addEventListener("error", markMissing, { once: true });
    if (image.complete && image.naturalWidth === 0) markMissing();
  });
}

function initialiseNavigation() {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".primary-nav");
  if (!toggle || !nav) return;

  toggle.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!expanded));
    toggle.setAttribute("aria-label", expanded ? "Open navigation" : "Close navigation");
    nav.classList.toggle("is-open", !expanded);
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open navigation");
      nav.classList.remove("is-open");
    });
  });
}

function initialiseRevealEffects() {
  const elements = document.querySelectorAll("[data-reveal]");
  if (!("IntersectionObserver" in window)) {
    elements.forEach((element) => element.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  elements.forEach((element) => observer.observe(element));
}

function initialiseYear() {
  document.getElementById("current-year").textContent = new Date().getFullYear();
}

document.addEventListener("DOMContentLoaded", () => {
  initialiseSpotify();
  initialiseCalendar();
  initialiseImages();
  initialiseNavigation();
  initialiseRevealEffects();
  initialiseYear();
});
