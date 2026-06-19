import {
  Candy,
  Droplet,
  Cherry,
  Nut,
  Milk,
  Sparkles,
  IceCreamCone,
  Cookie,
} from "lucide-react";
import type { Addon } from "./types";

export const ADDONS: Addon[] = [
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
    id: "frutos-rojos",
    name: "Frutos Rojos",
    description: "Fresas, arándanos y frambuesas frescas de temporada.",
    price: 2.0,
    icon: Cherry,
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

export function getAddonById(id: string): Addon | undefined {
  return ADDONS.find((a) => a.id === id);
}
