/* Each path belongs to one catalog and has exactly two levels. */
const itemCategories = {
  "Дом и сад": ["Мебель", "Сад и растения", "Посуда и быт"],
  Техника: ["Электроника", "Бытовая техника"],
  "Детские вещи": ["Игрушки", "Одежда и обувь"],
  "Спорт и досуг": ["Велосипеды", "Спортивный инвентарь", "Книги и игры"],
};
const starterCategories = {
  service: {
    Питомцы: ["Выгул собак", "Передержка"],
    Ремонт: ["Велосипеды", "Бытовая техника"],
    "Дом и участок": ["Уборка", "Садовые работы"],
    Обучение: ["Репетиторы", "Занятия для детей"],
  },
  place: {
    Прогулки: ["Парки и тропы", "Набережные"],
    Кафе: ["Кофейни", "Семейные кафе"],
    Здоровье: ["Врачи", "Клиники"],
    Покупки: ["Продукты", "Товары для дома"],
  },
  give: itemCategories,
  sale: itemCategories,
  auction: itemCategories,
};
const catalogActions = {
  service: "Предложить услугу",
  place: "Добавить рекомендацию",
  give: "Отдать вещь",
  sale: "Разместить объявление",
  auction: "Выставить вещь",
};
function catalogTree(kind) {
  const tree = new Map(
    Object.entries(starterCategories[kind]).map(([category, children]) => [
      category,
      new Set(children),
    ]),
  );
  tree.set("Другое", new Set(["Другое"]));
  for (const path of community.catalogPaths) {
    if (path.kind !== kind || !path.category || !path.subcategory) continue;
    if (!tree.has(path.category)) tree.set(path.category, new Set());
    tree.get(path.category).add(path.subcategory);
  }
  return tree;
}
function existingLabel(labels, value) {
  const key = cleanLabel(value).toLocaleLowerCase("ru");
  return [...labels].find(
    (label) => cleanLabel(label).toLocaleLowerCase("ru") === key,
  );
}
const alphabetic = (labels) =>
  [...labels].sort((a, b) => a.localeCompare(b, "ru"));
function catalogPath(kind, ...parts) {
  return [
    catalogRoutes[kind],
    ...parts.filter(Boolean).map(encodeURIComponent),
  ].join("/");
}
function catalogBody(kind, category = "", subcategory = "") {
  const root = catalogRoutes[kind];
  const tree = catalogTree(kind);
  const children = tree.get(category);
  if ((category && !children) || (subcategory && !children?.has(subcategory))) {
    return block(
      notice("Раздел не найден"),
      linkButton("К категориям", go(root), true),
    );
  }
  const heading = directories.find(([route]) => route === root)[2];
  const items = published().filter((e) => e.kind === kind);
  const names = subcategory ? [] : alphabetic(children || tree.keys());
  const parent = subcategory ? category : heading;
  const nav = category
    ? '<a class="small-link" href="' +
      go(catalogPath(kind, subcategory ? category : "")) +
      '">' +
      icon("back", 14) +
      esc(parent) +
      "</a>"
    : "";
  const options = names.map((name) => {
    const matches = items.filter((e) =>
      category
        ? e.category === category && e.subcategory === name
        : e.category === name,
    );
    return categoryTile(
      catalogPath(kind, category, name),
      kind,
      esc(name),
      "Публикаций: " + matches.length,
    );
  });
  const formPath = [
    "new",
    kind,
    ...[category, subcategory].filter(Boolean).map(encodeURIComponent),
  ].join("/");
  return block(
    nav,
    title(esc(subcategory || category || heading)),
    !category && kind === "service" ? searchMarkup : "",
    !category && kind === "place"
      ? linkButton("Места на карте", go("map"), true)
      : "",
    subcategory
      ? '<div class="feed-list">' +
          (items
            .filter(
              (e) => e.category === category && e.subcategory === subcategory,
            )
            .map(feedCard)
            .join("") || notice("Публикаций пока нет")) +
          "</div>"
      : '<div class="block" data-catalog-tree>' +
          section(category ? "Подкатегории" : "Категории") +
          '<div class="list-panel">' +
          options.join("") +
          "</div>" +
          suggestCategoryButton(kind, category) +
          "</div>",
    !category && kind === "service"
      ? '<div class="feed-list" data-results hidden></div>'
      : "",
    linkButton(catalogActions[kind], go(formPath)),
  );
}
function levelSelect(label, name, names, current, disabled = false) {
  const opts = alphabetic(names).map(
    (n) =>
      '<option value="' +
      esc(n) +
      '"' +
      (n === current ? " selected" : "") +
      ">" +
      esc(n) +
      "</option>",
  );
  return (
    '<label class="field"><span>' +
    label +
    '</span><select name="' +
    name +
    '" aria-label="' +
    label +
    '"' +
    (disabled ? " disabled" : "") +
    ' required><option value="">Выберите из списка</option>' +
    opts.join("") +
    "</select></label>"
  );
}
function suggestCategoryButton(kind, category = "") {
  return (
    '<button class="btn alt" type="button" data-suggest-category="' +
    kind +
    '" data-parent-category="' +
    esc(category) +
    '">Предложить новую категорию</button>'
  );
}
function subcategoryFields(names, selected = "") {
  return levelSelect("Подкатегория", "subcategory", names, selected);
}
function classificationFields(kind, category = "", subcategory = "") {
  const tree = catalogTree(kind);
  const current = tree.has(category) ? category : "";
  return (
    '<div class="block catalog-fields" data-kind="' +
    kind +
    '">' +
    levelSelect("Категория", "category", tree.keys(), current) +
    '<div class="block" data-subcategory>' +
    (current ? subcategoryFields(tree.get(current), subcategory) : "") +
    "</div>" +
    suggestCategoryButton(kind, current) +
    "</div>"
  );
}
function updateClassification(target) {
  const group = target.closest(".catalog-fields");
  if (!group) return;
  const children = catalogTree(group.dataset.kind).get(target.value);
  group.querySelector("[data-subcategory]").innerHTML = children
    ? subcategoryFields(children)
    : "";
  group.querySelector("[data-suggest-category]").dataset.parentCategory =
    target.value;
}
function readClassification(f, kind) {
  const category = f.elements.category.value;
  const subcategory = f.elements.subcategory?.value;
  if (!catalogTree(kind).get(category)?.has(subcategory))
    throw Error("Выберите категорию и подкатегорию из справочника.");
  return { category, subcategory };
}

function categorySuggestionForm(kind, parent) {
  return form(
    "suggest-category",
    kind,
    '<label class="field"><span>Что предложить</span><select name="level">' +
      '<option value="category">Категорию</option><option value="subcategory"' +
      (parent ? " selected" : "") +
      ">Подкатегорию</option></select></label>" +
      '<div data-suggestion-parent' +
      (parent ? "" : " hidden") +
      ">" +
      levelSelect(
        "Родительская категория",
        "parent",
        catalogTree(kind).keys(),
        parent,
        !parent,
      ) +
      "</div>" +
      input("Название", "name", "text", 'maxlength="80"'),
    "Отправить модератору",
  );
}
function updateSuggestionLevel(select) {
  const isSubcategory = select.value === "subcategory";
  select.form.querySelector("[data-suggestion-parent]").hidden = !isSubcategory;
  select.form.elements.parent.disabled = !isSubcategory;
}
function categoryAlreadyExists(kind, parent, name) {
  const tree = catalogTree(kind);
  return existingLabel(parent ? tree.get(parent) || [] : tree.keys(), name);
}
function submitCategorySuggestion(kind, data) {
  const name = cleanLabel(data.name);
  const parent = data.level === "subcategory" ? data.parent : "";
  if (!name || name.length > 80) throw Error("Введите название до 80 символов.");
  if (data.level === "subcategory" && !catalogTree(kind).has(parent))
    throw Error("Выберите родительскую категорию.");
  if (categoryAlreadyExists(kind, parent, name))
    throw Error("Такое название уже есть в справочнике.");
  const pending = community.categorySuggestions.filter(
    (s) => !s.status && s.kind === kind && s.parent === parent,
  );
  if (existingLabel(pending.map((s) => s.name), name))
    throw Error("Такое предложение уже на рассмотрении.");
  community.categorySuggestions.push({
    id: newId(),
    kind,
    parent,
    name,
    author: community.actor,
  });
}
function reviewCategorySuggestion(id, approve) {
  const suggestion = community.categorySuggestions.find((s) => s.id === id);
  if (!suggestion || suggestion.status || !person().moderator) return false;
  const { kind, parent, name } = suggestion;
  if (approve && !categoryAlreadyExists(kind, parent, name)) {
    community.catalogPaths.push({
      kind,
      category: parent || name,
      subcategory: parent ? name : "Другое",
    });
  }
  suggestion.status = approve ? "approved" : "rejected";
  return true;
}
function categorySuggestionCard(s) {
  return (
    '<article class="block suggestion-card">' +
    chip(s.parent ? "Подкатегория" : "Категория", kinds[s.kind].color) +
    "<strong>" +
    esc(s.name) +
    "</strong>" +
    infoBox(
      row("Раздел", kinds[s.kind].section),
      s.parent ? row("Родительская категория", esc(s.parent)) : "",
      row("Автор", esc(residentName(s.author))),
    ) +
    action("Одобрить и опубликовать", "approve-category", s.id) +
    action("Отклонить", "reject-category", s.id, true) +
    "</article>"
  );
}
