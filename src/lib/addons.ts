import {
  Candy,
  Droplet,
  Cherry,
  Nut,
  Milk,
  Sparkles,
  IceCreamCone,
  Cookie,
  Apple,
  Banana,
  Grape,
} from "lucide-react";
import type { Addon, ProductAddonGroup } from "./types";

export const ADDON_FRUTAS: Addon[] = [
  {
    id: "frutos-rojos",
    name: "Frutos Rojos",
    description: "Fresas, arándanos y frambuesas frescas de temporada.",
    price: 2.0,
    icon: Cherry,
  },
  {
    id: "fruta-platano",
    name: "Plátano",
    description: "Plátano fresco en rodajas.",
    price: 1.25,
    icon: Banana,
  },
  {
    id: "fruta-manzana",
    name: "Manzana",
    description: "Manzana fresca troceada.",
    price: 1.25,
    icon: Apple,
  },
  {
    id: "fruta-uva",
    name: "Uvas",
    description: "Uvas frescas sin semilla.",
    price: 1.5,
    icon: Grape,
  },
];

export const ADDON_TOPPINGS: Addon[] = [
  {
    id: "topping-chocolate",
    name: "Topping de Chocolate",
    description: "Salsa de chocolate belga tibia para coronar tu postre.",
    price: 1.5,
    icon: Candy,
  },
  {
    id: "topping-caramelo",
    name: "Topping de Caramelo",
    description: "Caramelo artesanal con un toque de sal marina.",
    price: 1.25,
    icon: Droplet,
  },
  {
    id: "nueces-pecanas",
    name: "Nueces Pecanas",
    description: "Nueces pecanas caramelizadas y tostadas.",
    price: 1.75,
    icon: Nut,
  },
  {
    id: "crema-chantilly",
    name: "Crema Chantilly Extra",
    description: "Porción adicional de crema chantilly artesanal.",
    price: 1.0,
    icon: Milk,
  },
  {
    id: "virutas-chocolate",
    name: "Virutas de Chocolate",
    description: "Virutas de chocolate negro al 70% cacao.",
    price: 0.9,
    icon: Sparkles,
  },
  {
    id: "helado-vainilla",
    name: "Bola de Helado de Vainilla",
    description: "Helado artesanal de vainilla bourbon.",
    price: 2.5,
    icon: IceCreamCone,
  },
  {
    id: "galleta-crujiente",
    name: "Galleta Crujiente",
    description: "Crumbles de galleta de mantequilla dorada.",
    price: 1.1,
    icon: Cookie,
  },
];

export const ALL_ADDONS: Addon[] = [...ADDON_FRUTAS, ...ADDON_TOPPINGS];

export const PRODUCT_ADDON_GROUPS: Record<string, ProductAddonGroup[]> = {
  "desayuno-fit": [
    { label: "Frutas", addons: ADDON_FRUTAS },
    { label: "Sabor", addons: [{ id: "sabor-vainilla", name: "Sabor Vainilla", description: "Esencia de vainilla natural.", price: 0.5, icon: Milk }] },
  ],
  "chia-pudding": [
    { label: "Frutas", addons: ADDON_FRUTAS },
  ],
  "parfait": [
    { label: "Frutas", addons: ADDON_FRUTAS },
  ],
  "jugo-estacion": [
    { label: "Frutas", addons: ADDON_FRUTAS },
  ],
  "panqueques": [
    { label: "Sabor", addons: [
      { id: "sabor-vainilla", name: "Vainilla", description: "Sabor a vainilla natural.", price: 0.5, icon: Milk },
      { id: "sabor-chocolate", name: "Chocolate", description: "Sabor a chocolate oscuro.", price: 0.5, icon: Candy },
      { id: "sabor-canela", name: "Canela", description: "Sabor a canela dulce.", price: 0.5, icon: Sparkles },
    ]},
    { label: "Toppings", addons: ADDON_TOPPINGS },
  ],
  "wafles": [
    { label: "Sabor", addons: [
      { id: "sabor-vainilla", name: "Vainilla", description: "Sabor a vainilla natural.", price: 0.5, icon: Milk },
      { id: "sabor-chocolate", name: "Chocolate", description: "Sabor a chocolate oscuro.", price: 0.5, icon: Candy },
      { id: "sabor-canela", name: "Canela", description: "Sabor a canela dulce.", price: 0.5, icon: Sparkles },
    ]},
    { label: "Toppings", addons: ADDON_TOPPINGS },
  ],
};

export function getProductAddonGroups(slug: string): ProductAddonGroup[] {
  return PRODUCT_ADDON_GROUPS[slug] ?? [];
}

export function getAddonById(id: string): Addon | undefined {
  return ALL_ADDONS.find((a) => a.id === id);
}
