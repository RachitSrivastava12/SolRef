// Progressive enhancement for statically rendered reference pages:
// copy buttons and the "On this page" scroll-spy. Pages work without it.

for (const button of document.querySelectorAll<HTMLButtonElement>("[data-copy-target]")) {
  button.addEventListener("click", async () => {
    const target = document.getElementById(button.dataset.copyTarget ?? "");
    if (!target) return;
    try {
      await navigator.clipboard.writeText(target.textContent ?? "");
      const label = button.lastChild;
      const previous = label?.textContent;
      if (label) label.textContent = "Copied";
      button.style.color = "var(--neon-green)";
      setTimeout(() => { if (label && previous) label.textContent = previous; button.style.color = ""; }, 1800);
    } catch {
      /* clipboard unavailable (permissions / insecure context) */
    }
  });
}

const toc = document.querySelector<HTMLElement>("[data-toc]");
if (toc) {
  const links = [...toc.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')];
  const sections = links
    .map((link) => document.getElementById(decodeURIComponent(link.hash.slice(1))))
    .filter((el): el is HTMLElement => !!el);
  const setActive = (id: string) => {
    for (const link of links) {
      const on = link.hash.slice(1) === id;
      link.classList.toggle("on", on);
      if (on) link.setAttribute("aria-current", "location"); else link.removeAttribute("aria-current");
    }
  };
  const observer = new IntersectionObserver((entries) => {
    const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
    if (visible[0]) setActive(visible[0].target.id);
  }, { rootMargin: "-96px 0px -65% 0px", threshold: 0 });
  sections.forEach((section) => observer.observe(section));
}
