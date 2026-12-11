const gridApp = document.querySelector("#app");
let galleryFilter = "",
  galleryQuery = "",
  previousScroll = 0,
  pagePath = "";
function headerNav(tab) {
  return (
    '<header class="topline"><div class="shell topinner"><a aria-label="Соседи — атлас экранов" href="index.html">' +
    wordmark +
    '</a><nav class="globalnav" aria-label="Разделы проекта">' +
    [
      ["screens", "index.html", "Экраны"],
      ["system", "system.html", "Дизайн-система"],
      ["brand", "brand.html", "Айдентика"],
    ]
      .map(
        ([key, url, label]) =>
          "<a " +
          (key === tab ? 'aria-current="page"' : "") +
          ' href="' +
          url +
          '">' +
          label +
          "</a>",
      )
      .join("") +
    "</nav></div></header>"
  );
}
const scaleObserver = new ResizeObserver((entries) =>
  entries.forEach(({ target, contentRect }) =>
    target.style.setProperty(
      "--scale",
      Math.min((contentRect.width - 34) / 390, 0.87),
    ),
  ),
);
function drawCards() {
  scaleObserver.disconnect();
  const ids = atlasCards.filter((id) => {
    const s = pages.get(id);
    return (
      (!galleryFilter || s.tab === galleryFilter) &&
      s.title
        .toLocaleLowerCase("ru")
        .includes(galleryQuery.trim().toLocaleLowerCase("ru"))
    );
  });
  const cards = document.querySelector("#cards");
  cards.innerHTML =
    ids
      .map((id) => {
        const s = pages.get(id);
        return (
          '<article class="gallery-card"><div class="preview-window" aria-hidden="true" inert><div class="mini-canvas">' +
          device(s, true) +
          '</div></div><div class="tile-meta"><h3>' +
          s.title +
          "</h3>" +
          icon("arrow", 17) +
          '</div><a class="card-link" href="' +
          go(id) +
          '" aria-label="Открыть макет «' +
          s.title +
          '»"></a></article>'
        );
      })
      .join("") || notice("Экран не найден");
  cards
    .querySelectorAll(".preview-window")
    .forEach((el) => scaleObserver.observe(el));
}
function renderGallery() {
  document.title = "Атлас экранов MVP1 · Соседи";
  gridApp.innerHTML =
    '<section class="atlas-cover"><div class="cover-copy">' +
    cap("Telegram Mini App · MVP1") +
    "<h1>Жизнь посёлка</h1><p>Общая лента, находки и дела соседей из Лесных Ключей.</p>" +
    linkButton("Открыть главную", go("home")) +
    '</div><div class="cover-yard" aria-hidden="true"><div class="yard-orbit"></div><img class="yard-house" src="assets/duplex.svg" alt=""><img class="yard-dog" src="assets/spitz.svg" alt=""><img class="yard-cat" src="assets/cat.svg" alt=""></div></section>' +
    '<div class="gallery-title"><h2>Атлас экранов</h2><label class="gallery-search">' +
    icon("search", 16) +
    '<input aria-label="Найти экран" placeholder="Найти экран" value="' +
    esc(galleryQuery) +
    '"></label></div>' +
    '<div class="gallery-tools">' +
    [
      ["", "Все экраны"],
      ["sections", "Разделы посёлка"],
      ["create", "Публикации"],
      ["profile", "Профиль и права"],
    ]
      .map(
        ([key, label]) =>
          '<button class="filter ' +
          (key === galleryFilter ? "active" : "") +
          '" data-filter="' +
          key +
          '" aria-pressed="' +
          (key === galleryFilter) +
          '">' +
          label +
          "</button>",
      )
      .join("") +
    '</div><div class="cards" id="cards"></div>';
  drawCards();
}
function demoPicker() {
  return (
    '<label class="field demo-select"><span>Просмотр от лица</span><select data-actor>' +
    Object.entries(people)
      .map(
        ([id, p]) =>
          '<option value="' +
          id +
          '"' +
          (community.actor === id ? " selected" : "") +
          ">" +
          p.name +
          " · " +
          (p.editor ? "автор новостей" : p.moderator ? "модератор" : "житель") +
          "</option>",
      )
      .join("") +
    "</select></label>"
  );
}
const shortcuts = [
  ["home", "home", "Главная"],
  ["create", "plus", "Публикация"],
  ["map", "map", "Карта"],
];
function renderDetail(s) {
  scaleObserver.disconnect();
  const screen =
    !community.joined[community.actor] && s.id !== "welcome"
      ? pages.get("welcome")
      : s;
  document.title = screen.title + " · Соседи";
  gridApp.innerHTML =
    '<a class="crumb" href="#gallery">' +
    icon("back", 15) +
    'Все экраны</a><div class="detail-layout"><div class="stage">' +
    device(screen) +
    '</div><aside class="detail-copy">' +
    cap("Telegram Mini App · MVP1") +
    '<h1 class="detail-title">' +
    esc(screen.title) +
    "</h1><p>" +
    esc(screen.note) +
    "</p>" +
    demoPicker() +
    '<div class="jump-set">' +
    shortcuts
      .map(
        ([id, ic, label]) =>
          '<a href="' + go(id) + '">' + icon(ic, 16) + label + "</a>",
      )
      .join("") +
    "</div></aside></div>";
}
function currentPath() {
  return location.hash.startsWith("#screen/")
    ? location.hash.slice(8).split("?")[0]
    : "";
}
function route() {
  const path = currentPath();
  const screen = resolveScreen(path);
  const same = path === pagePath;
  pagePath = path;
  if (path && screen) renderDetail(screen);
  else renderGallery();
  if (!same) window.scrollTo(0, path ? 0 : previousScroll);
}
function toast(text) {
  let n = document.querySelector("#toast");
  if (!n) {
    n = document.createElement("div");
    n.id = "toast";
    n.className = "toast";
    n.setAttribute("role", "status");
    document.body.append(n);
  }
  n.textContent = text;
  n.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => {
    n.hidden = true;
  }, 2800);
}
function changePage(path) {
  if (go(path) === location.hash) route();
  else location.hash = go(path);
}
function actOn(cmd, id) {
  if (cmd === "join") {
    community.joined[community.actor] = true;
    saveCommunity();
    changePage(pagePath === "welcome" ? "home" : pagePath);
    return;
  }
  const e = entry(id);
  if (!e || !community.joined[community.actor]) return;
  switch (cmd) {
    case "found":
      if (e.kind !== "lost" || !isOwner(e)) return;
      e.found = true;
      break;
    case "given":
      if (e.kind !== "give" || !isOwner(e)) return;
      e.given = true;
      break;
    case "participate":
      if (e.kind !== "fund" || !openFund(e) || e.removed || participated(e))
        return;
      (community.participated[community.actor] ||= []).push(e.id);
      break;
    case "approve":
      if (!person().moderator || e.kind !== "service") return;
      Object.assign(e, e.revision || {}, { approved: true });
      delete e.revision;
      break;
    case "remove-fund":
      if (
        !person().moderator ||
        e.kind !== "fund" ||
        !confirm("Снять сбор с публикации? Реквизиты будут скрыты.")
      )
        return;
      e.removed = true;
      break;
    default:
      return;
  }
  saveCommunity();
  route();
}
function readFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Не удалось прочитать файл"));
    reader.readAsDataURL(file);
  });
}
async function smallImage(file) {
  const img = new Image();
  img.src = await readFile(file);
  await img.decode();
  const scale = Math.min(1, 800 / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/webp", 0.78);
}
function future(value) {
  const time = new Date(value).getTime();
  if (!Number.isFinite(time) || time <= Date.now())
    throw Error("Выберите время в будущем.");
  return time;
}
async function submitForm(f) {
  const { task, id, context } = f.dataset;
  if (!community.joined[community.actor]) return;
  const data = Object.fromEntries(new FormData(f));
  const e = entry(id);
  let next = pagePath;
  if (data.contact && !contactDestination(data.contact))
    throw Error("Введите @username, ссылку t.me/username или номер телефона.");
  if (task === "new") {
    if (!kinds[id] || (id === "news" && !person().editor))
      throw Error("Недостаточно прав для публикации.");
    const p = {
      id: newId(),
      kind: id,
      created: Date.now(),
      owner: community.actor,
    };
    for (const key of [
      "title",
      "text",
      "where",
      "species",
      "breed",
      "contact",
      "price",
      "shortage",
      "account",
    ]) {
      if (typeof data[key] === "string") p[key] = data[key].trim();
    }
    if (!p.text || (id !== "lost" && !p.title))
      throw Error("Заполните название и описание.");
    if (data.image?.size) p.image = await smallImage(data.image);
    if (data.end) p.end = future(data.end);
    if (id === "auction") p.bids = [];
    if (id === "service") p.approved = false;
    if (id === "fund")
      Object.assign(p, {
        image: "assets/funds/" + data.cover + ".svg",
        raised: 0,
        goal: Number(data.goal),
      });
    if (id === "lost") {
      const pet = entry(context);
      if (!pet || pet.kind !== "pet" || !isOwner(pet) || lostFor(pet.id))
        throw Error("Выберите своего питомца без открытого поиска.");
      Object.assign(p, {
        pet: pet.id,
        title: "Пропал питомец · " + pet.title,
        when: new Date(data.when).getTime(),
      });
    }
    if (id === "place" && data.withPoint) {
      if (!data.point)
        throw Error("Укажите точку на карте или снимите отметку.");
      p.point = data.point.split(",").map(Number);
    }
    if (id === "service" || id === "place") {
      Object.assign(p, readClassification(f, id));
      rememberPath(id, p);
    }
    community.entries.push(p);
    next =
      id === "pet" && context === "lost" ? "new/lost/" + p.id : "post/" + p.id;
  } else if (task === "edit" && e?.kind === "service" && isOwner(e)) {
    const revision = {
      title: data.title.trim(),
      text: data.text.trim(),
      contact: data.contact.trim(),
      ...readClassification(f, "service"),
    };
    if (!revision.title || !revision.text)
      throw Error("Заполните название и описание.");
    if (data.image?.size) revision.image = await smallImage(data.image);
    rememberPath("service", revision);
    if (e.approved) e.revision = { ...e.revision, ...revision };
    else Object.assign(e, revision);
    next = "post/" + e.id;
  } else if (task === "bid" && e?.kind === "auction" && !isOwner(e)) {
    if (!openAuction(e)) {
      route();
      toast("Торги уже завершены");
      return;
    }
    const amount = Number(data.amount),
      last = e.bids.at(-1);
    if (
      !Number.isFinite(amount) ||
      amount < 1 ||
      (last && amount <= last.amount)
    )
      throw Error("Ставка должна быть выше текущей. Старт — 1 ₽.");
    e.bids.push({ actor: community.actor, amount });
    toast("Ставка принята");
  } else if (
    task === "payment" &&
    e?.kind === "fund" &&
    isOwner(e) &&
    openFund(e) &&
    !e.removed
  ) {
    const amount = Number(data.amount);
    if (!Number.isFinite(amount) || amount <= 0)
      throw Error("Введите сумму поступления.");
    e.raised = Math.round((e.raised + amount) * 100) / 100;
    toast("Поступление подтверждено");
  } else if (
    task === "report" &&
    e?.kind === "fund" &&
    isOwner(e) &&
    !openFund(e) &&
    !e.removed
  ) {
    if (!data.proof?.size || !data.text.trim())
      throw Error("Добавьте итог и подтверждающий материал.");
    e.report = {
      text: data.text.trim(),
      name: data.proof.name,
      file: await readFile(data.proof),
    };
  } else if (task === "profile-contact" && id === community.actor) {
    community.contacts ||= {};
    community.contacts[id] = data.contact.trim();
    toast("Контакт сохранён");
  } else return;
  saveCommunity();
  changePage(next);
}
function selectPoint(f, value) {
  const select = f.elements.point;
  if (![...select.options].some((o) => o.value === value))
    select.add(new Option("Выбранная точка", value));
  select.value = value;
  const [x, y] = value.split(",");
  const pin = f.querySelector("[data-pin]");
  pin.hidden = !value;
  pin.style.left = x + "%";
  pin.style.top = y + "%";
}
document.addEventListener("click", (event) => {
  const button = event.target.closest("button,a,[data-map-picker]");
  if (!button) return;
  if (button.hasAttribute("data-back")) {
    if (history.state?.fromAtlas) history.back();
    else changePage("home");
    return;
  }
  if (button.matches(".card-link")) previousScroll = window.scrollY;
  if (button.hasAttribute("data-filter")) {
    galleryFilter = button.dataset.filter;
    renderGallery();
  }
  if (button.hasAttribute("data-do"))
    actOn(button.dataset.do, button.dataset.id);
  if (button.hasAttribute("data-map-picker")) {
    const r = button.getBoundingClientRect();
    const x = Math.round((100 * (event.clientX - r.left)) / r.width),
      y = Math.round((100 * (event.clientY - r.top)) / r.height);
    selectPoint(button.closest("form"), [x, y].join(","));
  }
});
document.addEventListener("input", ({ target }) => {
  if (target.closest(".gallery-search")) {
    galleryQuery = target.value;
    drawCards();
  }
  if (target.matches("[data-find]")) {
    const box = target.closest(".block");
    const results = box.querySelector("[data-results]");
    const searching = Boolean(target.value.trim());
    box.querySelector("[data-catalog-tree]").hidden = searching;
    results.hidden = !searching;
    results.innerHTML = searching ? listItems("service", target.value) : "";
  }
  if (target.name === "newCategory") updateClassification(target);
});
document.addEventListener("change", ({ target }) => {
  if (target.name === "category" || target.name === "subcategory")
    updateClassification(target);
  if (target.matches("[data-actor]")) {
    community.actor = target.value;
    saveCommunity();
    route();
  }
  if (target.name === "withPoint")
    target.form.querySelector("[data-location]").hidden = !target.checked;
  if (target.name === "point") selectPoint(target.form, target.value);
  if (target.name === "image" && target.files[0]) {
    const preview = target.form.querySelector(".upload-preview");
    if (preview) {
      readFile(target.files[0])
        .then((src) => {
          preview.src = src;
          preview.hidden = false;
        })
        .catch(() => toast("Не удалось открыть фото"));
    }
  }
});
document.addEventListener("submit", async (event) => {
  const f = event.target.closest("[data-task]");
  if (!f) return;
  event.preventDefault();
  const button = f.querySelector('[type="submit"]');
  if (button.disabled) return;
  button.disabled = true;
  try {
    await submitForm(f);
  } catch (error) {
    const message = f.querySelector('[role="alert"]');
    message.textContent =
      error.message || "Проверьте поля и попробуйте ещё раз.";
    message.hidden = false;
  } finally {
    button.disabled = false;
  }
});
if (document.body.dataset.page === "screens") {
  document.body.insertAdjacentHTML("afterbegin", headerNav("screens"));
  window.addEventListener("hashchange", () => {
    if (currentPath() && history.state === null)
      history.replaceState({ fromAtlas: true }, "");
    route();
  });
  window.addEventListener("storage", (e) => {
    if (e.key === dbKey) {
      community = loadCommunity();
      route();
    }
  });
  let lastCheck = Date.now();
  setInterval(() => {
    const now = Date.now();
    const expired = community.entries.some(
      (e) => e.end > lastCheck && e.end <= now,
    );
    lastCheck = now;
    if (
      expired &&
      !pagePath.startsWith("new/") &&
      !pagePath.startsWith("edit/")
    )
      route();
  }, 1000);
  route();
}
