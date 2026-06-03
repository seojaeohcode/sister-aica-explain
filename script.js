const tabs = Array.from(document.querySelectorAll("[data-tab]"));
const panels = Array.from(document.querySelectorAll("[data-panel]"));
const pager = document.querySelector(".pager");
const tabIds = tabs.map((tab) => tab.dataset.tab);

function refreshIcons() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

function keepTabInView(tab, behavior = "smooth") {
  const tabbar = tab?.closest(".tabbar");
  if (!tabbar || tabbar.scrollWidth <= tabbar.clientWidth) return;

  const targetLeft = tab.offsetLeft - (tabbar.clientWidth - tab.offsetWidth) / 2;
  tabbar.scrollTo({
    left: Math.max(0, targetLeft),
    behavior,
  });
}

function selectTab(id, options = {}) {
  const nextId = tabIds.includes(id) ? id : "intro";
  let activeTab = null;

  tabs.forEach((tab) => {
    const isActive = tab.dataset.tab === nextId;
    tab.classList.toggle("is-active", isActive);
    tab.setAttribute("aria-selected", String(isActive));
    tab.tabIndex = isActive ? 0 : -1;
    if (isActive) activeTab = tab;
  });

  panels.forEach((panel) => {
    const isActive = panel.dataset.panel === nextId;
    panel.classList.toggle("is-active", isActive);
    panel.hidden = !isActive;
  });

  document.body.dataset.view = nextId;
  if (pager) {
    pager.hidden = nextId === "intro";
  }

  if (options.updateHash !== false) {
    history.replaceState(null, "", nextId === "intro" ? location.pathname : `#${nextId}`);
  }

  if (options.scroll !== false) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  refreshIcons();
  keepTabInView(activeTab, options.scroll === false ? "auto" : "smooth");
}

function moveTab(direction) {
  const current = tabs.findIndex((tab) => tab.classList.contains("is-active"));
  const offset = direction === "next" ? 1 : -1;
  const next = (current + offset + tabs.length) % tabs.length;
  selectTab(tabs[next].dataset.tab);
  tabs[next].focus({ preventScroll: true });
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => selectTab(tab.dataset.tab));
  tab.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      moveTab("next");
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      moveTab("prev");
    }
  });
});

document.querySelectorAll("[data-direction]").forEach((button) => {
  button.addEventListener("click", () => moveTab(button.dataset.direction));
});

document.querySelectorAll("[data-copy-target]").forEach((button) => {
  button.addEventListener("click", async () => {
    const target = document.getElementById(button.dataset.copyTarget);
    const text = target?.innerText.trim();
    if (!text) return;
    const originalHtml = button.innerHTML;

    try {
      await navigator.clipboard.writeText(text);
      button.classList.add("is-copied");
      button.innerHTML = '<i data-lucide="check"></i>복사됨';
      refreshIcons();
      window.setTimeout(() => {
        button.classList.remove("is-copied");
        button.innerHTML = originalHtml;
        refreshIcons();
      }, 1400);
    } catch {
      button.textContent = "복사 실패";
    }
  });
});

window.addEventListener("hashchange", () => {
  const id = window.location.hash.replace("#", "");
  selectTab(tabIds.includes(id) ? id : "intro", { updateHash: false, scroll: false });
});

const initialHash = window.location.hash.replace("#", "");
selectTab(tabIds.includes(initialHash) ? initialHash : "intro", {
  updateHash: false,
  scroll: false,
});
refreshIcons();
