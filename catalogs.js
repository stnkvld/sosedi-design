/* Each path belongs to one catalog and has exactly two levels. */
const starterPaths = {
  service: [
    ["Питомцы", "Выгул собак"],
    ["Питомцы", "Передержка"],
    ["Ремонт", "Велосипеды"],
    ["Ремонт", "Бытовая техника"],
  ],
  place: [
    ["Прогулки", "Парки и тропы"],
    ["Прогулки", "Набережные"],
    ["Кафе", "Кофейни"],
    ["Здоровье", "Врачи"],
    ["Здоровье", "Клиники"],
  ],
};
const catalogRoute = (kind) => (kind === "service" ? "catalog" : "places");
function catalogTree(kind) {
  const tree = new Map();
  function add(category, subcategory) {
    if (!category || !subcategory) return;
    if (!tree.has(category)) tree.set(category, new Set());
    tree.get(category).add(subcategory);
  }
  starterPaths[kind].forEach(([category, subcategory]) =>
    add(category, subcategory),
  );
  for (const p of [...community.entries, ...community.catalogPaths]) {
    if (p.kind === kind) add(p.category, p.subcategory);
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
    catalogRoute(kind),
    ...parts.filter(Boolean).map(encodeURIComponent),
  ].join("/");
}
function catalogBody(kind, category = "", subcategory = "") {
  const root = catalogRoute(kind);
  const tree = catalogTree(kind);
  const children = tree.get(category);
  if ((category && !children) || (subcategory && !children?.has(subcategory))) {
    return block(
      notice("Раздел не найден"),
      linkButton("К категориям", go(root), true),
    );
  }
  const heading = directories.find((row) => row[0] === root)[2];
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
          "</div></div>",
    !category && kind === "service"
      ? '<div class="feed-list" data-results hidden></div>'
      : "",
    linkButton(
      kind === "service" ? "Предложить услугу" : "Добавить рекомендацию",
      go(formPath),
    ),
  );
}
function levelSelect(label, name, names, current, createLabel) {
  const opts = alphabetic(names).map(
    (n) =>
      '<option value="pick:' +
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
    '" required><option value="">Выберите из списка</option>' +
    opts.join("") +
    '<option value="new">＋ ' +
    createLabel +
    "</option></select></label>"
  );
}
function newLabelField(label, name) {
  return (
    '<div hidden data-field="' +
    name +
    '">' +
    input(label, name, "text", 'disabled maxlength="80"') +
    "</div>"
  );
}
function subcategoryFields(names, selected = "") {
  if (!names.size) {
    return (
      '<input type="hidden" name="subcategory" value="new">' +
      input(
        "Название новой подкатегории",
        "newSubcategory",
        "text",
        'maxlength="80"',
      )
    );
  }
  return (
    levelSelect(
      "Подкатегория",
      "subcategory",
      names,
      selected,
      "Новая подкатегория",
    ) + newLabelField("Название новой подкатегории", "newSubcategory")
  );
}
function classificationFields(kind, category = "", subcategory = "") {
  const tree = catalogTree(kind);
  const current = tree.has(category) ? category : "";
  return (
    '<div class="block catalog-fields" data-kind="' +
    kind +
    '">' +
    levelSelect(
      "Категория",
      "category",
      tree.keys(),
      current,
      "Новая категория",
    ) +
    newLabelField("Название новой категории", "newCategory") +
    '<div class="block" data-subcategory>' +
    (current ? subcategoryFields(tree.get(current), subcategory) : "") +
    "</div></div>"
  );
}
function formLabel(form, selectName, inputName) {
  const choice = form.elements[selectName]?.value || "";
  return cleanLabel(
    choice === "new" ? form.elements[inputName].value : choice.slice(5),
  );
}
function toggleNewLabel(form, name, show) {
  const field = form.elements[name];
  field.closest("[data-field]").hidden = !show;
  field.disabled = !show;
}
function updateClassification(target) {
  const group = target.closest(".catalog-fields");
  if (!group) return;
  const f = target.form;
  if (target.name === "subcategory") {
    toggleNewLabel(f, "newSubcategory", target.value === "new");
    return;
  }
  if (target.name !== "category" && target.name !== "newCategory") return;
  if (target.name === "category") {
    toggleNewLabel(f, "newCategory", target.value === "new");
    if (target.value === "new") f.elements.newCategory.focus();
  }
  const cat = formLabel(f, "category", "newCategory");
  const tree = catalogTree(group.dataset.kind);
  const existing = existingLabel(tree.keys(), cat);
  const container = group.querySelector("[data-subcategory]");
  // Preserve a typed child while the resident is still typing its new parent.
  const key = !cat ? "" : existing ? "pick:" + existing : "new";
  if (target.name === "newCategory" && container.dataset.parent === key) return;
  container.dataset.parent = key;
  container.innerHTML = cat
    ? subcategoryFields(tree.get(existing) || new Set())
    : "";
}
function readClassification(f, kind) {
  const category = formLabel(f, "category", "newCategory");
  const subcategory = formLabel(f, "subcategory", "newSubcategory");
  if (!category || !subcategory)
    throw Error("Укажите категорию и подкатегорию.");
  const tree = catalogTree(kind);
  const parent = existingLabel(tree.keys(), category) || category;
  return {
    category: parent,
    subcategory:
      existingLabel(tree.get(parent) || [], subcategory) || subcategory,
  };
}
function rememberPath(kind, path) {
  if (
    !community.catalogPaths.some(
      (p) =>
        p.kind === kind &&
        p.category === path.category &&
        p.subcategory === path.subcategory,
    )
  )
    community.catalogPaths.push({
      kind,
      category: path.category,
      subcategory: path.subcategory,
    });
}
