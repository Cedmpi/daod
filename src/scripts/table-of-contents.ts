interface Options {
  /** The <ul> that receives the links. */
  list: HTMLElement;
  /** The element that scrolls when the list is too long. */
  scroller: HTMLElement;
  /** Called after a link was clicked. */
  onSelect?: () => void;
}

/** A heading counts as reached once it is this close to the top (just below the header). */
const TOP_OFFSET = 100;

/**
 * Fills a list with links to the page's h3 headings and highlights the link of
 * the section currently being read.
 */
export function initTableOfContents({ list, scroller, onSelect }: Options) {
  const headings = [...document.querySelectorAll<HTMLElement>("h3[id]")];

  const links = headings.map((heading) => {
    const link = document.createElement("a");
    link.href = `#${heading.id}`;
    link.textContent = heading.dataset.short || heading.textContent;
    link.className =
      "block py-0.5 hover:underline transition-colors aria-[current]:text-blue-600 dark:aria-[current]:text-blue-400";

    const item = document.createElement("li");
    item.append(link);
    list.append(item);
    return link;
  });

  let current = -1;
  let clicked = -1;

  const findCurrent = () => {
    // The last sections can't scroll up to the top of the window, so the line
    // a heading has to pass moves down over the final screen of scrolling.
    const maxScroll = document.documentElement.scrollHeight - innerHeight;
    const lastScreen = Math.min(innerHeight, maxScroll);
    const remaining = maxScroll - scrollY;
    const progress =
      lastScreen > 0 ? Math.min(1, Math.max(0, 1 - remaining / lastScreen)) : 0;
    const line = TOP_OFFSET + (innerHeight - TOP_OFFSET) * progress;

    return headings.findLastIndex((h) => h.getBoundingClientRect().top <= line);
  };

  /** Scrolls the list, not the page, so the highlighted link is visible. */
  const revealCurrent = () => {
    const link = links[current];
    if (!link) {
      scroller.scrollTop = 0;
      return;
    }
    const box = scroller.getBoundingClientRect();
    const rect = link.getBoundingClientRect();
    if (rect.top < box.top || rect.bottom > box.bottom) {
      scroller.scrollTop += rect.top - box.top - (box.height - rect.height) / 2;
    }
  };

  const update = () => {
    const next = clicked >= 0 ? clicked : findCurrent();
    if (next === current) return;

    links[current]?.removeAttribute("aria-current");
    links[next]?.setAttribute("aria-current", "true");
    current = next;
    revealCurrent();
  };

  let queued = false;
  const queueUpdate = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      update();
    });
  };

  addEventListener("scroll", queueUpdate, { passive: true });
  addEventListener("resize", queueUpdate);
  update();

  // A clicked link stays highlighted until the reader scrolls on their own.
  for (const type of ["wheel", "touchmove", "pointerdown", "keydown"]) {
    addEventListener(type, () => (clicked = -1), { passive: true });
  }

  list.addEventListener("click", (e) => {
    const link = (e.target as HTMLElement).closest("a");
    if (!link) return;
    e.preventDefault();
    clicked = links.indexOf(link);
    update();
    headings[clicked]?.scrollIntoView({ behavior: "smooth" });
    history.replaceState(null, "", link.getAttribute("href")!);
    onSelect?.();
  });

  return { revealCurrent };
}
