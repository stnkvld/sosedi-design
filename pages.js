const pages = new Map();
function page(id, title, note, tab, body, options = {}) {
  pages.set(id, { id, title, note, tab, body, ...options });
}
page(
  "home",
  "Главная посёлка",
  "Баннер «Актуальное» и личный фильтр типов событий в ленте.",
  "home",
  homeBody,
);
page(
  "pets",
  "Питомцы посёлка",
  "Каталог с фотографиями и объявления о пропаже с комментариями соседей.",
  "sections",
  petCatalog,
);
page(
  "catalog",
  "Услуги соседей",
  "Житель предлагает свою работу и договаривается об услугах соседей в одном аккаунте.",
  "sections",
  (cat, sub) => catalogBody("service", cat, sub),
);
page(
  "funds",
  "Сборы",
  "Взносы поступают организатору напрямую. Отметка об участии меняет только личный баннер.",
  "sections",
  () => directoryBody("fund"),
);
page(
  "give",
  "Отдам бесплатно",
  "Владелец и сосед договариваются о передаче вещи.",
  "sections",
  (cat, sub) => catalogBody("give", cat, sub),
);
page(
  "sale",
  "Продажа",
  "Объявления с фиксированной ценой. Покупатель связывается с продавцом напрямую.",
  "sections",
  (cat, sub) => catalogBody("sale", cat, sub),
);
page(
  "auctions",
  "Аукционы",
  "Лот стартует с одного рубля. Торги заканчиваются по сроку или по подтверждению автора.",
  "sections",
  (cat, sub) => catalogBody("auction", cat, sub),
);
page(
  "places",
  "Рекомендации и места",
  "Совет можно оставить без адреса. Рекомендации с точкой доступны и на карте.",
  "sections",
  (cat, sub) => catalogBody("place", cat, sub),
);
page(
  "map",
  "Карта рекомендаций",
  "Нажмите на метку, чтобы прочитать рекомендацию соседа.",
  "sections",
  mapPage,
);
page(
  "news",
  "Новости",
  "Новости читают все жители. Новые публикации может добавить редактор.",
  "sections",
  () => directoryBody("news"),
);
page(
  "sections",
  "Разделы",
  "Каталоги, объявления и новости своего посёлка.",
  "sections",
  directoriesBody,
);
page(
  "create",
  "Новая публикация",
  "Выберите, чем хотите поделиться с соседями.",
  "create",
  createMenu,
);
page(
  "profile",
  "Профиль жителя",
  "Свои публикации, услуги и сборы в одном месте.",
  "profile",
  profileBody,
);
page(
  "edit-profile",
  "Редактировать профиль",
  "Имя и фамилия, которые соседи видят в приложении.",
  "profile",
  profileEditBody,
);
page(
  "welcome",
  "Первый вход",
  "Аккаунт Telegram и одно подтверждение проживания в посёлке.",
  "",
  welcomeBody,
  { noNav: true },
);
page(
  "choosePet",
  "Сообщить о пропаже",
  "Можно выбрать своего питомца или добавить карточку по пути.",
  "create",
  choosePet,
);
page(
  "moderation",
  "Модерация",
  "Предложения категорий, услуги жителей и обращения по сборам.",
  "profile",
  moderationBody,
  { mod: true },
);
const atlasCards = [
  "home",
  "welcome",
  "pets",
  "catalog",
  "funds",
  "give",
  "sale",
  "auctions",
  "places",
  "map",
  "news",
  "create",
  "profile",
  "edit-profile",
  "moderation",
];
const oldPaths = {
  home2: "home",
  fundDetail: "post/light",
  fundCreate: "new/fund",
  service: "post/walk",
  queue: "moderation",
  fundManage: "post/garden",
  fundReport: "funds",
};
function resolveScreen(path) {
  path = oldPaths[path] || path;
  let parts;
  try {
    parts = path.split("/").map(decodeURIComponent);
  } catch {
    return null;
  }
  const [id, arg, context, child] = parts;
  const base = pages.get(id);
  if (base) return { ...base, body: () => base.body(arg, context) };
  const e = entry(arg);
  if (id === "post" && e)
    return {
      id,
      title: e.title,
      note: kinds[e.kind].label + " · " + authorName(e),
      tab: "sections",
      body: () => postDetails(e),
    };
  if (id === "new" && kinds[arg])
    return {
      id,
      title: "Новая публикация",
      note: kinds[arg].label,
      tab: "create",
      body: () => newPost(arg, context, child),
    };
  if (id === "edit" && e)
    return {
      id,
      title: "Правка услуги",
      note: "Новая версия проходит модерацию.",
      tab: "profile",
      body: () => serviceEdit(e),
    };
  if (id === "contact" && e)
    return resolveScreen("post/" + encodeURIComponent(e.id));
  return null;
}
