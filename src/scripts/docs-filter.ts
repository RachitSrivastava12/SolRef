// Category filter on /docs. Without JS every group is shown; with JS the
// pills filter in place and keep ?cat= in the URL (shareable, back-compatible).
const pills = [...document.querySelectorAll<HTMLButtonElement>("[data-cat-filter]")];
const groups = [...document.querySelectorAll<HTMLElement>("[data-cat-group]")];

function apply(cat: string) {
  const known = pills.some((p) => p.dataset.catFilter === cat);
  const active = known ? cat : "All";
  for (const pill of pills) {
    const on = pill.dataset.catFilter === active;
    pill.classList.toggle("on", on);
    pill.setAttribute("aria-pressed", String(on));
  }
  for (const group of groups) group.hidden = active !== "All" && group.dataset.catGroup !== active;
}

for (const pill of pills) {
  pill.addEventListener("click", () => {
    const cat = pill.dataset.catFilter ?? "All";
    const url = new URL(window.location.href);
    if (cat === "All") url.searchParams.delete("cat"); else url.searchParams.set("cat", cat);
    history.replaceState(null, "", url);
    apply(cat);
  });
}
apply(new URLSearchParams(window.location.search).get("cat") ?? "All");
