const bsection = (id, t, sub, content) =>
  '<section id="' +
  id +
  '" class="bsection"><div class="bhead"><h2 class="book-title">' +
  t +
  "</h2>" +
  (sub ? "<p>" + sub + "</p>" : "") +
  "</div>" +
  content +
  "</section>";
const panel = (t, sub, html) =>
  '<article class="book-panel"><h3>' +
  t +
  "</h3>" +
  (sub ? '<p class="panel-sub">' + sub + "</p>" : "") +
  '<div class="sample">' +
  html +
  "</div></article>";
function brandBook() {
  return (
    '<div class="page-intro">' +
    cap("Айдентика приложения") +
    "<h1>Логотип и маскоты</h1><p>Два входа под одной крышей. У своих дверей девушка и парень поднимают руки в знак приветствия.</p></div>" +
    bsection(
      "logo",
      "Соседи",
      "Жёлтый фасад объединяет две половины дуплекса. Для маленьких размеров у знака упрощены силуэты дома и людей.",
      '<div class="logo-grid"><div class="duplex-lockup"><img src="assets/logo.svg" alt="Жёлтый дуплекс, приветствующие друг друга соседи и название Соседи"></div><div class="logo-sizes">' +
        [64, 40, 24]
          .map(
            (n) =>
              '<figure><img src="assets/sign.svg" alt="Компактный знак" width="' +
              n +
              '" height="' +
              n +
              '"><figcaption>' +
              n +
              " px</figcaption></figure>",
          )
          .join("") +
        '</div></div><div class="asset-links"><a href="assets/logo.svg" download>Логотип · SVG</a><a href="assets/sign.svg" download>Компактный знак · SVG</a><a href="assets/duplex.svg" download>Дуплекс с соседями · SVG</a></div>',
    ) +
    bsection(
      "mascots",
      "Питомцы посёлка",
      "Джесси, Флэш и Миша встречают жителей при первом входе и появляются в каталоге питомцев. Каждую иллюстрацию можно использовать отдельно.",
      '<div class="brand-grid">' +
        mascots
          .map(
            ({
              id,
              name,
              breed,
              description,
              color,
            }) => `<article class="brand-concept">
              <div class="concept-art ${color}"><img src="assets/${id}.svg" alt="${breed} ${name}"></div>
              <div class="concept-copy">${cap(breed)}<h2>${name}</h2><p>${description}</p>
                <div class="asset-links"><a href="assets/${id}.svg" download aria-label="${name} — скачать SVG">Скачать SVG</a></div>
              </div></article>`,
          )
          .join("") +
        "</div>",
    ) +
    bsection(
      "applications",
      "Вместе во дворе",
      "",
      petScene("brand-yard") +
        '<div class="asset-links"><a href="index.html#screen/welcome">Посмотреть первый вход</a></div>',
    )
  );
}
const colors = [
  ["--bg", "Фон страницы"],
  ["--surface", "Фон карточки"],
  ["--ink", "Основной текст"],
  ["--muted", "Вторичный текст"],
  ["--border", "Разделитель"],
  ["--action", "Основное действие"],
  ["--action-hover", "Наведение"],
  ["--on-action", "Текст кнопки"],
  ["--duplex-yellow", "Фасад дуплекса"],
  ["--brand-warm", "Тёплый акцент"],
  ["--accent", "Лаймовый акцент"],
  ["--success-bg", "Подтверждение · фон"],
  ["--success-ink", "Подтверждение · текст"],
  ["--warning-bg", "Ожидание · фон"],
  ["--warning-ink", "Ожидание · текст"],
  ["--danger-bg", "Ошибка · фон"],
  ["--danger-ink", "Ошибка · текст"],
  ["--info-bg", "Подсказка · фон"],
  ["--info-ink", "Подсказка · текст"],
  ["--focus", "Кольцо фокуса"],
  ["--track", "Трек шкалы"],
  ["--disabled-bg", "Недоступно · фон"],
  ["--disabled-ink", "Недоступно · текст"],
];
function colorGrid() {
  const style = getComputedStyle(document.documentElement);
  return (
    '<div class="color-grid">' +
    colors
      .map(
        ([v, use]) =>
          '<div class="swatch"><i style="background:var(' +
          v +
          ')"></i><div><b>' +
          use +
          "</b><code>" +
          v +
          "</code><small>" +
          style.getPropertyValue(v).trim() +
          "</small></div></div>",
      )
      .join("") +
    "</div>"
  );
}
function systemBook() {
  const auction = entry("sofa");
  return (
    '<div class="page-intro">' +
    cap("Соседи · MVP1") +
    "<h1>Дизайн-система</h1><p>Лаймовый акцент, обозначения событий и карточки Telegram Mini App.</p></div>" +
    bsection(
      "palette",
      "Палитра",
      "Лайм выделяет основное действие и актуальное событие. На ярком фоне используется тёмный текст.",
      colorGrid(),
    ) +
    bsection(
      "components",
      "Компоненты",
      "",
      '<div class="samples-grid">' +
        panel(
          "Баннер",
          "Актуальное событие жителя.",
          feature(bannerEvent()) || notice("Актуальных событий нет"),
        ) +
        panel(
          "Событие ленты",
          "Тип, время публикации и переход в карточку.",
          feedCard(auction),
        ) +
        panel(
          "Основное действие",
          "Вход при первом посещении посёлка.",
          linkButton("Я живу в этом посёлке", go("welcome")),
        ) +
        panel(
          "Состояния публикаций",
          "Подпись остаётся понятной без цвета.",
          chip("Потерялся", "lime") +
            chip("Найден", "sage") +
            chip("Отдано", "peach") +
            chip("Завершён", "butter"),
        ) +
        panel(
          "Сбор",
          "Прогресс по подтверждённым поступлениям.",
          fundProgress(entry("light")),
        ) +
        panel(
          "Аукцион",
          "Фиксированная стартовая цена любого лота.",
          receipt("Стартовая цена", money(1)),
        ) +
        "</div>",
    )
  );
}
const pageKind = document.body.dataset.page;
document.body.insertAdjacentHTML("afterbegin", headerNav(pageKind));
gridApp.innerHTML = pageKind === "brand" ? brandBook() : systemBook();
gridApp
  .querySelectorAll('a[href^="#screen/"]')
  .forEach((a) => a.setAttribute("href", "index.html" + a.hash));
