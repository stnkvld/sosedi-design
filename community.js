/* Local demo data shared by the atlas, the feed and the publication forms. */
const kinds = {
  pet: { label: "Питомец", section: "Питомцы", icon: "paw", color: "lilac" },
  lost: {
    label: "Пропажа",
    section: "Сейчас ищут",
    icon: "search",
    color: "lime",
  },
  service: {
    label: "Услуга",
    section: "Услуги соседей",
    icon: "tool",
    color: "blue",
  },
  fund: { label: "Сбор", section: "Сборы", icon: "wallet", color: "sage" },
  give: {
    label: "Отдам бесплатно",
    section: "Отдам бесплатно",
    icon: "gift",
    color: "peach",
  },
  sale: { label: "Продажа", section: "Продажа", icon: "bag", color: "sage" },
  auction: {
    label: "Аукцион",
    section: "Аукционы",
    icon: "hammer",
    color: "butter",
  },
  place: {
    label: "Рекомендация",
    section: "Рекомендации",
    icon: "pin",
    color: "sky",
  },
  news: { label: "Новость", section: "Новости", icon: "file", color: "rose" },
};
Object.assign(paths, {
  paw: "M5 11c-2-2-2-5 0-5s4 4 2 5zm5-3c-2-2-1-6 1-6s3 5 1 6zm6 1c-2-1-1-6 1-6s3 5 1 6zm4 5c-2-1-1-5 1-5s2 4 0 5zm-14 3 4-5q2-3 5 0l3 5q2 5-3 4-3-2-6 0-5 1-3-4Z",
  gift: "M3 9h18v4H3z M5 13v8h14v-8 M12 9v12 M12 9C3 10 5 1 9 4z M12 9c9 1 7-8 3-5z",
  hammer: "m9 4 3-3 8 8-3 3z M7 11l4-5m2 3-4 5-3-3z M12 12l8 7-2 2-8-7 M3 21h7",
});
const people = {
  anna: {
    firstName: "Анна",
    lastName: "Белова",
    contact: "@sosedi_demo_anna",
  },
  maria: {
    firstName: "Мария",
    lastName: "Соколова",
    contact: "@sosedi_demo_maria",
    editor: true,
  },
  ivan: {
    firstName: "Иван",
    lastName: "Орлов",
    contact: "@sosedi_demo_ivan",
    moderator: true,
  },
};
const HOUR = 3600000;
const DAY = 24 * HOUR;
const dbKey = "sosedi-mvp1-atlas-v1";
const catalogRoutes = {
  service: "catalog",
  place: "places",
  give: "give",
  sale: "sale",
  auction: "auctions",
};
function sampleSale(now = Date.now()) {
  return {
    id: "junior-bike",
    kind: "sale",
    title: "Подростковый велосипед",
    owner: "ivan",
    created: now - 0.75 * HOUR,
    category: "Спорт и досуг",
    subcategory: "Велосипеды",
    price: 6500,
    image: "assets/junior-bike.webp",
    text: "Колёса 24 дюйма. Тормоза работают, седло регулируется. Можно посмотреть вечером.",
  };
}
function initialCommunity() {
  const now = Date.now();
  function post(id, kind, title, owner, age, properties) {
    return { id, kind, title, owner, created: now - age * HOUR, ...properties };
  }
  return {
    actor: "anna",
    joined: {},
    catalogPaths: [],
    categorySuggestions: [],
    participated: {},
    entries: [
      post("jessie", "pet", "Джесси", "maria", 54, {
        species: "Собака",
        breed: "Немецкий шпиц",
        text: "Белая шерсть и рыжее пятнышко за левым ухом.",
        image: "assets/spitz.svg",
      }),
      post("flash", "pet", "Флэш", "anna", 51, {
        species: "Собака",
        breed: "Мопс",
        text: "Бежевый, с чёрной мордочкой и хвостом колечком.",
        image: "assets/pug.svg",
      }),
      post("misha", "pet", "Миша", "ivan", 46, {
        species: "Кот",
        text: "Пушистый кот с янтарными глазами.",
        image: "assets/cat.svg",
      }),
      post("lost-jessie", "lost", "Ищем Джесси", "maria", 3, {
        pet: "jessie",
        where: "У северной калитки",
        when: now - 4 * HOUR,
        text: "На Джесси синий ошейник. Если встретите её на прогулке, напишите мне.",
        comments: [
          {
            author: "ivan",
            created: now - 2 * HOUR,
            text: "Около 17:00 видел похожую собаку у тропы к пруду.",
          },
        ],
      }),
      post("light", "fund", "Свет у калитки", "maria", 26, {
        image: "assets/funds/lighting.svg",
        text: "Поставим два фонаря на дорожке от остановки до северной калитки.",
        goal: 50000,
        raised: 32500,
        end: now + 4 * DAY,
        shortage: "Если не хватит на два фонаря, установим один.",
        account: "Мария С. · СБП · демонстрационные реквизиты",
      }),
      post("garden", "fund", "Цветы для сквера", "anna", 30, {
        image: "assets/funds/garden.svg",
        text: "Высадим многолетники у скамеек.",
        goal: 10000,
        raised: 1500,
        end: now + 8 * DAY,
        shortage: "Купим саженцы на собранную сумму.",
        account: "Анна Б. · СБП · демонстрационные реквизиты",
      }),
      post("sofa", "auction", "Диван для веранды", "ivan", 2, {
        category: "Дом и сад",
        subcategory: "Мебель",
        image: "assets/sofa.webp",
        text: "Рыжий вельветовый диван в хорошем состоянии. Забрать можно на выходных.",
        end: now + DAY,
        bids: [],
      }),
      post("walk", "service", "Погуляю с вашей собакой", "anna", 7, {
        category: "Питомцы",
        subcategory: "Выгул собак",
        price: "от 300 ₽ за прогулку",
        text: "Гуляю по утрам и вечерам. Знаю тихие дорожки у леса.",
        approved: true,
      }),
      post("repair", "service", "Настрою велосипед", "ivan", 40, {
        category: "Ремонт",
        subcategory: "Велосипеды",
        price: "По договорённости",
        text: "Проверю тормоза, переключатели и давление в шинах.",
        approved: true,
      }),
      post("plants", "give", "Рассада мяты", "anna", 5, {
        category: "Дом и сад",
        subcategory: "Сад и растения",
        text: "Остались три горшочка с мятой. Заходите за ними после шести.",
      }),
      sampleSale(now),
      post("park", "place", "Тропа у пруда", "ivan", 1, {
        category: "Прогулки",
        subcategory: "Парки и тропы",
        text: "Тихая тропа с настилом у воды. С коляской удобнее заходить со стороны Садовой.",
        point: [55, 33],
      }),
      post("cafe", "place", "Кафе у станции", "maria", 35, {
        category: "Кафе",
        subcategory: "Кофейни",
        text: "Хороший кофе и тёплые булочки после утренней прогулки.",
        point: [25, 68],
      }),
      post("doctor", "place", "Семейный врач", "anna", 48, {
        category: "Здоровье",
        subcategory: "Врачи",
        text: "Советую Ирину Петровну. Внимательно выслушивает и подробно объясняет назначения.",
      }),
      post("meeting", "news", "Встречаемся в сквере", "maria", 0.4, {
        text: "В субботу в 11:00 обсудим посадки у пруда. Встречаемся у главной скамейки.",
      }),
    ],
  };
}
function applyCatalogDefaults(saved) {
  if (saved.categorySuggestions) return saved;
  const examples = initialCommunity().entries;
  saved.catalogPaths ||= [];
  for (const e of saved.entries) {
    if (!Object.hasOwn(catalogRoutes, e.kind)) continue;
    const example = examples.find((item) => item.id === e.id);
    e.category = cleanLabel(e.category) || example?.category || "Другое";
    e.subcategory =
      cleanLabel(e.subcategory) ||
      (example?.category === e.category && example.subcategory) ||
      "Другое";
    if (e.kind === "service" || e.kind === "place") {
      saved.catalogPaths.push({
        kind: e.kind,
        category: e.category,
        subcategory: e.subcategory,
      });
    }
  }
  saved.categorySuggestions = [];
  return saved;
}
function cleanLabel(value) {
  return String(value || "")
    .normalize("NFC")
    .trim()
    .replace(/\s+/g, " ");
}
function loadCommunity() {
  try {
    const saved = JSON.parse(localStorage.getItem(dbKey));
    if (saved && people[saved.actor] && Array.isArray(saved.entries)) {
      if (!saved.entries.some((e) => e.id === "junior-bike"))
        saved.entries.push(sampleSale());
      return applyCatalogDefaults(saved);
    }
  } catch {
    /* Private browsing can disable local storage. */
  }
  return initialCommunity();
}
let community = loadCommunity();
function saveCommunity() {
  try {
    localStorage.setItem(dbKey, JSON.stringify(community));
  } catch {
    toast(
      "Изменения доступны в этой вкладке. Хранилище браузера заполнено или отключено.",
    );
  }
}
const person = () => people[community.actor];
const residentProfile = (id) => community.profiles?.[id] || people[id];
const profileName = ({ firstName, lastName }) =>
  [firstName, lastName].filter(Boolean).join(" ");
const profileInitials = ({ firstName, lastName }) =>
  [firstName, lastName].map((name) => [...name][0] || "").join("").toUpperCase();
const residentName = (id) => profileName(residentProfile(id));
const entry = (id) => community.entries.find((e) => e.id === id);
const isOwner = (e) => e.owner === community.actor;
const publicEntry = (e) => !e.removed && (e.kind !== "service" || e.approved);
const byNewest = (a, b) => b.created - a.created || a.id.localeCompare(b.id);
const byDeadline = (a, b) => a.end - b.end || byNewest(a, b);
const published = () => community.entries.filter(publicEntry).sort(byNewest);
const hiddenFeedKinds = () => community.feedHidden?.[community.actor] || [];
const participated = (e) =>
  (community.participated[community.actor] || []).includes(e.id);
const openFund = (e) => !e.report && e.raised < e.goal && e.end > Date.now();
const openAuction = (e) => !e.closedAt && e.end > Date.now();
function bannerEvent() {
  const feed = published();
  return (
    feed.find((e) => e.kind === "lost" && !e.found) ||
    feed
      .filter((e) => e.kind === "fund" && openFund(e) && !participated(e))
      .sort(byDeadline)[0] ||
    feed
      .filter((e) => e.kind === "auction" && openAuction(e))
      .sort(byDeadline)[0]
  );
}
function kindStatus(e) {
  switch (e.kind) {
    case "lost":
      return e.found ? "Найден" : "Потерялся";
    case "fund":
      return e.report
        ? "Отчёт опубликован"
        : openFund(e)
          ? "Идёт сбор"
          : "Ожидается отчёт";
    case "give":
      return e.given ? "Отдано" : "Можно забрать";
    case "sale":
      return e.sold ? "Продано" : "В продаже";
    case "auction":
      return openAuction(e) ? "Идут торги" : "Завершён";
    case "service":
      return e.approved ? "Услуга соседа" : "На проверке";
    default:
      return kinds[e.kind].label;
  }
}
function picture(e) {
  return e.kind === "lost" ? entry(e.pet)?.image : e.image;
}
function when(ms, withTime = true) {
  const d = new Date(ms);
  const day = d.toLocaleDateString("ru-RU", { day: "numeric", month: "short" });
  return withTime
    ? day +
        " · " +
        d.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })
    : day;
}
const postLink = (e) => go("post/" + encodeURIComponent(e.id));
const authorName = (e) => residentName(e.owner);
const newId = () => crypto.randomUUID();

const supportContact = "@sosedi_demo_support";
function personContact(id) {
  return community.contacts?.[id] || people[id].contact;
}
function contactDestination(value) {
  const raw = String(value || "").trim();
  const telegram =
    raw.match(/^(?:(?:https?:\/\/)?t\.me\/|@)([a-z][a-z0-9_]{0,31})\/?$/i) ||
    raw.match(/^([a-z][a-z0-9_]{0,31})$/i);
  if (telegram)
    return {
      href: "https://t.me/" + telegram[1],
      text: "@" + telegram[1],
      phone: false,
    };
  const phone = raw.replace(/[\s()-]/g, "");
  if (/^\+?[0-9]{7,15}$/.test(phone)) {
    const number = /^8\d{10}$/.test(phone) ? "+7" + phone.slice(1) : phone;
    return { href: "tel:" + number, text: raw, phone: true };
  }
  return null;
}
