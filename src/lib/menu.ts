import menuJson from "@data/menu.json";
import imagesJson from "@data/images.json";

export type Diet = "veg" | "nonveg";
export type PortionKey = "qtr" | "half" | "full" | "single" | "5pc" | "8pc";

export type Portion = { key: PortionKey; label: string; base: number | null };

export type BuilderGroup = "starters" | "mains" | "breads" | "rice" | "desserts" | "extras";
export type DishGroup = BuilderGroup | "presets" | "boxes";

export type Dish = {
  id: string;
  name: string;
  displayName: string;
  categoryId: string;
  categoryName: string;
  group: DishGroup;
  diet: Diet;
  bestseller: boolean;
  isNew: boolean;
  portions: Portion[];
  image: string | null;
  contents?: string[];
};

const PORTION_LABEL: Record<PortionKey, string> = {
  qtr: "Qtr",
  half: "Half",
  full: "Full",
  single: "Plate",
  "5pc": "5 pc",
  "8pc": "8 pc",
};
const PORTION_ORDER: PortionKey[] = ["qtr", "half", "full", "5pc", "8pc", "single"];

// menu.json category id -> builder group (BLUEPRINT §0.6b). Unknown ids fall back to "extras".
const GROUP_BY_CATEGORY: Record<string, DishGroup> = {
  "tandoori-delight": "starters",
  platters: "starters",
  "rumali-rolls": "starters",
  "veg-nazrana": "mains",
  "indian-curries": "mains",
  "chefs-special": "mains",
  "tawa-mania": "mains",
  breads: "breads",
  stuffed: "breads",
  "special-biryani": "rice",
  desserts: "desserts",
  "extra-curry": "extras",
  soup: "extras",
  "special-thali": "presets",
  "meal-boxes": "boxes",
};

export const GROUP_META: Record<BuilderGroup, { label: string; hint: string }> = {
  starters: { label: "Starters", hint: "From the tandoor" },
  mains: { label: "Mains", hint: "Curries, tawa and more" },
  breads: { label: "Breads", hint: "Rotis, naans, paranthas" },
  rice: { label: "Rice & Biryani", hint: "" },
  desserts: { label: "Desserts", hint: "" },
  extras: { label: "Extras", hint: "Soups and extra gravy" },
};
export const GROUP_ORDER: BuilderGroup[] = ["starters", "mains", "breads", "rice", "desserts", "extras"];

const slug = (s: string) =>
  s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

type RawItem = {
  name: string;
  prices: Record<string, number | null>;
  bestseller?: boolean;
  display_name?: string;
  contents?: string[];
};
type RawCategory = { id: string; name: string; groups: { diet: Diet; items: RawItem[] }[] };

const images = imagesJson as Record<string, string>;

function build(): Dish[] {
  const out: Dish[] = [];
  for (const cat of (menuJson as { categories: RawCategory[] }).categories) {
    const group = GROUP_BY_CATEGORY[cat.id] ?? "extras";
    for (const g of cat.groups) {
      for (const it of g.items) {
        const id = `${cat.id}--${slug(it.name)}`;
        const portions = PORTION_ORDER.filter((k) => k in it.prices).map((k) => ({
          key: k,
          label: PORTION_LABEL[k],
          base: it.prices[k] ?? null,
        }));
        out.push({
          id,
          name: it.name,
          displayName: it.display_name ?? it.name,
          categoryId: cat.id,
          categoryName: cat.name,
          group,
          diet: g.diet,
          bestseller: !!it.bestseller,
          isNew: /\(new\)/i.test(cat.name),
          portions,
          image: images[id] ?? images[slug(it.name)] ?? null,
          contents: it.contents,
        });
      }
    }
  }
  return out;
}

export const DISHES: Dish[] = build();
export const DISH_BY_ID: Record<string, Dish> = Object.fromEntries(DISHES.map((d) => [d.id, d]));

export const CATEGORIES = (menuJson as { categories: RawCategory[] }).categories.map((c) => ({
  id: c.id,
  name: c.name.replace(/\s*\(new\)/i, ""),
  isNew: /\(new\)/i.test(c.name),
  dishes: DISHES.filter((d) => d.categoryId === c.id),
}));

export const PRESETS = DISHES.filter((d) => d.group === "presets");

export const dishesInGroup = (g: BuilderGroup) => DISHES.filter((d) => d.group === g);

export const portionOf = (d: Dish, key: PortionKey) => d.portions.find((p) => p.key === key) ?? d.portions[0];

/** Find a dish by its menu name (first match), used for presets and calorie lookups. */
export const dishByName = (name: string) => DISHES.find((d) => d.name === name);
