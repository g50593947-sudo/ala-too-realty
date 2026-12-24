/** Фотографии с Unsplash (бесплатная лицензия Unsplash). */
export const u = (id: string, w = 1600) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

export const IMG = {
  hero: u("1600596542815-ffad4c1539a9", 2400),
  mountains: u("1464822759023-fed622ff2c3b", 2000),
  city: u("1545324418-cc1a3fa10c00", 1800),
  keys: u("1560518883-ce09059eeffa", 1400),
  interior: u("1600210492486-724fe5c67fb0", 1600),
  office: u("1497366216548-37526070297c", 1600),
};
