/**
 * Наполнение базы демонстрационными данными.
 * Все объекты помечены isDemo = true и показываются на сайте с пометкой «Демо».
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { u } from "../src/lib/images";

const prisma = new PrismaClient();

const agents = [
  {
    name: "Айгерим Садыкова",
    role: "Руководитель отдела продаж",
    phone: "+996 555 000 111",
    whatsapp: "996555000111",
    email: "aigerim@ala-too-realty.demo",
    photo: u("1573497019940-1c28c88b4f3e", 800),
    experience: 11,
    languages: "русский, кыргызский, английский",
    deals: 340,
  },
  {
    name: "Тимур Абдыкадыров",
    role: "Эксперт по новостройкам",
    phone: "+996 555 000 222",
    whatsapp: "996555000222",
    email: "timur@ala-too-realty.demo",
    photo: u("1507003211169-0a1dd7228f2d", 800),
    experience: 8,
    languages: "русский, кыргызский",
    deals: 215,
  },
  {
    name: "Елена Ким",
    role: "Специалист по загородным домам",
    phone: "+996 555 000 333",
    whatsapp: "996555000333",
    email: "elena@ala-too-realty.demo",
    photo: u("1438761681033-6461ffad8d80", 800),
    experience: 9,
    languages: "русский, английский, корейский",
    deals: 190,
  },
  {
    name: "Нурлан Жээнбеков",
    role: "Коммерческая недвижимость и участки",
    phone: "+996 555 000 444",
    whatsapp: "996555000444",
    email: "nurlan@ala-too-realty.demo",
    photo: u("1500648767791-00dcc994a43e", 800),
    experience: 13,
    languages: "русский, кыргызский, турецкий",
    deals: 260,
  },
];

type Seed = {
  slug: string;
  title: string;
  type: string;
  district: string;
  address: string;
  priceUsd: number;
  rooms?: number;
  area: number;
  landArea?: number;
  floor?: number;
  floorsTotal?: number;
  yearBuilt?: number;
  condition?: string;
  complex?: string;
  completion?: string;
  description: string;
  features: string[];
  images: string[];
  lat: number;
  lng: number;
  featured?: boolean;
  agent: number;
};

const properties: Seed[] = [
  {
    slug: "3-komnatnaya-kvartira-zolotoy-kvadrat-kievskaya",
    title: "3-комнатная квартира с видом на горы в Золотом квадрате",
    type: "apartment",
    district: "Золотой квадрат (бульвар Эркиндик)",
    address: "ул. Киевская / ул. Тоголок Молдо",
    priceUsd: 168000,
    rooms: 3,
    area: 112,
    floor: 9,
    floorsTotal: 12,
    yearBuilt: 2019,
    condition: "Дизайнерский ремонт",
    description:
      "Просторная квартира в монолитном доме в самом центре Бишкека. Окна гостиной и спальни выходят на юг — из них открывается панорама хребта Ала-Тоо. Выполнен дизайнерский ремонт с натуральными материалами: дубовый паркет, кухня с островом, встроенные шкафы. Рядом площадь Ала-Тоо, парк Панфилова, рестораны и школы.\n\nКвартира продаётся с мебелью и техникой. Один собственник, документы готовы к сделке.",
    features: ["Вид на горы", "Подземный паркинг", "Мебель и техника", "Тёплый пол", "Кондиционеры", "Консьерж", "Закрытый двор"],
    images: [u("1600210492486-724fe5c67fb0"), u("1600566753190-17f0baa2a6c3"), u("1505693416388-ac5ce068fe85"), u("1600607687939-ce8a6c25118c")],
    lat: 42.8742,
    lng: 74.6052,
    featured: true,
    agent: 0,
  },
  {
    slug: "2-komnatnaya-kvartira-asanbay",
    title: "Светлая 2-комнатная квартира в Асанбае",
    type: "apartment",
    district: "Асанбай мкр (АУЦА)",
    address: "мкр. Асанбай, ул. Асаналиева",
    priceUsd: 89000,
    rooms: 2,
    area: 68,
    floor: 5,
    floorsTotal: 10,
    yearBuilt: 2021,
    condition: "Евроремонт",
    description:
      "Уютная квартира в тихом южном микрорайоне. Продуманная планировка: кухня-гостиная, изолированная спальня, гардеробная и просторная ванная. Большие окна и балкон с видом на горы. В шаговой доступности супермаркеты, частные школы и детские сады.\n\nПодходит для семьи или под сдачу в аренду — район пользуется стабильным спросом.",
    features: ["Балкон", "Евроремонт", "Детская площадка", "Видеонаблюдение", "Рядом школы"],
    images: [u("1502672260266-1c1ef2d93688"), u("1484154218962-a197022b5858"), u("1567496898669-ee935f5f647a")],
    lat: 42.8165,
    lng: 74.6262,
    featured: true,
    agent: 0,
  },
  {
    slug: "1-komnatnaya-kvartira-dzhal",
    title: "Компактная 1-комнатная квартира в Джале",
    type: "apartment",
    district: "Джал-29 мкр",
    address: "мкр. Джал-29",
    priceUsd: 54000,
    rooms: 1,
    area: 44,
    floor: 3,
    floorsTotal: 9,
    yearBuilt: 2017,
    condition: "Хороший ремонт",
    description:
      "Квартира-студия с отдельной спальной зоной в кирпичном доме. Тёплая, солнечная, с качественными пластиковыми окнами и новой сантехникой. Хороший вариант первой квартиры или инвестиции под аренду: рядом остановки общественного транспорта, рынок и торговые центры.",
    features: ["Кирпичный дом", "Новая сантехника", "Рядом транспорт", "Подходит под ипотеку"],
    images: [u("1522708323590-d24dbb6b0267"), u("1556909114-f6e7ad7d3136"), u("1513694203232-719a280e022f")],
    lat: 42.8262,
    lng: 74.5748,
    agent: 1,
  },
  {
    slug: "4-komnatnaya-kvartira-oktyabrskiy-rayon",
    title: "Семейная 4-комнатная квартира в Октябрьском районе",
    type: "apartment",
    district: "Октябрьский район",
    address: "ул. Токтоналиева / ул. Ахунбаева",
    priceUsd: 142000,
    rooms: 4,
    area: 136,
    floor: 7,
    floorsTotal: 14,
    yearBuilt: 2020,
    condition: "Евроремонт",
    description:
      "Большая квартира для семьи с детьми: три спальни, гостиная, кухня-столовая, две ванные комнаты и постирочная. Дом с собственной закрытой территорией, охраной и подземным паркингом. Рядом парк, спортивные секции и гимназии.",
    features: ["Две ванные комнаты", "Подземный паркинг", "Охрана 24/7", "Постирочная", "Закрытый двор"],
    images: [u("1493809842364-78817add7ffb"), u("1586023492125-27b2c045efd7"), u("1631679706909-1844bbd07221"), u("1598928506311-c55ded91a20c")],
    lat: 42.8418,
    lng: 74.6125,
    featured: true,
    agent: 0,
  },
  {
    slug: "chastnyy-dom-archa-beshik-s-sadom",
    title: "Современный дом с садом в Арча-Бешике",
    type: "house",
    district: "Арча-Бешик ж/м",
    address: "ж/м Арча-Бешик",
    priceUsd: 265000,
    rooms: 5,
    area: 240,
    landArea: 8,
    floorsTotal: 2,
    yearBuilt: 2022,
    condition: "Готов к проживанию",
    description:
      "Двухэтажный дом из качественного кирпича с панорамным остеклением гостиной. На первом этаже — кухня-гостиная с выходом на террасу, кабинет и гостевая спальня; на втором — три спальни с собственными санузлами. Участок 8 соток с ухоженным газоном, фруктовыми деревьями и местом для барбекю.\n\nЦентральная вода, газ, электричество 380 В. Тихая улица, асфальтированный подъезд.",
    features: ["Участок 8 соток", "Терраса", "Гараж на 2 авто", "Газ", "Центральная вода", "Сад", "Барбекю-зона"],
    images: [u("1600585154340-be6161a56a0c"), u("1600047509807-ba8f99d2cdde"), u("1600573472550-8090b5e0745e"), u("1600566753190-17f0baa2a6c3")],
    lat: 42.8905,
    lng: 74.5185,
    featured: true,
    agent: 2,
  },
  {
    slug: "villa-pered-gorami-ala-archa",
    title: "Вилла у подножия гор по дороге в Ала-Арчу",
    type: "house",
    district: "Пригород (Ала-Арча)",
    address: "с. Кашка-Суу, Аламудунский район",
    priceUsd: 520000,
    rooms: 6,
    area: 420,
    landArea: 20,
    floorsTotal: 2,
    yearBuilt: 2021,
    condition: "Премиальная отделка",
    description:
      "Загородная резиденция в 25 минутах от центра Бишкека, у входа в ущелье. Чистый горный воздух, тишина и вид на заснеженные вершины из каждой комнаты. В доме — зал с камином и вторым светом, винная комната, сауна, домашний кинотеатр. Участок 20 соток с бассейном, ландшафтным садом и гостевым домиком.",
    features: ["Бассейн", "Сауна", "Камин", "Гостевой дом", "Участок 20 соток", "Вид на горы", "Автономное отопление"],
    images: [u("1613490493576-7fde63acd811"), u("1512917774080-9991f1c4c750"), u("1600607687939-ce8a6c25118c"), u("1600210492486-724fe5c67fb0")],
    lat: 42.7395,
    lng: 74.5795,
    featured: true,
    agent: 2,
  },
  {
    slug: "dom-dlya-semi-kok-zhar",
    title: "Дом для большой семьи в Кок-Жаре",
    type: "house",
    district: "Кок-Жар ж/м",
    address: "ж/м Кок-Жар",
    priceUsd: 189000,
    rooms: 5,
    area: 210,
    landArea: 6,
    floorsTotal: 2,
    yearBuilt: 2018,
    condition: "Хороший ремонт",
    description:
      "Добротный дом в обжитом районе на юго-востоке города. Пять комнат, просторная кухня, две ванные, котельная. Во дворе — летняя кухня, навес для машин и небольшой огород. Рядом школа, мечеть, супермаркеты и остановки маршруток.",
    features: ["Участок 6 соток", "Летняя кухня", "Газовое отопление", "Навес для 2 авто"],
    images: [u("1564013799919-ab600027ffc6"), u("1570129477492-45c003edd2be"), u("1507089947368-19c1da9775ae")],
    lat: 42.8215,
    lng: 74.6478,
    agent: 2,
  },
  {
    slug: "zhk-ala-too-residence-2-komnatnaya",
    title: "2-комнатная квартира в ЖК «Ала-Тоо Резиденс»",
    type: "newbuild",
    district: "Октябрьский район",
    address: "пр. Чуй / ул. Горького",
    priceUsd: 78000,
    rooms: 2,
    area: 72,
    floor: 11,
    floorsTotal: 16,
    complex: "ЖК «Ала-Тоо Резиденс» (демо)",
    completion: "IV квартал 2027",
    condition: "ПСО (под самоотделку)",
    description:
      "Новый жилой комплекс бизнес-класса с собственной благоустроенной территорией, фитнес-залом и коммерческими помещениями на первом этаже. Квартира с панорамными окнами и видом на горы. Доступна рассрочка от застройщика до 24 месяцев без переплаты.",
    features: ["Рассрочка 24 месяца", "Панорамные окна", "Фитнес-зал", "Подземный паркинг", "Закрытая территория"],
    images: [u("1545324418-cc1a3fa10c00"), u("1600607687939-ce8a6c25118c"), u("1616594039964-ae9021a400a0")],
    lat: 42.8705,
    lng: 74.6205,
    featured: true,
    agent: 1,
  },
  {
    slug: "zhk-yuzhnye-vorota-3-komnatnaya",
    title: "3-комнатная квартира в ЖК «Южные ворота»",
    type: "newbuild",
    district: "Восток-5 мкр",
    address: "мкр. Восток-5",
    priceUsd: 96000,
    rooms: 3,
    area: 94,
    floor: 6,
    floorsTotal: 12,
    complex: "ЖК «Южные ворота» (демо)",
    completion: "II квартал 2027",
    condition: "Предчистовая отделка",
    description:
      "Комфорт-класс рядом с Южной магистралью. Дом из монолитного железобетона с вентилируемым фасадом, тихими лифтами и колясочными. Во дворе без машин — детские и спортивные площадки. Рядом строится школа и торговый центр.",
    features: ["Рассрочка 18 месяцев", "Двор без машин", "Колясочная", "Монолит", "Предчистовая отделка"],
    images: [u("1574362848149-11496d93a7c7"), u("1554995207-c18c203602cb"), u("1600566753190-17f0baa2a6c3"), u("1505693416388-ac5ce068fe85")],
    lat: 42.8366,
    lng: 74.6218,
    agent: 1,
  },
  {
    slug: "zhk-tunguch-park-1-komnatnaya",
    title: "1-комнатная квартира в ЖК «Тунгуч Парк»",
    type: "newbuild",
    district: "Тунгуч мкр",
    address: "мкр. Тунгуч",
    priceUsd: 46000,
    rooms: 1,
    area: 42,
    floor: 4,
    floorsTotal: 9,
    complex: "ЖК «Тунгуч Парк» (демо)",
    completion: "Дом сдан, 2026",
    condition: "Чистовая отделка",
    description:
      "Готовая квартира в сданном доме с чистовой отделкой от застройщика — можно заезжать сразу. Рядом парк, школы и торговые центры. Хороший вариант для молодой семьи или под сдачу: доступна ипотека от партнёрских банков.",
    features: ["Дом сдан", "Чистовая отделка", "Ипотека от банков-партнёров", "Рядом парк"],
    images: [u("1460317442991-0ec209397118"), u("1560448204-e02f11c3d0e2"), u("1484154218962-a197022b5858")],
    lat: 42.8462,
    lng: 74.6402,
    agent: 1,
  },
  {
    slug: "ofis-v-biznes-centre-chuy",
    title: "Офис 180 м² в бизнес-центре на проспекте Чуй",
    type: "commercial",
    district: "Первомайский район",
    address: "пр. Чуй, центр",
    priceUsd: 310000,
    area: 180,
    floor: 6,
    floorsTotal: 10,
    yearBuilt: 2016,
    condition: "Офисный ремонт",
    description:
      "Готовый офис класса B+ с открытым пространством, двумя переговорными, кабинетом руководителя и кухней. Центральное кондиционирование, оптоволоконный интернет, круглосуточная охрана и парковка для сотрудников. Подходит для собственного использования или как арендный бизнес.",
    features: ["Класс B+", "2 переговорные", "Парковка", "Охрана 24/7", "Центральное кондиционирование"],
    images: [u("1497366216548-37526070297c"), u("1497366811353-6870744d04b2"), u("1486406146926-c627a92ad1ab")],
    lat: 42.8775,
    lng: 74.5905,
    agent: 3,
  },
  {
    slug: "pomeshchenie-svobodnogo-naznacheniya-sverdlovskiy",
    title: "Помещение свободного назначения на первой линии",
    type: "commercial",
    district: "Свердловский район",
    address: "ул. Ахунбаева, первая линия",
    priceUsd: 225000,
    area: 145,
    floor: 1,
    floorsTotal: 9,
    yearBuilt: 2015,
    condition: "Под отделку арендатора",
    description:
      "Помещение на первом этаже жилого дома с отдельным входом и витринными окнами на оживлённую улицу. Высота потолков 3,6 м, мощность 30 кВт. Подходит под кафе, магазин, клинику или банк. Высокий пешеходный и автомобильный трафик.",
    features: ["Отдельный вход", "Витринные окна", "Потолки 3,6 м", "30 кВт", "Первая линия"],
    images: [u("1486406146926-c627a92ad1ab"), u("1497366811353-6870744d04b2")],
    lat: 42.8502,
    lng: 74.6182,
    agent: 3,
  },
  {
    slug: "uchastok-10-sotok-archa-beshik",
    title: "Участок 10 соток под строительство дома",
    type: "land",
    district: "Арча-Бешик ж/м",
    address: "ж/м Арча-Бешик, новый массив",
    priceUsd: 62000,
    area: 1000,
    landArea: 10,
    description:
      "Ровный участок правильной формы под индивидуальное жилищное строительство. Красная книга, государственный акт. Электричество по границе, газ и вода в 50 метрах. Асфальтированная дорога, рядом уже построенные дома.",
    features: ["Красная книга", "ИЖС", "Ровный рельеф", "Свет по границе", "Асфальт"],
    images: [u("1500382017468-9049fed747ef"), u("1501854140801-50d01698950b")],
    lat: 42.8945,
    lng: 74.5102,
    agent: 3,
  },
  {
    slug: "uchastok-s-vidom-na-gory-ala-archa",
    title: "Участок 15 соток с видом на горы",
    type: "land",
    district: "Пригород (Ала-Арча)",
    address: "с. Кой-Таш, Аламудунский район",
    priceUsd: 95000,
    area: 1500,
    landArea: 15,
    description:
      "Участок на возвышенности с беспрепятственным видом на хребет Ала-Тоо. Идеален под загородный дом или небольшой гостевой комплекс. Электричество подведено, вода — из арыка и скважины. 30 минут до центра Бишкека.",
    features: ["Вид на горы", "15 соток", "Свет подведён", "Скважина", "Документы готовы"],
    images: [u("1464822759023-fed622ff2c3b"), u("1506905925346-21bda4d32df4"), u("1501854140801-50d01698950b")],
    lat: 42.7205,
    lng: 74.6705,
    agent: 2,
  },
];

async function main() {
  await prisma.lead.deleteMany();
  await prisma.property.deleteMany();
  await prisma.agent.deleteMany();

  const createdAgents = [];
  for (const a of agents) createdAgents.push(await prisma.agent.create({ data: a }));

  for (const [i, p] of properties.entries()) {
    const { agent, features, images, ...rest } = p;
    await prisma.property.create({
      data: {
        ...rest,
        features: JSON.stringify(features),
        images: JSON.stringify(images),
        agentId: createdAgents[agent].id,
        isDemo: true,
        createdAt: new Date(Date.now() - i * 86_400_000),
      },
    });
  }

  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (email && password) {
    const passwordHash = await bcrypt.hash(password, 12);
    await prisma.admin.upsert({
      where: { email: email.toLowerCase() },
      update: { passwordHash },
      create: { email: email.toLowerCase(), passwordHash },
    });
    console.log(`Администратор: ${email}`);
  } else {
    console.warn("ADMIN_EMAIL / ADMIN_PASSWORD не заданы — администратор не создан");
  }

  console.log(`Создано риелторов: ${createdAgents.length}, объектов: ${properties.length}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
