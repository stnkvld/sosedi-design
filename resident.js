const chip = (label, cls = "") =>
  '<span class="kind-chip ' + cls + '">' + label + "</span>";
const action = (label, cmd, id, alt = false) =>
  '<button class="btn ' +
  (alt ? "alt" : "primary") +
  '" type="button" data-do="' +
  cmd +
  '" data-id="' +
  esc(id) +
  '">' +
  label +
  "</button>";
const linkButton = (label, url, secondary = false) =>
  '<a class="btn ' +
  (secondary ? "alt" : "primary") +
  '" href="' +
  url +
  '">' +
  label +
  icon("arrow", 16) +
  "</a>";
const smallLink = (label, path) =>
  '<a class="small-link" href="' +
  go(path) +
  '">' +
  label +
  icon("right", 14) +
  "</a>";
const kindIcon = (kind) =>
  '<span class="kind-icon ' +
  kinds[kind].color +
  '">' +
  icon(kinds[kind].icon) +
  "</span>";
const ownerAvatar = () =>
  '<a class="avatar" aria-label="Мой профиль" href="' +
  go("profile") +
  '">' +
  esc(profileInitials(residentProfile(community.actor))) +
  "</a>";
function teaser(e) {
  switch (e.kind) {
    case "pet":
      return [e.species, e.breed].filter(Boolean).join(" · ");
    case "lost":
      return (e.found ? "Найден · " : "") + e.where;
    case "fund":
      return kindStatus(e) + " · " + money(e.raised) + " из " + money(e.goal);
    case "auction": {
      const last = e.bids.at(-1);
      if (!openAuction(e))
        return "Завершён · " + (last ? money(last.amount) : "Без ставок");
      return last ? "Ставка " + money(last.amount) : "Старт " + money(1);
    }
    case "service":
      return e.price;
    case "place":
      return e.category;
    case "give":
      return kindStatus(e);
    case "sale":
      return e.sold ? "Продано · " + money(e.price) : money(e.price);
    default:
      return e.text;
  }
}
function feedCard(e) {
  const img = picture(e);
  return (
    '<a class="feed-row" href="' +
    postLink(e) +
    '">' +
    '<span class="feed-content"><span class="feed-meta"><b class="type-mark ' +
    kinds[e.kind].color +
    '">' +
    kinds[e.kind].label +
    "</b><time>" +
    when(e.created) +
    "</time></span>" +
    "<strong>" +
    esc(e.title) +
    '</strong><span class="feed-excerpt">' +
    esc(teaser(e)) +
    "</span></span>" +
    (img
      ? '<img class="feed-image ' +
        kinds[e.kind].color +
        '" src="' +
        esc(img) +
        '" alt="">'
      : kindIcon(e.kind)) +
    "</a>"
  );
}
function feature(e) {
  if (!e) return "";
  const img = picture(e);
  const caption =
    e.kind === "lost"
      ? e.where
      : e.kind === "fund"
        ? "Собрано " + money(e.raised)
        : teaser(e);
  return (
    '<a class="feature type-' +
    e.kind +
    '" href="' +
    postLink(e) +
    '">' +
    '<span class="feature-art" aria-hidden="true">' +
    (img ? '<img src="' + esc(img) + '" alt="">' : kindIcon(e.kind)) +
    "</span>" +
    '<span class="feature-body"><span class="feature-tag">' +
    icon("star", 14) +
    "Актуальное</span>" +
    "<strong>" +
    esc(e.title) +
    "</strong><small>" +
    esc(caption) +
    '</small><span class="feature-link">Открыть ' +
    icon("arrow", 13) +
    "</span></span></a>"
  );
}
const feedKindLabels = {
  news: "Новости",
  lost: "Объявления о пропаже",
  sale: "Продажа",
  auction: "Аукционы",
  give: "Отдам бесплатно",
  pet: "Питомцы",
  service: "Услуги соседей",
  fund: "Сборы",
  place: "Рекомендации и места",
};
function feedFilterForm() {
  const hidden = hiddenFeedKinds();
  const options = Object.entries(feedKindLabels).map(
    ([kind, label]) =>
      '<label class="feed-filter-option"><span>' +
      kindIcon(kind) +
      label +
      '</span><input type="checkbox" name="feed-kind" value="' +
      kind +
      '"' +
      (hidden.includes(kind) ? "" : " checked") +
      "></label>",
  );
  return form(
    "feed-filter",
    community.actor,
    '<div class="feed-filter-options">' + options.join("") + "</div>",
    "Применить",
  );
}
function homeBody() {
  const hidden = hiddenFeedKinds();
  const feed = published().filter((e) => !hidden.includes(e.kind));
  return block(
    '<div class="village-head"><div>' +
      cap("Мой посёлок") +
      "<h2>" +
      village +
      "</h2></div>" +
      ownerAvatar() +
      "</div>",
    feature(bannerEvent()),
    '<div class="feed-heading"><h3>Лента посёлка</h3>' +
      '<button class="feed-filter-button" type="button" data-do="filter-feed" aria-haspopup="dialog"' +
      (hidden.length ? ' aria-description="Скрыто типов: ' + hidden.length + '"' : "") +
      ">" +
      icon("filter", 17) +
      "Фильтр ленты" +
      (hidden.length ? '<i aria-hidden="true"></i>' : "") +
      "</button>" +
      "</div>",
    '<div class="feed-list" data-home-feed>' +
      (feed.length
        ? feed.map(feedCard).join("")
        : notice(
            hidden.length
              ? "Нет публикаций выбранных типов"
              : "Публикаций пока нет",
          )) +
      "</div>",
    !feed.length && hidden.length
      ? action("Показать все типы", "reset-feed", "", true)
      : "",
  );
}
const directories = [
  ["pets", "pet", "Питомцы"],
  ["catalog", "service", "Услуги соседей"],
  ["funds", "fund", "Сборы"],
  ["give", "give", "Отдам бесплатно"],
  ["sale", "sale", "Продажа"],
  ["auctions", "auction", "Аукционы"],
  ["places", "place", "Рекомендации и места"],
  ["news", "news", "Новости"],
];
function categoryTile(path, kind, label, detail = "") {
  return (
    '<a class="category-tile" href="' +
    go(path) +
    '">' +
    kindIcon(kind) +
    "<span><b>" +
    label +
    "</b>" +
    (detail ? "<small>" + detail + "</small>" : "") +
    "</span>" +
    icon("right", 16) +
    "</a>"
  );
}
function directoriesBody() {
  return block(
    title("Разделы посёлка"),
    '<div class="list-panel">' +
      directories
        .map(([path, kind, label]) => categoryTile(path, kind, label))
        .join("") +
      "</div>",
  );
}
function createMenu() {
  return block(
    title("Что опубликуем?"),
    '<div class="list-panel">' +
      Object.keys(kinds)
        .filter((k) => k !== "news" || person().editor)
        .map((k) =>
          categoryTile(
            k === "lost" ? "choosePet" : "new/" + k,
            k,
            {
              pet: "Добавить питомца",
              lost: "Сообщить о пропаже",
              service: "Предложить услугу",
              fund: "Открыть сбор",
              give: "Отдать вещь",
              sale: "Продать по фиксированной цене",
              auction: "Выставить на аукцион",
              place: "Посоветовать место или специалиста",
              news: "Опубликовать новость",
            }[k],
          ),
        )
        .join("") +
      "</div>",
  );
}
function petCatalog() {
  const pets = published().filter((e) => e.kind === "pet");
  const lost = published().filter((e) => e.kind === "lost" && !e.found);
  return block(
    title("Питомцы посёлка"),
    section("Сейчас ищут"),
    lost.length ? lost.map(feedCard).join("") : notice("Всех нашли"),
    section("Каталог", smallLink("Добавить", "new/pet")),
    '<div class="pet-grid">' +
      pets
        .map(
          (e) =>
            '<a class="pet-card" href="' +
            postLink(e) +
            '"><img src="' +
            esc(e.image) +
            '" alt=""><b>' +
            esc(e.title) +
            "</b><small>" +
            esc(e.breed || e.species) +
            "</small></a>",
        )
        .join("") +
      "</div>",
    linkButton("Сообщить о пропаже", go("choosePet"), true),
  );
}
function choosePet() {
  const own = published().filter((e) => e.kind === "pet" && isOwner(e));
  return block(
    title("Кого ищем?"),
    ...own.map((e) => {
      const active = lostFor(e.id);
      return tile(
        esc(e.title),
        active ? "Поиск уже открыт" : "Сообщить о пропаже",
        active ? "post/" + active.id : "new/lost/" + e.id,
        "paw",
      );
    }),
    linkButton("Добавить питомца и сообщить о пропаже", go("new/pet/lost")),
  );
}
const lostFor = (id) =>
  published().find((e) => e.kind === "lost" && e.pet === id && !e.found);
const searchMarkup =
  '<label class="search">' +
  icon("search", 16) +
  '<input data-find placeholder="Найти услугу или соседа" aria-label="Найти услугу или соседа"></label>';
function listItems(kind, q = "") {
  const needle = q.trim().toLocaleLowerCase("ru");
  return (
    published()
      .filter(
        (e) =>
          e.kind === kind &&
          (!needle ||
            [e.title, e.text, e.category, e.subcategory, authorName(e)]
              .join(" ")
              .toLocaleLowerCase("ru")
              .includes(needle)),
      )
      .map(feedCard)
      .join("") || notice("Публикаций не найдено")
  );
}
function directoryBody(kind) {
  const heading = directories.find((row) => row[1] === kind)[2];
  return block(
    title(heading),
    '<div class="feed-list" data-results>' + listItems(kind) + "</div>",
    kind === "news" && !person().editor
      ? ""
      : linkButton(
          {
            service: "Предложить услугу",
            fund: "Открыть сбор",
            give: "Отдать вещь",
            auction: "Выставить вещь",
            place: "Добавить рекомендацию",
            news: "Написать новость",
          }[kind],
          go("new/" + kind),
        ),
  );
}
function welcomeBody() {
  return block(
    petScene("welcome-art"),
    cap("Вход через Telegram"),
    title(
      village,
      "Подтвердите, что живёте здесь, чтобы открыть ленту своего посёлка.",
    ),
    '<div class="account-row"><span class="avatar">' +
      esc(profileInitials(person())) +
      "</span><div><b>" +
      esc(profileName(person())) +
      "</b><small>Аккаунт Telegram</small></div></div>",
    action("Я живу в этом посёлке", "join", ""),
  );
}
function profileBody() {
  const mine = community.entries.filter(isOwner).sort(byNewest);
  return block(
    '<div class="profile-head"><span class="avatar">' +
      esc(profileInitials(residentProfile(community.actor))) +
      "</span>" +
      title(esc(residentName(community.actor)), village) +
      "</div>",
    person().editor ? badge("Автор новостей") : "",
    person().moderator
      ? linkButton("Открыть модерацию", go("moderation"), true)
      : "",
    linkButton("Редактировать профиль", go("edit-profile"), true),
    form(
      "profile-contact",
      community.actor,
      contactInput(personContact(community.actor), "Мой контакт для связи"),
      "Сохранить контакт",
    ),
    section("Мои публикации", smallLink("Добавить", "create")),
    ...mine.map(feedCard),
  );
}
function profileEditBody() {
  const { firstName, lastName } = residentProfile(community.actor);
  return block(
    title("Редактировать профиль", "Это имя увидят соседи в приложении."),
    form(
      "profile-name",
      community.actor,
      input(
        "Имя",
        "firstName",
        "text",
        'autocomplete="given-name" maxlength="80" value="' + esc(firstName) + '"',
      ) +
        input(
          "Фамилия (необязательно)",
          "lastName",
          "text",
          'autocomplete="family-name" maxlength="80" value="' + esc(lastName) + '"',
          false,
        ),
      "Сохранить",
    ),
    linkButton("Отмена", go("profile"), true),
  );
}
function navigation(s) {
  const tabs = [
    ["Лента", "home", "home"],
    ["Разделы", "grid", "sections"],
    ["Добавить", "plus", "create"],
    ["Профиль", "user", "profile"],
  ];
  return roleNav(
    tabs.map(([label, ic, path]) => [label, ic, path, s.tab === path]),
  );
}
