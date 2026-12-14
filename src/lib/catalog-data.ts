/**
 * Beldi Store — source of truth for the catalogue.
 * Prices, weights, grind types, pack contents and gifts are exactly as agreed.
 * This data seeds the database and is used as a rendering fallback if the DB is unreachable.
 * Nothing here may be invented: no percentages for blends, no extra gifts, no extra fees.
 */

export type Lang = "ar" | "fr" | "en";
export type Tri = { ar: string; fr: string; en: string };
export type Grind = "whole" | "ground";
export type GrindChoice = Grind | "none";

export type VariantSeed = {
  id: string;
  label: string;
  grind: GrindChoice;
  price: number;
  stock: number;
};

export type ProductSeed = {
  slug: string;
  kind: "product" | "pack";
  group: "grain" | "blend" | "protein" | "pack";
  name: Tri;
  tagline: Tri;
  desc: Tri;
  ingredients: Tri[];
  contents: Tri[];
  image: string;
  imagePos: string;
  gifts: string[];
  grindable: boolean;
  weightLabel: string;
  sortOrder: number;
};

export const IMAGES = {
  field: "/images/scene-field.jpg",
  harvest: "/images/scene-harvest.jpg",
  milling: "/images/scene-milling.jpg",
  table: "/images/scene-table.jpg",
  sheetGrains: "/images/sheet-grains.jpg",
  sheetMixes: "/images/sheet-mixes.jpg",
  sheetPacks: "/images/sheet-packs.jpg",
  sheetGifts: "/images/sheet-gifts.jpg",
};

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */

function grainVariants(
  slug: string,
  weights: number[],
  whole: number[],
  ground: number[],
): VariantSeed[] {
  const out: VariantSeed[] = [];
  weights.forEach((w, i) => {
    out.push({ id: `${slug}-${w}kg-whole`, label: `${w}kg`, grind: "whole", price: whole[i], stock: 120 });
    out.push({ id: `${slug}-${w}kg-ground`, label: `${w}kg`, grind: "ground", price: ground[i], stock: 120 });
  });
  return out;
}

function sizeVariants(slug: string, sizes: string[], prices: number[]): VariantSeed[] {
  return sizes.map((s, i) => ({
    id: `${slug}-${s}`,
    label: s,
    grind: "none" as GrindChoice,
    price: prices[i],
    stock: 200,
  }));
}

function packVariants(slug: string, weight: string, whole: number, ground: number): VariantSeed[] {
  return [
    { id: `${slug}-whole`, label: weight, grind: "whole", price: whole, stock: 60 },
    { id: `${slug}-ground`, label: weight, grind: "ground", price: ground, stock: 60 },
  ];
}

/* ------------------------------------------------------------------ */
/* Gift items                                                          */
/* ------------------------------------------------------------------ */

export const GIFT_SEEDS = [
  {
    code: "nkhala",
    name: { ar: "النخالة (Nkhala)", fr: "Son de blé (Nkhala)", en: "Wheat bran (Nkhala)" } as Tri,
    desc: {
      ar: "نخالة القمح البلدي، هدية مجانية مع كل طلب يحتوي على القمح أو على باقة تحتوي على القمح.",
      fr: "Son de blé dur marocain, offert gratuitement avec toute commande contenant du blé.",
      en: "Moroccan wheat bran, offered free with every order containing wheat.",
    } as Tri,
    image: IMAGES.sheetGifts,
    imagePos: "100% 0%",
  },
  {
    code: "balbola",
    name: { ar: "البلبولة (Balbola)", fr: "Balbola (orge concassé)", en: "Balbola (cracked barley)" } as Tri,
    desc: {
      ar: "بلبولة الشعير البلدي، هدية مجانية مع كل طلب يحتوي على الشعير أو على باقة تحتوي على الشعير.",
      fr: "Orge concassé marocain, offert gratuitement avec toute commande contenant de l'orge.",
      en: "Moroccan cracked barley, offered free with every order containing barley.",
    } as Tri,
    image: IMAGES.sheetGifts,
    imagePos: "0% 100%",
  },
];

/* ------------------------------------------------------------------ */
/* Products                                                            */
/* ------------------------------------------------------------------ */

const W = [13, 15, 17, 19, 21, 23, 25, 27, 29, 30];
const C = [5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 29, 30];
const S = ["250g", "500g", "750g", "1kg"];

export const PRODUCTS: ProductSeed[] = [
  {
    slug: "qamh-bladi",
    kind: "product",
    group: "grain",
    name: { ar: "القمح البلدي", fr: "Blé dur marocain", en: "Moroccan Wheat" },
    tagline: {
      ar: "حبة بلدية كاملة أو مطحونة",
      fr: "Grain entier ou moulu",
      en: "Whole grain or ground",
    },
    desc: {
      ar: "قمح بلدي مغربي طبيعي، متوفر غير مطحون أو مطحون حسب اختياركم، بأوزان من 13kg إلى 30kg. منتوج أساسي في البيت المغربي، كيستعمل في العجين والكسكس والخبز والحريرة وكل وصفات المطبخ المغربي.",
      fr: "Blé dur marocain naturel, disponible en grains entiers ou moulu selon votre choix, de 13kg à 30kg. Un produit de base de la cuisine marocaine : pâte, couscous, pain, harira et toutes les recettes traditionnelles.",
      en: "Natural Moroccan durum wheat, available whole or ground to your choice, from 13kg to 30kg. A staple of the Moroccan kitchen: dough, couscous, bread, harira and every traditional recipe.",
    },
    ingredients: [{ ar: "قمح بلدي", fr: "Blé dur marocain", en: "Moroccan durum wheat" }],
    contents: [],
    image: IMAGES.sheetGrains,
    imagePos: "0% 0%",
    gifts: ["nkhala"],
    grindable: true,
    weightLabel: "13kg — 30kg",
    sortOrder: 1,
  },
  {
    slug: "cha3ir-bladi",
    kind: "product",
    group: "grain",
    name: { ar: "الشعير البلدي", fr: "Orge marocain", en: "Moroccan Barley" },
    tagline: {
      ar: "شعير بلدي غير مطحون أو مطحون",
      fr: "Orge entier ou moulu",
      en: "Whole or ground barley",
    },
    desc: {
      ar: "شعير بلدي مغربي، متوفر غير مطحون أو مطحون، بأوزان من 13kg إلى 30kg. كيستعمل في المطبخ المغربي لتحضير الحريرة والشوربات والخبز والمشروبات التقليدية، وبلبولة الشعير من أشهر مشتقاته.",
      fr: "Orge marocain, disponible entier ou moulu, de 13kg à 30kg. Utilisé dans la cuisine marocaine pour la harira, les soupes, le pain et les boissons traditionnelles ; sa balbola (orge concassé) est très prisée.",
      en: "Moroccan barley, available whole or ground, from 13kg to 30kg. Used in the Moroccan kitchen for harira, soups, bread and traditional drinks; its cracked form (balbola) is a household favourite.",
    },
    ingredients: [{ ar: "شعير بلدي", fr: "Orge marocain", en: "Moroccan barley" }],
    contents: [],
    image: IMAGES.sheetGrains,
    imagePos: "100% 0%",
    gifts: ["balbola"],
    grindable: true,
    weightLabel: "13kg — 30kg",
    sortOrder: 2,
  },
  {
    slug: "dra-bladi",
    kind: "product",
    group: "grain",
    name: { ar: "الذرة البلدية", fr: "Maïs marocain", en: "Moroccan Maize" },
    tagline: {
      ar: "ذرة بلدية كاملة أو مطحونة",
      fr: "Maïs entier ou moulu",
      en: "Whole or ground maize",
    },
    desc: {
      ar: "ذرة بلدية مغربية، متوفرة غير مطحونة أو مطحونة، بأوزان من 5kg إلى 30kg. كتستعمل في المطبخ المغربي لتحضير الحريرة والمسمن والخبز والحلويات التقليدية.",
      fr: "Maïs marocain, disponible entier ou moulu, de 5kg à 30kg. Utilisé dans la cuisine marocaine pour la harira, le msemen, le pain et les pâtisseries traditionnelles.",
      en: "Moroccan maize, available whole or ground, from 5kg to 30kg. Used in the Moroccan kitchen for harira, msemen, bread and traditional pastries.",
    },
    ingredients: [{ ar: "ذرة بلدية", fr: "Maïs marocain", en: "Moroccan maize" }],
    contents: [],
    image: IMAGES.sheetGrains,
    imagePos: "0% 100%",
    gifts: [],
    grindable: true,
    weightLabel: "5kg — 30kg",
    sortOrder: 3,
  },
  {
    slug: "farina",
    kind: "product",
    group: "grain",
    name: { ar: "الفارينة", fr: "Farine", en: "Farina Flour" },
    tagline: {
      ar: "منتوج مستقل عن النخالة",
      fr: "Produit distinct du son",
      en: "A product distinct from bran",
    },
    desc: {
      ar: "الفارينة، منتوج مستقل بذاته، متوفرة غير مطحونة أو مطحونة، بأوزان من 13kg إلى 30kg. كتستعمل في العجين والخبز والحلويات والصلصات في المطبخ المغربي. لا تخلط مع النخالة، فالنخالة منتوج مختلف ومستقل.",
      fr: "La farine, un produit distinct, disponible non moulue ou moulue, de 13kg à 30kg. Utilisée pour la pâte, le pain, les pâtisseries et les sauces. Ne pas confondre avec le son de blé, qui est un produit différent et séparé.",
      en: "Farina, a product of its own, available whole or ground, from 13kg to 30kg. Used for dough, bread, pastries and sauces. Not to be confused with wheat bran, which is a different, separate product.",
    },
    ingredients: [{ ar: "فارينة", fr: "Farine", en: "Farina" }],
    contents: [],
    image: IMAGES.sheetGrains,
    imagePos: "100% 100%",
    gifts: [],
    grindable: true,
    weightLabel: "13kg — 30kg",
    sortOrder: 4,
  },
  {
    slug: "khlat-hbob",
    kind: "product",
    group: "blend",
    name: { ar: "خليط الحبوب", fr: "Mélange de céréales", en: "Grain Blend" },
    tagline: {
      ar: "قمح، شعير، ذرة، حمص",
      fr: "Blé, orge, maïs, pois chiches",
      en: "Wheat, barley, maize, chickpeas",
    },
    desc: {
      ar: "خليط حبوب بلدية يحتوي على القمح والشعير والذرة والحمص. متوفر بأحجام 250g و500g و750g و1kg. خليط تقليدي كيستعمل في تحضير الشوربات والحلويات والوصفات البيتية المغربية.",
      fr: "Mélange de céréales contenant du blé, de l'orge, du maïs et des pois chiches. Disponible en 250g, 500g, 750g et 1kg. Un mélange traditionnel pour soupes, pâtisseries et recettes familiales.",
      en: "A traditional grain blend of wheat, barley, maize and chickpeas. Available in 250g, 500g, 750g and 1kg. Used for soups, pastries and home recipes.",
    },
    ingredients: [
      { ar: "القمح", fr: "Blé", en: "Wheat" },
      { ar: "الشعير", fr: "Orge", en: "Barley" },
      { ar: "الذرة", fr: "Maïs", en: "Maize" },
      { ar: "الحمص", fr: "Pois chiches", en: "Chickpeas" },
    ],
    contents: [],
    image: IMAGES.sheetMixes,
    imagePos: "0% 0%",
    gifts: [],
    grindable: false,
    weightLabel: "250g — 1kg",
    sortOrder: 5,
  },
  {
    slug: "khlat-hbob-assel",
    kind: "product",
    group: "blend",
    name: { ar: "خليط الحبوب بالعسل", fr: "Mélange de céréales au miel", en: "Grain Blend with Honey" },
    tagline: {
      ar: "خليط الحبوب والعسل",
      fr: "Céréales et miel",
      en: "Grains and honey",
    },
    desc: {
      ar: "خليط حبوب بلدية مع العسل. متوفر بأحجام 250g و500g و750g و1kg. منتوج تقليدي بطعم مميز، كيقدّم مع الشاي أو كوجبة خفيفة.",
      fr: "Mélange de céréales marocaines au miel. Disponible en 250g, 500g, 750g et 1kg. Un produit traditionnel au goût caractéristique, servi avec le thé ou en collation.",
      en: "A Moroccan grain blend with honey. Available in 250g, 500g, 750g and 1kg. A traditional product with a distinctive taste, served with tea or as a snack.",
    },
    ingredients: [
      { ar: "خليط الحبوب", fr: "Mélange de céréales", en: "Grain blend" },
      { ar: "العسل", fr: "Miel", en: "Honey" },
    ],
    contents: [],
    image: IMAGES.sheetMixes,
    imagePos: "100% 0%",
    gifts: [],
    grindable: false,
    weightLabel: "250g — 1kg",
    sortOrder: 6,
  },
  {
    slug: "slou-bladi",
    kind: "product",
    group: "blend",
    name: { ar: "السلو البلدي", fr: "Slou marocain", en: "Moroccan Slou" },
    tagline: {
      ar: "قمح محمص، بلبولة، حمص، زنجلان، عسل، زيت زيتون",
      fr: "Blé torréfié, balbola, pois chiches, sésame, miel, huile d'olive",
      en: "Roasted wheat, balbola, chickpeas, sesame, honey, olive oil",
    },
    desc: {
      ar: "السلو البلدي، وصفة مغربية تقليدية متوفرة بأحجام 250g و500g و750g و1kg. مكوناته كما هي معتمدة عندنا، بدون أي نسب مضافة.",
      fr: "Le slou marocain, recette traditionnelle disponible en 250g, 500g, 750g et 1kg. Ses ingrédients sont ceux approuvés, sans aucune proportion ajoutée.",
      en: "Moroccan slou, a traditional recipe available in 250g, 500g, 750g and 1kg. Its ingredients are exactly as approved, with no added proportions.",
    },
    ingredients: [
      { ar: "قمح محمص ومطحون", fr: "Blé torréfié et moulu", en: "Roasted and ground wheat" },
      { ar: "بلبولة الشعير", fr: "Balbola d'orge", en: "Cracked barley (balbola)" },
      { ar: "حمص محمص ومطحون", fr: "Pois chiches torréfiés et moulus", en: "Roasted and ground chickpeas" },
      { ar: "زنجلان", fr: "Sésame", en: "Sesame" },
      { ar: "عسل", fr: "Miel", en: "Honey" },
      { ar: "زيت زيتون بلدي", fr: "Huile d'olive beldi", en: "Beldi olive oil" },
    ],
    contents: [],
    image: IMAGES.sheetMixes,
    imagePos: "0% 100%",
    gifts: [],
    grindable: false,
    weightLabel: "250g — 1kg",
    sortOrder: 7,
  },
  {
    slug: "protein-bladi",
    kind: "product",
    group: "protein",
    name: { ar: "البروتين الطبيعي بدون عسل", fr: "Protéine naturelle sans miel", en: "Natural Protein without Honey" },
    tagline: {
      ar: "خليط بروتين طبيعي بدون عسل",
      fr: "Mélange protéiné naturel sans miel",
      en: "Natural protein blend without honey",
    },
    desc: {
      ar: "خليط بروتين طبيعي بدون عسل. التركيبة المرجعية للـ 1kg مبينة هنا كما هي. متوفر بأحجام 250g و500g و750g و1kg. منتوج غذائي تقليدي، بدون أي ادعاءات طبية أو وعود مضمونة.",
      fr: "Mélange protéiné naturel sans miel. La composition de référence pour 1kg est indiquée telle quelle. Disponible en 250g, 500g, 750g et 1kg. Produit alimentaire traditionnel, sans aucune allégation médicale ni promesse garantie.",
      en: "Natural protein blend without honey. The reference composition for 1kg is shown exactly as agreed. Available in 250g, 500g, 750g and 1kg. A traditional food product, with no medical claims or guaranteed promises.",
    },
    ingredients: [
      { ar: "حمص 200g", fr: "Pois chiches 200g", en: "Chickpeas 200g" },
      { ar: "لوز 150g", fr: "Amandes 150g", en: "Almonds 150g" },
      { ar: "كاوكاو 150g", fr: "Cacao 150g", en: "Cocoa 150g" },
      { ar: "زنجلان 100g", fr: "Sésame 100g", en: "Sesame 100g" },
      { ar: "بذور القرع 100g", fr: "Graines de courge 100g", en: "Pumpkin seeds 100g" },
      { ar: "شوفان 100g", fr: "Avoine 100g", en: "Oats 100g" },
      { ar: "قمح 100g", fr: "Blé 100g", en: "Wheat 100g" },
      { ar: "دقيق الشعير 100g", fr: "Farine d'orge 100g", en: "Barley flour 100g" },
    ],
    contents: [],
    image: IMAGES.sheetMixes,
    imagePos: "100% 100%",
    gifts: [],
    grindable: false,
    weightLabel: "250g — 1kg · 1kg = 1000g",
    sortOrder: 8,
  },
  {
    slug: "protein-assel",
    kind: "product",
    group: "protein",
    name: { ar: "البروتين الطبيعي بالعسل", fr: "Protéine naturelle au miel", en: "Natural Protein with Honey" },
    tagline: {
      ar: "خليط البروتين الطبيعي والعسل",
      fr: "Protéine naturelle et miel",
      en: "Natural protein and honey",
    },
    desc: {
      ar: "خليط البروتين الطبيعي مع العسل، منتوج مستقل. متوفر بأحجام 250g و500g و750g و1kg. بدون أي ادعاءات طبية أو وعود مضمونة بزيادة الوزن أو العضلات.",
      fr: "Mélange de protéine naturelle avec miel, produit distinct. Disponible en 250g, 500g, 750g et 1kg. Sans aucune allégation médicale ni promesse de prise de poids ou de muscle.",
      en: "Natural protein blend with honey, a separate product. Available in 250g, 500g, 750g and 1kg. No medical claims and no guaranteed promises about weight or muscle gain.",
    },
    ingredients: [
      { ar: "خليط البروتين الطبيعي", fr: "Mélange de protéine naturelle", en: "Natural protein blend" },
      { ar: "العسل", fr: "Miel", en: "Honey" },
    ],
    contents: [],
    image: IMAGES.sheetPacks,
    imagePos: "0% 0%",
    gifts: [],
    grindable: false,
    weightLabel: "250g — 1kg",
    sortOrder: 9,
  },
  {
    slug: "pack-economique",
    kind: "pack",
    group: "pack",
    name: { ar: "Pack Économique", fr: "Pack Économique", en: "Pack Économique" },
    tagline: { ar: "15kg", fr: "15kg", en: "15kg" },
    desc: {
      ar: "باقة اقتصادية بوزن 15kg، تحتوي على 10kg قمح و5kg ذرة. متوفرة غير مطحونة أو مطحونة. التوصيل مجاني والهدايا تضاف تلقائياً.",
      fr: "Pack économique de 15kg : 10kg de blé et 5kg de maïs. Disponible entier ou moulu. Livraison gratuite et cadeaux ajoutés automatiquement.",
      en: "Economy pack of 15kg: 10kg wheat and 5kg maize. Available whole or ground. Free delivery and gifts added automatically.",
    },
    ingredients: [],
    contents: [
      { ar: "10kg قمح", fr: "10kg de blé", en: "10kg wheat" },
      { ar: "5kg ذرة", fr: "5kg de maïs", en: "5kg maize" },
    ],
    image: IMAGES.sheetPacks,
    imagePos: "100% 0%",
    gifts: ["nkhala"],
    grindable: true,
    weightLabel: "15kg",
    sortOrder: 10,
  },
  {
    slug: "pack-2",
    kind: "pack",
    group: "pack",
    name: { ar: "Pack 2", fr: "Pack 2", en: "Pack 2" },
    tagline: { ar: "15kg", fr: "15kg", en: "15kg" },
    desc: {
      ar: "باقة بوزن 15kg، تحتوي على 5kg قمح و5kg شعير و5kg ذرة. متوفرة غير مطحونة أو مطحونة. التوصيل مجاني والهدايا تضاف تلقائياً.",
      fr: "Pack de 15kg : 5kg de blé, 5kg d'orge et 5kg de maïs. Disponible entier ou moulu. Livraison gratuite et cadeaux ajoutés automatiquement.",
      en: "Pack of 15kg: 5kg wheat, 5kg barley and 5kg maize. Available whole or ground. Free delivery and gifts added automatically.",
    },
    ingredients: [],
    contents: [
      { ar: "5kg قمح", fr: "5kg de blé", en: "5kg wheat" },
      { ar: "5kg شعير", fr: "5kg d'orge", en: "5kg barley" },
      { ar: "5kg ذرة", fr: "5kg de maïs", en: "5kg maize" },
    ],
    image: IMAGES.sheetPacks,
    imagePos: "0% 100%",
    gifts: ["nkhala", "balbola"],
    grindable: true,
    weightLabel: "15kg",
    sortOrder: 11,
  },
  {
    slug: "pack-famille",
    kind: "pack",
    group: "pack",
    name: { ar: "Pack Famille", fr: "Pack Famille", en: "Pack Famille" },
    tagline: { ar: "20kg", fr: "20kg", en: "20kg" },
    desc: {
      ar: "باقة العائلة بوزن 20kg، تحتوي على 10kg قمح و10kg شعير. متوفرة غير مطحونة أو مطحونة. التوصيل مجاني والهدايا تضاف تلقائياً.",
      fr: "Pack Famille de 20kg : 10kg de blé et 10kg d'orge. Disponible entier ou moulu. Livraison gratuite et cadeaux ajoutés automatiquement.",
      en: "Family pack of 20kg: 10kg wheat and 10kg barley. Available whole or ground. Free delivery and gifts added automatically.",
    },
    ingredients: [],
    contents: [
      { ar: "10kg قمح", fr: "10kg de blé", en: "10kg wheat" },
      { ar: "10kg شعير", fr: "10kg d'orge", en: "10kg barley" },
    ],
    image: IMAGES.sheetPacks,
    imagePos: "100% 100%",
    gifts: ["nkhala", "balbola"],
    grindable: true,
    weightLabel: "20kg",
    sortOrder: 12,
  },
  {
    slug: "pack-4",
    kind: "pack",
    group: "pack",
    name: { ar: "Pack 4", fr: "Pack 4", en: "Pack 4" },
    tagline: { ar: "20kg", fr: "20kg", en: "20kg" },
    desc: {
      ar: "باقة بوزن 20kg، تحتوي على 10kg قمح و5kg شعير و5kg ذرة. متوفرة غير مطحونة أو مطحونة. التوصيل مجاني والهدايا تضاف تلقائياً.",
      fr: "Pack de 20kg : 10kg de blé, 5kg d'orge et 5kg de maïs. Disponible entier ou moulu. Livraison gratuite et cadeaux ajoutés automatiquement.",
      en: "Pack of 20kg: 10kg wheat, 5kg barley and 5kg maize. Available whole or ground. Free delivery and gifts added automatically.",
    },
    ingredients: [],
    contents: [
      { ar: "10kg قمح", fr: "10kg de blé", en: "10kg wheat" },
      { ar: "5kg شعير", fr: "5kg d'orge", en: "5kg barley" },
      { ar: "5kg ذرة", fr: "5kg de maïs", en: "5kg maize" },
    ],
    image: IMAGES.sheetGifts,
    imagePos: "0% 0%",
    gifts: ["nkhala", "balbola"],
    grindable: true,
    weightLabel: "20kg",
    sortOrder: 13,
  },
];

export const ALL_VARIANTS: (VariantSeed & { productSlug: string })[] = [
  ...grainVariants("qamh-bladi", W, [140, 150, 160, 165, 175, 180, 190, 195, 205, 220], [160, 175, 185, 195, 205, 215, 225, 240, 250, 255]).map((v) => ({ ...v, productSlug: "qamh-bladi" })),
  ...grainVariants("cha3ir-bladi", W, [145, 155, 160, 170, 180, 190, 195, 205, 210, 215], [130, 140, 155, 165, 180, 190, 205, 215, 230, 235]).map((v) => ({ ...v, productSlug: "cha3ir-bladi" })),
  ...grainVariants("dra-bladi", C, [115, 125, 140, 160, 180, 205, 225, 245, 265, 285, 305, 325, 345, 355], [130, 140, 160, 185, 210, 235, 260, 285, 310, 330, 355, 380, 405, 420]).map((v) => ({ ...v, productSlug: "dra-bladi" })),
  ...grainVariants("farina", W, [150, 165, 180, 195, 210, 225, 240, 255, 270, 280], [170, 185, 200, 215, 230, 245, 260, 275, 290, 300]).map((v) => ({ ...v, productSlug: "farina" })),
  ...sizeVariants("khlat-hbob", S, [95, 110, 125, 140]).map((v) => ({ ...v, productSlug: "khlat-hbob" })),
  ...sizeVariants("khlat-hbob-assel", S, [115, 135, 155, 180]).map((v) => ({ ...v, productSlug: "khlat-hbob-assel" })),
  ...sizeVariants("slou-bladi", S, [110, 150, 190, 210]).map((v) => ({ ...v, productSlug: "slou-bladi" })),
  ...sizeVariants("protein-bladi", S, [99, 119, 139, 159]).map((v) => ({ ...v, productSlug: "protein-bladi" })),
  ...sizeVariants("protein-assel", S, [109, 139, 169, 199]).map((v) => ({ ...v, productSlug: "protein-assel" })),
  ...packVariants("pack-economique", "15kg", 169, 195).map((v) => ({ ...v, productSlug: "pack-economique" })),
  ...packVariants("pack-2", "15kg", 165, 189).map((v) => ({ ...v, productSlug: "pack-2" })),
  ...packVariants("pack-famille", "20kg", 159, 189).map((v) => ({ ...v, productSlug: "pack-famille" })),
  ...packVariants("pack-4", "20kg", 185, 219).map((v) => ({ ...v, productSlug: "pack-4" })),
];

/* ------------------------------------------------------------------ */
/* Cinematic prologue scenes                                           */
/* ------------------------------------------------------------------ */

export const SCENE_SEEDS = [
  {
    sortOrder: 1,
    image: IMAGES.field,
    imagePos: "50% 50%",
    title: { ar: "الفلاح والأرض", fr: "Le paysan et la terre", en: "The farmer and the land" } as Tri,
    text: {
      ar: "من أرض بلادنا، ومن خير أرضنا، كتبدأ حكاية الحبوب البلدية.",
      fr: "De notre terre, de la bénédiction de notre sol, commence l'histoire des céréales beldi.",
      en: "From our land, from the blessing of our soil, the story of our beldi grains begins.",
    } as Tri,
  },
  {
    sortOrder: 2,
    image: IMAGES.harvest,
    imagePos: "50% 50%",
    title: { ar: "الحصاد", fr: "La récolte", en: "The harvest" } as Tri,
    text: {
      ar: "بالعناية والصبر، كنجمعو حبوبنا ونوجدوها باش توصل ليكم.",
      fr: "Avec soin et patience, nous rassemblons nos grains et les préparons pour vous.",
      en: "With care and patience, we gather our grains and prepare them to reach you.",
    } as Tri,
  },
  {
    sortOrder: 3,
    image: IMAGES.milling,
    imagePos: "50% 50%",
    title: { ar: "الطحن والتحضير", fr: "La mouture et la préparation", en: "Milling and preparation" } as Tri,
    text: {
      ar: "من بعد الحصاد، كتدوز الحبوب لمرحلة التحضير والطحن، باش نوفروا ليكم الاختيار اللي كيناسبكم.",
      fr: "Après la récolte, les grains passent par la préparation et la mouture, pour vous offrir le choix qui vous convient.",
      en: "After the harvest, the grains go through preparation and milling, so you can choose what suits you.",
    } as Tri,
  },
  {
    sortOrder: 4,
    image: IMAGES.sheetGifts,
    imagePos: "100% 100%",
    title: { ar: "المنتجات", fr: "Les produits", en: "The products" } as Tri,
    text: {
      ar: "قمح، شعير، ذرة، فارينة ومنتجات بلدية متنوعة، اختاروا اللي بغيتو.",
      fr: "Blé, orge, maïs, farine et produits beldi variés, choisissez ce que vous voulez.",
      en: "Wheat, barley, maize, farina and a variety of beldi products — choose what you want.",
    } as Tri,
  },
  {
    sortOrder: 5,
    image: IMAGES.table,
    imagePos: "50% 50%",
    title: { ar: "المائدة المغربية", fr: "La table marocaine", en: "The Moroccan table" } as Tri,
    text: {
      ar: "ومن أرض بلادنا حتى لمائدتكم، Beldi Store كتقرب ليكم المنتجات البلدية فين ما كنتو.",
      fr: "De notre terre jusqu'à votre table, Beldi Store rapproche les produits beldi de vous, où que vous soyez.",
      en: "From our land to your table, Beldi Store brings beldi products closer to you, wherever you are.",
    } as Tri,
  },
];

/* ------------------------------------------------------------------ */
/* Editorial section: getting to know the products                      */
/* ------------------------------------------------------------------ */

export const KNOW_SEEDS: { key: string; title: Tri; body: Tri }[] = [
  {
    key: "wheat",
    title: { ar: "القمح البلدي", fr: "Le blé dur marocain", en: "Moroccan wheat" },
    body: {
      ar: "القمح البلدي هو أساس المائدة المغربية: كيتدخل في العجين والخبز والكسكس والحريرة والبسيسة. كيتباع غير مطحون أو مطحون حسب الحاجة، وكل وزن عندو سعرو بوضوح.",
      fr: "Le blé dur est la base de la table marocaine : pâte, pain, couscous, harira, bassissa. Vendu entier ou moulu selon le besoin, chaque poids a son prix clairement affiché.",
      en: "Durum wheat is the base of the Moroccan table: dough, bread, couscous, harira, bassissa. Sold whole or ground as needed, each weight clearly priced.",
    },
  },
  {
    key: "barley",
    title: { ar: "الشعير والبلبولة", fr: "L'orge et la balbola", en: "Barley and balbola" },
    body: {
      ar: "الشعير كيدخل في الشوربات والحريرة والخبز، وبلبولة الشعير (Balbola) هي الحبة المكسرة اللي كتستعمل في وصفات تقليدية كثيرة. البلبولة كتجي هدية مع كل طلب فيه شعير.",
      fr: "L'orge entre dans les soupes, la harira et le pain ; la balbola (orge concassé) s'utilise dans de nombreuses recettes traditionnelles. La balbola est offerte avec toute commande contenant de l'orge.",
      en: "Barley goes into soups, harira and bread; balbola (cracked barley) is used in many traditional recipes. Balbola is gifted with every order containing barley.",
    },
  },
  {
    key: "corn",
    title: { ar: "الذرة البلدية", fr: "Le maïs marocain", en: "Moroccan maize" },
    body: {
      ar: "الذرة البلدية كتستعمل في الحريرة والمسمن والخبز والحلويات التقليدية. متوفرة كاملة أو مطحونة، من 5kg حتى 30kg.",
      fr: "Le maïs marocain s'utilise dans la harira, le msemen, le pain et les pâtisseries traditionnelles. Disponible entier ou moulu, de 5kg à 30kg.",
      en: "Moroccan maize is used in harira, msemen, bread and traditional pastries. Available whole or ground, from 5kg to 30kg.",
    },
  },
  {
    key: "farina",
    title: { ar: "الفارينة", fr: "La farine", en: "Farina" },
    body: {
      ar: "الفارينة منتوج مستقل كيستعمل في العجين والخبز والحلويات والصلصات. ماشي هي النخالة: النخالة (Nkhala) منتوج آخر كتجي هدية مع القمح.",
      fr: "La farine est un produit distinct utilisé pour la pâte, le pain, les pâtisseries et les sauces. Elle n'est pas le son : le son (Nkhala) est un autre produit, offert avec le blé.",
      en: "Farina is a separate product used for dough, bread, pastries and sauces. It is not bran: bran (Nkhala) is another product, gifted with wheat.",
    },
  },
  {
    key: "chickpea",
    title: { ar: "الحمص", fr: "Les pois chiches", en: "Chickpeas" },
    body: {
      ar: "الحمص كيدخل في خليط الحبوب وفي السلو وفي البروتين الطبيعي، وكيستعمل بزاف في المطبخ المغربي فالشوربات والسلطات والطبخات.",
      fr: "Les pois chiches entrent dans le mélange de céréales, le slou et la protéine naturelle, et sont très utilisés dans la cuisine marocaine.",
      en: "Chickpeas go into the grain blend, the slou and the natural protein, and are widely used in Moroccan cooking.",
    },
  },
  {
    key: "nuts",
    title: { ar: "اللوز والمكسرات", fr: "Amandes et fruits secs", en: "Almonds and nuts" },
    body: {
      ar: "اللوز كيدخل في البروتين الطبيعي وفي الحلويات المغربية التقليدية بحال البسطيلة والغريبة والسلو.",
      fr: "Les amandes entrent dans la protéine naturelle et dans les pâtisseries marocaines traditionnelles comme la pastilla, la ghriba et le slou.",
      en: "Almonds go into the natural protein and into traditional Moroccan pastries such as pastilla, ghriba and slou.",
    },
  },
  {
    key: "seeds",
    title: { ar: "الزنجلان والبذور", fr: "Sésame et graines", en: "Sesame and seeds" },
    body: {
      ar: "الزنجلان وبذور القرع كيدخلو في السلو وفي البروتين الطبيعي، وكيتستعملو فالخبز والحلويات والسلطات.",
      fr: "Le sésame et les graines de courge entrent dans le slou et la protéine naturelle, et s'utilisent dans le pain, les pâtisseries et les salades.",
      en: "Sesame and pumpkin seeds go into the slou and the natural protein, and are used in bread, pastries and salads.",
    },
  },
  {
    key: "honey",
    title: { ar: "العسل", fr: "Le miel", en: "Honey" },
    body: {
      ar: "العسل كيدخل في خليط الحبوب بالعسل، وفي السلو البلدي، وفي البروتين الطبيعي بالعسل. ما كنذكروش نسب العسل، حيت التركيبة معتمدة كما هي.",
      fr: "Le miel entre dans le mélange de céréales au miel, le slou et la protéine naturelle au miel. Nous n'indiquons pas de proportions : la composition est celle approuvée.",
      en: "Honey goes into the honey grain blend, the slou and the natural protein with honey. We do not state proportions: the composition is the approved one.",
    },
  },
  {
    key: "olive",
    title: { ar: "زيت الزيتون", fr: "L'huile d'olive", en: "Olive oil" },
    body: {
      ar: "زيت الزيتون البلدي كيدخل في السلو البلدي، وكيستعمل فالطبخ المغربي والسلطات والخبز.",
      fr: "L'huile d'olive beldi entre dans le slou marocain et s'utilise dans la cuisine marocaine, les salades et le pain.",
      en: "Beldi olive oil goes into the Moroccan slou and is used in Moroccan cooking, salads and bread.",
    },
  },
  {
    key: "slou",
    title: { ar: "السلو", fr: "Le slou", en: "Slou" },
    body: {
      ar: "السلو البلدي وصفة تقليدية مبنية على القمح محمص ومطحون، بلبولة الشعير، الحمص محمص ومطحون، الزنجلان، العسل وزيت الزيتون البلدي.",
      fr: "Le slou marocain est une recette traditionnelle à base de blé torréfié et moulu, balbola d'orge, pois chiches torréfiés et moulus, sésame, miel et huile d'olive beldi.",
      en: "Moroccan slou is a traditional recipe of roasted ground wheat, cracked barley, roasted ground chickpeas, sesame, honey and beldi olive oil.",
    },
  },
  {
    key: "blends",
    title: { ar: "خلطات الحبوب", fr: "Les mélanges de céréales", en: "Grain blends" },
    body: {
      ar: "خلطات الحبوب كتجمع بين الحبوب البلدية باش توفّر تنوع فالمائدة. كل خليط مكوناته مكتوبة بوضوح، وبدون أي نسب غير معتمدة.",
      fr: "Les mélanges de céréales réunissent les céréales beldi pour varier la table. Chaque mélange affiche clairement ses ingrédients, sans proportions non approuvées.",
      en: "Grain blends bring beldi cereals together for a varied table. Each blend lists its ingredients clearly, with no unapproved proportions.",
    },
  },
];

/* ------------------------------------------------------------------ */
/* Settings defaults                                                   */
/* ------------------------------------------------------------------ */

export const SETTINGS_SEED: Record<string, string> = {
  storeName: "Beldi Store",
  phone: "",
  whatsapp: "",
  instagram: "",
  facebook: "",
  email: "",
  address: "",
  introEnabled: "true",
  freeDeliveryNote: "Livraison gratuite partout au Maroc",
  currency: "DH",
};
