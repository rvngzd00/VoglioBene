import { food } from "./food.js";
import { drinks } from "./drinks.js";
import wines from "./wines.json" with { type: "json" };
import { copy } from "./content.js";

const wineTypes = {
  sparkling: ["Dzirkstošie vīni", "Sparkling wines", "Игристые вина"],
  white: ["Baltvīni", "White wines", "Белые вина"],
  rose: ["Rozā vīni", "Rosé wines", "Розовые вина"],
  amber: ["Dzintara vīni", "Amber wines", "Оранжевые вина"],
  red: ["Sarkanvīni", "Red wines", "Красные вина"],
  dessert: ["Deserta vīni", "Dessert wines", "Десертные вина"],
  zero: ["Bezalkoholiskie vīni", "Alcohol-free wines", "Безалкогольные вина"],
};
const countries = {
  Italy: ["Itālija", "Italy", "Италия"],
  France: ["Francija", "France", "Франция"],
  Georgia: ["Gruzija", "Georgia", "Грузия"],
  Moldova: ["Moldova", "Moldova", "Молдова"],
};

export const featured = [
  ["vitello", "carpaccio", "tuna", "peppers"],
  ["margherita", "diavola", "quattro", "parma"],
  ["carbonara", "milanese", "pappardelle", "risoni"],
  ["tiramisu", "cannoli", "limone", "gelato"],
  ["negroni", "redwine", "lemonade", "cappuccino"],
];

export function catalogue(lang) {
  const l = ["lv", "en", "ru"].indexOf(lang);
  const t = copy[lang];
  const number = new Intl.NumberFormat(lang, { maximumFractionDigits: 2 });
  function format(price) {
    return (
      []
        .concat(price)
        .map((n) => number.format(n))
        .join(" / ") + " €"
    );
  }
  const groups = [food, drinks].flatMap((categories, index) =>
    categories.map(([titles, rows], group) => ({
      id: index + "-" + group,
      type: index + 1,
      title: titles[l],
      items: rows.map(([name, price, lv, en, ru, image], i) => ({
        id: i,
        name: Array.isArray(name) ? name[l] : name,
        price: format(price),
        description: [lv, en, ru][l] || "",
        image,
      })),
    })),
  );
  for (const [id, rows] of Object.entries(wines)) {
    const [serve, type] = id.split("-");
    const title = wineTypes[type][l] + " · " + t[serve];
    const items = rows.map(([name, year, grapes, region, price, size], i) => {
      const place = region.replace(
        /Italy|France|Georgia|Moldova/g,
        (country) => countries[country][l],
      );
      const variety = grapes.replace(
        /(\d+) red grapes and (\d+) white grapes/,
        [
          "$1 sarkano un $2 balto vīnogu šķirnes",
          "$1 red and $2 white grape varieties",
          "$1 красных и $2 белых сорта винограда",
        ][l],
      );
      const volume = size ? size + (lang === "ru" ? " мл" : " ml") : "";
      return {
        id: i,
        name,
        price: format(price),
        description: [year, variety, place, volume].filter(Boolean).join(" · "),
        image:
          id === "glass-red" && name === "De Stefani Naturalmente Rosso"
            ? "redwine"
            : null,
      };
    });
    groups.push({ id, title, type: 3, items });
  }
  return groups;
}
