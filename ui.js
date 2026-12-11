/* Shared visual primitives for the local design atlas. */
const esc = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const money = (n) => new Intl.NumberFormat("ru-RU").format(n) + " ₽";
const paths = {
  home: "M3 11 12 4l9 7v9h-6v-6H9v6H3Z",
  grid: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  user: "M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0z M4 21c0-8 16-8 16 0",
  people:
    "M13 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0z M2 20c0-7 15-7 15 0 M16 5q6 2 2 7 M18 15q4 1 4 5",
  arrow: "M4 12h15m-6-6 6 6-6 6",
  right: "m9 5 7 7-7 7",
  back: "m15 5-7 7 7 7",
  pin: "M19 10c0 6-7 11-7 11S5 16 5 10a7 7 0 1 1 14 0Z M14 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
  search: "M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0z M15 15l6 6",
  calendar: "M4 5h16v16H4z M4 10h16 M8 3v4 M16 3v4",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z M12 6v6l4 2",
  check: "m4 12 5 5L20 6",
  tool: "m14 4 3 3 4-4c1 6-2 10-7 9l-8 8a2 2 0 0 1-3-3l8-8c-1-3 0-5 3-5Z",
  tree: "m12 2-6 8h3l-5 7h7v5h2v-5h7l-5-7h3Z",
  list: "M8 6h13M8 12h13M8 18h13 M3 6h1 M3 12h1 M3 18h1",
  bell: "M4 17h16l-2-4v-3a6 6 0 0 0-12 0v3Z M9 20q3 3 6 0",
  more: "M5 11h1v1H5z M11.5 11h1v1h-1z M18 11h1v1h-1z",
  chat: "M3 4h18v13H9l-5 4v-4H3Z",
  lock: "M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3",
  info: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z M12 11v6 M12 7v1",
  share: "M12 15V3m-4 4 4-4 4 4 M5 12v8h14v-8",
  sofa: "M4 12V8q0-3 3-3h10q3 0 3 3v4 M5 13h14 M3 10v8h18v-8 M6 18v2m12-2v2",
  flag: "M5 22V3q4-3 8 0t7 0v10q-4 3-8 0t-7 0",
  star: "m12 2 2 6 6-2-4 5 5 3-6 1-1 6-3-5-5 4 2-7-6-2 7-2Z",
  receipt: "M5 3h14v18l-3-2-4 2-4-2-3 2Z M8 8h8 M8 12h6",
  wallet: "M3 6h18v14H3z M3 6l14-4v4 M16 11h5v5h-5z",
  layers: "m3 8 9-5 9 5-9 5z M3 12l9 5 9-5 M3 16l9 5 9-5",
  plus: "M12 4v16 M4 12h16",
  filter: "M4 7h16 M7 12h10 M10 17h4",
  file: "M5 2h10l4 4v16H5z M14 2v6h5 M8 13h8 M8 17h6",
  phone: "M5 3h4l2 5-3 2q2 4 6 6l2-3 5 2v4q0 3-4 2C10 19 5 14 3 7q-1-3 2-4z",
  bag: "M3 8h18v13H3z M8 8V5h8v3 M3 13q9 4 18 0",
  map: "m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3z M9 2v17 M15 5v17",
};
const icon = (id, size = 20) =>
  '<svg aria-hidden="true" width="' +
  size +
  '" height="' +
  size +
  '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  (paths[id] || paths.list) +
  '"/></svg>';
const go = (id) => "#screen/" + id;
const act = (label, id, kind = "primary") =>
  '<a class="btn ' +
  kind +
  '" href="' +
  go(id) +
  '">' +
  label +
  (kind === "primary" ? icon("arrow", 17) : "") +
  "</a>";
const command = (label, cmd, kind = "primary") =>
  '<button class="btn ' +
  kind +
  '" type="button" data-cmd="' +
  cmd +
  '">' +
  label +
  "</button>";
const block = (...children) =>
  '<div class="block">' + children.join("") + "</div>";
const cap = (t) => '<div class="cap">' + t + "</div>";
const title = (t, sub = "") =>
  '<header class="stitle"><h2>' +
  t +
  "</h2>" +
  (sub ? "<p>" + sub + "</p>" : "") +
  "</header>";
const section = (t, detail = "") =>
  '<div class="section-title"><h3>' + t + "</h3>" + detail + "</div>";
const badge = (t, type = "ok") =>
  '<span class="badge ' + type + '"><i></i>' + t + "</span>";
const notice = (t, sub = "", type = "info") =>
  '<div class="notice ' +
  type +
  '">' +
  icon(type === "ok" ? "check" : type === "warn" ? "clock" : "info") +
  "<div><b>" +
  t +
  "</b>" +
  (sub ? "<p>" + sub + "</p>" : "") +
  "</div></div>";
const row = (a, b) =>
  '<div class="row"><span>' + a + "</span><b>" + b + "</b></div>";
const tile = (a, b, id, ic = "list") =>
  '<a class="tile" href="' +
  go(id) +
  '"><span class="glyph">' +
  icon(ic) +
  "</span><span><b>" +
  a +
  "</b><small>" +
  b +
  "</small></span>" +
  icon("right", 16) +
  "</a>";
const field = (label, value = "", hint = "", extra = "") =>
  '<label class="field"><span>' +
  label +
  '</span><input value="' +
  esc(value) +
  '" ' +
  extra +
  ">" +
  (hint ? "<small>" + hint + "</small>" : "") +
  "</label>";
const area = (label, value) =>
  '<label class="field"><span>' +
  label +
  '</span><textarea rows="3">' +
  esc(value) +
  "</textarea></label>";
const select = (label, items) =>
  '<label class="field"><span>' +
  label +
  "</span><select>" +
  items.map((x) => "<option>" + x + "</option>").join("") +
  "</select></label>";
const check = (label, on = false) =>
  '<label class="check"><input type="checkbox" ' +
  (on ? "checked" : "") +
  "><span>" +
  label +
  "</span></label>";
const photo = (cls = "") =>
  '<img class="work-photo ' +
  cls +
  '" src="assets/sofa.webp" alt="Рыжий вельветовый диван в деревянном доме">';
const stamp = (day = "17", month = "ИЮЛ") =>
  '<span class="stamp"><strong>' +
  day +
  "</strong><small>" +
  month +
  "</small></span>";
const meter = (value, max, label = "Подтверждённые семьи") =>
  '<progress aria-label="' +
  label +
  '" value="' +
  value +
  '" max="' +
  max +
  '"></progress>';
const mark = '<img class="sign" src="assets/sign.svg" alt="">';
const wordmark = '<span class="wordmark">' + mark + "соседи</span>";
const mascots = [
  {
    id: "spitz",
    name: "Джесси",
    breed: "Белый немецкий шпиц",
    description: "Джесси подняла лапу, будто здоровается с соседом.",
    color: "mint",
  },
  {
    id: "pug",
    name: "Флэш",
    breed: "Бежевый мопс",
    description:
      "Флэш чуть высунул язык и задрал нос. Хвост свернулся колечком.",
    color: "peach",
  },
  {
    id: "cat",
    name: "Миша",
    breed: "Пушистый кот",
    description: "У Миши почти чёрная шерсть, янтарные глаза и дымчатые лапки.",
    color: "green",
  },
];
function petScene(cls) {
  const label = mascots
    .map(({ name, breed }) => name + ", " + breed.toLowerCase())
    .join(". ");
  return (
    '<div class="pet-scene ' +
    cls +
    '" role="img" aria-label="' +
    label +
    '">' +
    mascots
      .map(({ id }) => '<img src="assets/' + id + '.svg" alt="">')
      .join("") +
    "</div>"
  );
}
const village = "Лесные Ключи",
  addr = "Сосновая ул., 12",
  date = "17 июля",
  deadline = "16 июля, 18:00";
const district = (t = village) =>
  '<div class="locator">' + icon("pin", 15) + t + "</div>";
const infoBox = (...rows) =>
  '<div class="info-box">' + rows.join("") + "</div>";
const receipt = (label, price, sub = "") =>
  '<div class="receipt">' +
  cap(label) +
  "<strong>" +
  price +
  "</strong>" +
  (sub ? "<p>" + sub + "</p>" : "") +
  "</div>";
const roleNav = (items) =>
  '<nav class="phone-nav" aria-label="Навигация приложения">' +
  items
    .map(
      ([label, ic, id, active]) =>
        "<a " +
        (active ? 'class="active" aria-current="page" ' : "") +
        'href="' +
        go(id) +
        '">' +
        icon(ic, 19) +
        "<span>" +
        label +
        "</span></a>",
    )
    .join("") +
  "</nav>";
function device(s, preview = false) {
  const nav = s.noNav ? "" : navigation(s);
  return (
    '<div class="device' +
    (preview ? " thumb-device" : "") +
    '"><div class="tgbar">' +
    (s.id === "home" || s.id === "welcome"
      ? "<span>Telegram</span>"
      : '<button class="phone-back" type="button" data-back>' +
        icon("back", 15) +
        "Назад</button>") +
    '<b>Соседи</b><span>Mini App</span></div><div class="device-scroll"><div class="phone-body">' +
    s.body() +
    "</div></div>" +
    nav +
    "</div>"
  );
}
