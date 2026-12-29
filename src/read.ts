const $ = <T extends HTMLElement = HTMLElement>(s: string) =>
  document.querySelector<T>(s)!;
const toc = $("#toc"),
  toggle = $(".mobileToc");
function openMenu(open: boolean) {
  toc.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", String(open));
}
toggle.onclick = () => openMenu(!toc.classList.contains("open"));
toc.onclick = () => openMenu(false);
let items = [...toc.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')];
const key = "read:" + location.pathname;
const progress = $("#progress");
let last = scrollY;
function track() {
  if (Math.abs(scrollY - last) > 8) {
    document.body.classList.toggle("down", scrollY > last && scrollY > 300);
    last = scrollY;
  }
  let active = items
    .filter(
      (a) =>
        (document
          .getElementById(decodeURIComponent(a.hash.slice(1)))
          ?.getBoundingClientRect().top ?? 999) < 120,
    )
    .pop();
  items.forEach((a) => a.classList.toggle("active", a === active));
  progress.style.width =
    Math.min(
      100,
      (100 * scrollY) /
        Math.max(1, document.documentElement.scrollHeight - innerHeight),
    ) + "%";
}
addEventListener("scroll", track);
addEventListener("pagehide", () => {
  localStorage[key] =
    scrollY + innerHeight >= document.body.scrollHeight - 30 ? 0 : scrollY;
});
addEventListener("load", () => {
  if (!location.hash && Number(localStorage[key]) > 400 && !scrollY)
    scrollTo(0, Number(localStorage[key]));
  track();
  document.body.classList.remove("down");
});
const box = $<HTMLDialogElement>("#lightbox");
let photos = Array.from(
  document.querySelectorAll<HTMLImageElement>(".prose img"),
);
let index = 0;
function show(n: number) {
  index = (n + photos.length) % photos.length;
  const img = photos[index];
  $("#lightbox div").textContent =
    img.alt + "　" + (index + 1) + " / " + photos.length;
  $<HTMLImageElement>("#lightbox img").src = img.src;
  if (!box.open) box.showModal();
}
function bindPhotos() {
  photos.forEach((img, n) => {
    img.tabIndex = 0;
    img.loading = "lazy";
    img.onclick = () => show(n);
    img.onkeydown = (e) => {
      if (e.key === "Enter") show(n);
    };
  });
}
bindPhotos();
document.addEventListener("journal-unlocked", () => {
  items = [...toc.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')];
  photos = Array.from(
    document.querySelectorAll<HTMLImageElement>(".prose img"),
  );
  bindPhotos();
  track();
});
const buttons = box.querySelectorAll("button");
buttons[0].onclick = () => box.close();
buttons[1].onclick = () => show(index - 1);
buttons[2].onclick = () => show(index + 1);
box.onclick = (e) => {
  if (e.target === box || e.target instanceof HTMLImageElement) box.close();
};
box.onkeydown = (e) => {
  if (e.key === "ArrowRight") show(index + 1);
  if (e.key === "ArrowLeft") show(index - 1);
};
let x = 0;
box.ontouchstart = (e) => (x = e.touches[0].clientX);
box.ontouchend = (e) => {
  let dx = x - e.changedTouches[0].clientX;
  if (Math.abs(dx) > 65) show(index + Math.sign(dx));
};
