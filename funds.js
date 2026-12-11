const fundCovers = [
  ["lighting", "Освещение"],
  ["garden", "Озеленение"],
  ["playground", "Площадка"],
  ["neighbours", "Помощь соседям"],
];
function fundCoverPicker() {
  return (
    '<fieldset class="fund-cover-picker"><legend>Обложка</legend><div class="fund-cover-options">' +
    fundCovers
      .map(
        ([key, label], i) =>
          '<label class="fund-cover-option"><img class="fund-cover" alt="" src="assets/funds/' +
          key +
          '.svg"><span><input type="radio" name="cover" value="' +
          key +
          '"' +
          (i ? "" : " checked") +
          ">" +
          label +
          "</span></label>",
      )
      .join("") +
    "</div></fieldset>"
  );
}
function fundProgress(e) {
  return (
    '<div class="fund-progress">' +
    cap("Подтверждённые поступления") +
    "<strong>" +
    money(e.raised) +
    "</strong>" +
    meter(e.raised, e.goal, "Собрано") +
    "<span>из " +
    money(e.goal) +
    "</span></div>"
  );
}
function fundDetails(e) {
  const active = openFund(e);
  const management =
    isOwner(e) && !e.report
      ? active
        ? form(
            "payment",
            e.id,
            input(
              "Сумма полученного перевода, ₽",
              "amount",
              "number",
              'min="0.01" step="0.01"',
            ),
            "Подтвердить поступление",
          )
        : form(
            "report",
            e.id,
            textarea("Итог сбора", "text") +
              input(
                "Чек, документ или фото",
                "proof",
                "file",
                'accept="image/*,application/pdf"',
              ),
            "Опубликовать отчёт",
          )
      : "";
  return block(
    fundProgress(e),
    infoBox(row("Организатор", esc(authorName(e))), row("Срок", when(e.end))),
    section("При недоборе"),
    "<p>" + esc(e.shortage) + "</p>",
    active
      ? block(
          section("Реквизиты для перевода"),
          '<p class="info-box">' + esc(e.account) + "</p>",
          participated(e)
            ? notice(
                "Вы отметили участие",
                "Следите за поступлениями в этой карточке.",
                "ok",
              )
            : action("Я уже участвовал", "participate", e.id),
        )
      : "",
    e.report
      ? block(
          section("Отчёт организатора"),
          "<p>" + esc(e.report.text) + "</p>",
          '<a class="btn alt" download="' +
            esc(e.report.name) +
            '" href="' +
            esc(e.report.file) +
            '">' +
            icon("file", 16) +
            esc(e.report.name) +
            "</a>",
        )
      : "",
    management ? section("Организатору") + management : "",
    !isOwner(e) && !person().moderator
      ? contactLink(
          supportContact,
          "Пожаловаться в Telegram",
          true,
          "Вопрос по сбору " + e.id + " · " + e.title,
        )
      : "",
    person().moderator
      ? action("Снять с публикации", "remove-fund", e.id, true)
      : "",
  );
}
