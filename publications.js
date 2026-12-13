function input(label, name, type = "text", attrs = "", required = true) {
  return (
    '<label class="field"><span>' +
    label +
    '</span><input type="' +
    type +
    '" name="' +
    name +
    '" ' +
    attrs +
    (required ? " required" : "") +
    "></label>"
  );
}
function textarea(label, name, value = "", maxlength = "") {
  return (
    '<label class="field"><span>' +
    label +
    '</span><textarea rows="3" name="' +
    name +
    '"' +
    (maxlength ? ' maxlength="' + maxlength + '"' : "") +
    " required>" +
    esc(value) +
    "</textarea></label>"
  );
}
function form(task, id, fields, submit) {
  return (
    '<form class="block pub-form" data-task="' +
    task +
    '" data-id="' +
    esc(id) +
    '">' +
    fields +
    '<p class="form-error" role="alert" hidden></p><button class="btn primary" type="submit">' +
    submit +
    icon("arrow", 16) +
    "</button></form>"
  );
}
function contactInput(
  value = "",
  label = "Telegram или телефон для связи",
  required = true,
) {
  return input(
    label,
    "contact",
    "text",
    'value="' +
      esc(value) +
      '" placeholder="@username, t.me/username или +7…" maxlength="120"',
    required,
  );
}
function contactLink(value, label, secondary = false, draft = "") {
  const dest = contactDestination(value);
  if (!dest) return notice("Контакт недоступен", esc(value || ""));
  const href =
    dest.href +
    (!dest.phone && draft ? "?text=" + encodeURIComponent(draft) : "");
  return (
    '<a class="btn contact-action ' +
    (secondary ? "alt" : "primary") +
    '" href="' +
    esc(href) +
    '"' +
    (dest.phone ? "" : ' target="_blank" rel="noopener noreferrer"') +
    ">" +
    icon(dest.phone ? "phone" : "chat", 18) +
    "<span>" +
    esc(label || (dest.phone ? "Позвонить" : "Написать в Telegram")) +
    "<small>" +
    esc(dest.text) +
    "</small></span></a>"
  );
}
const mapDrawing =
  '<svg class="map-drawing" viewBox="0 0 320 210" preserveAspectRatio="none" aria-hidden="true"><rect width="320" height="210" fill="#e9ead3"/><path fill="#d0dfac" d="M0 0h110l-9 58-43 35-58-8zm210 125 110-23v108H181z"/><path fill="#b0d8dd" d="M164 14c48-6 71 10 69 37s-20 46-53 40c-26-5-42-5-48-24-9-24 6-46 32-53z"/><g stroke="#c3c4b0" stroke-width="11" fill="none"><path d="M-9 178q88-31 152-64t180-11M47-9l38 94 36 133M-5 55l93 31 50 30 88 104"/></g><g stroke="#fffcf1" stroke-width="8" fill="none"><path d="M-9 178q88-31 152-64t180-11M47-9l38 94 36 133M-5 55l93 31 50 30 88 104"/></g><g fill="#c6bea8" stroke="#f8f3e3" stroke-width="2"><path d="m22 112 20-5 4 14-20 5zm21 48 19-4 3 12-19 4zm71-117 12-4 6 16-12 4zm168 92 20-2 2 14-20 2zm-49-69 15-3 3 14-15 3zm-78 93 17-5 4 14-17 5z"/></g><g font-family="Manrope,sans-serif" font-size="9" fill="#606452"><text x="146" y="52">Лесной пруд</text><text x="12" y="189">Садовая ул.</text><text x="219" y="157">Сквер</text></g></svg>';
function mapView(picker = false, focusId = "") {
  const points = published().filter((e) => e.kind === "place" && e.point);
  const pins = picker
    ? '<span class="map-marker picking" data-pin hidden>' +
      icon("pin", 20) +
      "</span>"
    : points
        .map(
          (e, i) =>
            '<a aria-label="' +
            esc(e.title) +
            '" class="map-marker' +
            (e.id === focusId ? " focused" : "") +
            '" href="' +
            postLink(e) +
            '" style="left:' +
            e.point[0] +
            "%;top:" +
            e.point[1] +
            '%">' +
            (i + 1) +
            "</a>",
        )
        .join("");
  return (
    '<div class="village-map"' +
    (picker ? " data-map-picker" : "") +
    ">" +
    mapDrawing +
    pins +
    "</div>"
  );
}
function mapPage(id) {
  const items = published().filter((e) => e.kind === "place" && e.point);
  return block(
    title("Места рядом"),
    mapView(false, id),
    section("Точки на карте"),
    ...items.map((e, i) =>
      tile(i + 1 + ". " + esc(e.title), esc(e.category), "post/" + e.id, "pin"),
    ),
  );
}
function newPost(kind, context, child) {
  if (!kinds[kind] || (kind === "news" && !person().editor))
    return notice("Публикация недоступна");
  const pet = entry(context);
  if (
    kind === "lost" &&
    (!pet || pet.kind !== "pet" || !isOwner(pet) || lostFor(pet.id))
  )
    return choosePet();
  const heading = {
    pet: "Добавить питомца",
    lost: "Сообщить о пропаже",
    service: "Предложить услугу",
    fund: "Новый сбор",
    give: "Отдать вещь",
    sale: "Новое объявление о продаже",
    auction: "Новый аукцион",
    place: "Новая рекомендация",
    news: "Написать новость",
  }[kind];
  const photoInput =
    input("Фотография", "image", "file", 'accept="image/*"') +
    '<img class="upload-preview" alt="Выбранная фотография" hidden>';
  const ending = input("Окончание", "end", "datetime-local");
  const contactField = contactInput(personContact(community.actor));
  let fields =
    kind === "lost"
      ? '<div class="pet-mini"><img src="' +
        esc(pet.image) +
        '" alt="">' +
        esc(pet.title) +
        "</div>"
      : input(
          kind === "pet" ? "Кличка" : "Название",
          "title",
          "text",
          'maxlength="100"',
        );
  if (Object.hasOwn(catalogRoutes, kind))
    fields += classificationFields(kind, context, child);
  switch (kind) {
    case "pet":
      fields +=
        photoInput +
        input("Вид животного", "species") +
        input("Порода (если известна)", "breed", "text", "", false) +
        textarea("Особые приметы", "text");
      break;
    case "lost":
      fields +=
        input("Где видели в последний раз", "where") +
        input("Когда", "when", "datetime-local") +
        textarea("Что важно знать", "text") +
        contactField;
      break;
    case "service":
      fields +=
        textarea("Описание работы", "text") +
        input(
          "Цена или условия",
          "price",
          "text",
          'placeholder="Например, от 300 ₽ за прогулку"',
        ) +
        contactField;
      break;
    case "fund":
      fields +=
        fundCoverPicker() +
        textarea("Цель сбора", "text") +
        input("Целевая сумма, ₽", "goal", "number", 'min="1" step="0.01"') +
        ending +
        textarea("Реквизиты для перевода", "account") +
        textarea("Что сделаете при недоборе", "shortage");
      break;
    case "give":
      fields += photoInput + textarea("Описание", "text") + contactField;
      break;
    case "sale":
      fields +=
        photoInput +
        textarea("Описание", "text") +
        input(
          "Цена, ₽",
          "price",
          "number",
          'min="0.01" step="0.01" inputmode="decimal"',
        ) +
        contactField;
      break;
    case "auction":
      fields +=
        photoInput +
        textarea("Описание", "text") +
        infoBox(row("Стартовая цена", "1 ₽")) +
        ending;
      break;
    case "place":
      fields +=
        textarea("Почему рекомендуете", "text") +
        contactInput(
          "",
          "Контакт места или специалиста (необязательно)",
          false,
        ) +
        '<label class="check"><input type="checkbox" name="withPoint"><span>Указать место на карте</span></label><div class="block" data-location hidden><small>Нажмите на карту или выберите точку из списка.</small>' +
        mapView(true) +
        '<label class="field"><span>Точка на карте</span><select name="point"><option value="">Выбрать точку</option><option value="55,33">У пруда</option><option value="25,68">У станции</option><option value="72,70">В сквере</option></select></label></div>';
      break;
    case "news":
      fields += textarea("Текст новости", "text");
      break;
  }
  return block(
    title(heading),
    form(
      "new",
      kind,
      fields,
      kind === "service"
        ? "На проверку"
        : kind === "pet"
          ? "Сохранить питомца"
          : "Опубликовать",
    ).replace(
      'data-task="new"',
      'data-task="new" data-context="' + esc(context || "") + '"',
    ),
  );
}
function lostComments(e) {
  const comments = e.comments || [];
  return (
    '<section class="block" data-comments aria-label="Комментарии">' +
    section("Комментарии", '<span class="comment-count">' + comments.length + "</span>") +
    (comments.length
      ? '<ol class="comment-list">' +
        comments
          .map(
            (comment) =>
              '<li><div class="comment-by"><strong>' +
              esc(residentName(comment.author)) +
              "</strong><time>" +
              when(comment.created) +
              '</time></div><p class="post-text">' +
              esc(comment.text) +
              "</p></li>",
          )
          .join("") +
        "</ol>"
      : notice("Комментариев пока нет")) +
    form(
      "comment",
      e.id,
      textarea("Ваш комментарий", "text", "", 1000),
      "Отправить комментарий",
    ) +
    "</section>"
  );
}
function classificationRows(e) {
  return (
    row("Категория", esc(e.category)) +
    row("Подкатегория", esc(e.subcategory))
  );
}
function auctionConfirmation(e) {
  const last = e.bids.at(-1);
  return form(
    "close-auction",
    e.id,
    last
      ? notice(
          "Сейчас лидирует " + esc(residentName(last.actor)),
          "Максимальная ставка " +
            money(last.amount) +
            ". Победит тот, чья ставка будет максимальной в момент завершения.",
        )
      : notice(
          "Ставок пока нет",
          "Если до подтверждения никто не сделает ставку, торги завершатся без победителя.",
        ),
    "Подтвердить завершение",
  );
}
function postDetails(e) {
  if (!e) return notice("Карточка не найдена");
  if (e.removed)
    return block(
      title(esc(e.title)),
      badge("Снят модератором", "bad"),
      notice("Обратиться в поддержку", "Укажите номер сбора: " + esc(e.id)),
      contactLink(
        supportContact,
        "Написать в поддержку",
        true,
        "Вопрос по сбору " + e.id,
      ),
    );
  if (!publicEntry(e) && !isOwner(e) && !person().moderator)
    return notice("Карточка на проверке");
  const img = picture(e),
    owner = isOwner(e);
  let extra = "";
  switch (e.kind) {
    case "lost": {
      const pet = entry(e.pet);
      extra = block(
        infoBox(row("Где видели", esc(e.where)), row("Когда", when(e.when))),
        tile(esc(pet.title), esc(pet.text), "post/" + pet.id, "paw"),
        e.found
          ? badge("Найден")
          : owner
            ? action("Питомец найден", "found", e.id)
            : contactLink(
                e.contact || entry(e.pet)?.contact || personContact(e.owner),
              ),
        lostComments(e),
      );
      break;
    }
    case "pet": {
      const active = lostFor(e.id);
      extra = block(
        infoBox(
          row("Вид", esc(e.species)),
          row("Порода", esc(e.breed || "Не указана")),
        ),
        active
          ? linkButton("Открыть объявление о пропаже", postLink(active))
          : owner
            ? linkButton("Сообщить о пропаже", go("new/lost/" + e.id))
            : contactLink(e.contact || personContact(e.owner)),
      );
      break;
    }
    case "fund":
      extra = fundDetails(e);
      break;
    case "service":
      extra = block(
        infoBox(
          classificationRows(e),
          row("Цена", esc(e.price)),
        ),
        owner
          ? linkButton("Редактировать услугу", go("edit/" + e.id), true)
          : contactLink(e.contact || personContact(e.owner)),
        person().moderator && (!e.approved || e.revision)
          ? action("Одобрить услугу", "approve", e.id)
          : "",
        e.revision && (owner || person().moderator)
          ? notice(
              "Изменения на проверке",
              esc(e.revision.title) + " · " + esc(e.revision.text),
            )
          : "",
      );
      break;
    case "give":
      extra = block(
        infoBox(classificationRows(e)),
        e.given
          ? badge("Отдано")
          : owner
            ? action("Отметить «Отдано»", "given", e.id)
            : contactLink(e.contact || personContact(e.owner)),
      );
      break;
    case "sale":
      extra = block(
        receipt("Цена", money(e.price)),
        e.sold
          ? ""
          : owner
            ? action("Отметить как продано", "sold", e.id, true)
            : contactLink(e.contact || personContact(e.owner)),
        infoBox(classificationRows(e)),
      );
      break;
    case "auction": {
      const last = e.bids.at(-1),
        active = openAuction(e);
      extra = block(
        active
          ? receipt(
              last ? "Максимальная ставка" : "Стартовая цена",
              money(last?.amount ?? 1),
            )
          : last
            ? receipt("Итоговая цена", money(last.amount))
            : "",
        infoBox(
          classificationRows(e),
          row(
            e.closedAt ? "Завершён досрочно" : "Окончание",
            when(e.closedAt || e.end),
          ),
          row("Ставок", String(e.bids.length)),
        ),
        last && active ? row("Лидирует", esc(residentName(last.actor))) : "",
        active && !owner
          ? form(
              "bid",
              e.id,
              input(
                "Ваша ставка, ₽",
                "amount",
                "number",
                'min="' +
                  (last ? (last.amount + 0.01).toFixed(2) : 1) +
                  '" step="0.01" inputmode="decimal"',
              ),
              "Сделать ставку",
            )
          : active
            ? action("Завершить аукцион", "confirm-auction", e.id, true)
            : notice(
                last
                  ? "Победитель · " + esc(residentName(last.actor))
                  : "Торги без ставок",
              ),
        !active && last && (owner || last.actor === community.actor)
          ? contactLink(
              owner
                ? personContact(last.actor)
                : e.contact || personContact(e.owner),
            )
          : "",
      );
      break;
    }
    case "place":
      extra = block(
        infoBox(classificationRows(e)),
        e.point ? linkButton("Показать на карте", go("map/" + e.id), true) : "",
        e.contact ? contactLink(e.contact) : "",
      );
      break;
  }
  return block(
    img
      ? '<img class="detail-picture ' +
          kinds[e.kind].color +
          (e.kind === "sale" ? " sale-picture" : "") +
          '" src="' +
          esc(img) +
          '" alt="' +
          esc(e.title) +
          '">'
      : "",
    chip(esc(kindStatus(e)), kinds[e.kind].color),
    title(esc(e.title)),
    '<div class="post-by">' +
      esc(authorName(e)) +
      " · " +
      when(e.created) +
      '</div><p class="post-text">' +
      esc(e.text) +
      "</p>",
    extra,
  );
}
function serviceEdit(e) {
  if (!e || e.kind !== "service" || !isOwner(e))
    return notice("Услуга недоступна");
  const draft = { ...e, ...e.revision };
  return block(
    title("Редактировать услугу"),
    form(
      "edit",
      e.id,
      input("Название", "title", "text", 'value="' + esc(draft.title) + '"') +
        classificationFields("service", draft.category, draft.subcategory) +
        contactInput(draft.contact || personContact(e.owner)) +
        textarea("Описание работы", "text", draft.text) +
        input(
          "Новое фото (необязательно)",
          "image",
          "file",
          'accept="image/*"',
          false,
        ),
      "Отправить изменения на проверку",
    ),
  );
}
function moderationBody() {
  if (!person().moderator) return notice("Доступно модератору");
  const pending = community.entries.filter(
    (e) =>
      (e.kind === "service" && (!e.approved || e.revision)) ||
      (e.kind === "fund" && e.reports?.length && !e.removed),
  );
  const suggestions = community.categorySuggestions.filter((s) => !s.status);
  return block(
    title("Модерация"),
    section("Предложения категорий"),
    suggestions.length
      ? suggestions.map(categorySuggestionCard).join("")
      : notice("Новых предложений нет"),
    section("Услуги и обращения по сборам"),
    pending.length
      ? pending.map(feedCard).join("")
      : notice("Новых обращений нет"),
    section("Сборы посёлка"),
    ...community.entries.filter((e) => e.kind === "fund").map(feedCard),
  );
}
