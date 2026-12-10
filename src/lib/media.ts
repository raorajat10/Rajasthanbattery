// Site photography. Free-licence photos from Pexels (pexels.com/license), exported to public/img
// at 2200px (hero / full-bleed) and 960px (`-sm`, for cards). Pexels id noted for each source.
// Generic scenes only: no shop photos and no brand product shots. Swap in real shop photos when available.
import type { CategoryKey } from "./data";

export type Photo = { src: string; sm: string; alt: string; pos?: string };

const p = (name: string, alt: string, pos?: string): Photo => ({ src: `/img/${name}.jpg`, sm: `/img/${name}-sm.jpg`, alt, pos });

export const IMG = {
  carBattery: p("car-battery", "Car battery fitted in an engine bay", "50% 60%"), // 37177070
  batteryTop: p("battery-top", "Close-up of a lead-acid battery top and terminals", "50% 45%"), // 4374843
  bikeWorkshop: p("bike-workshop", "Mechanic working on a motorcycle", "60% 50%"), // 3822843
  streetScooters: p("street-scooters", "Scooters parked along a busy Indian street at golden hour"), // 40194127
  inverterBench: p("inverter-bench", "Technician testing power electronics on a workbench", "50% 40%"), // 41218232
  homeBattery: p("home-battery", "Wall-mounted home battery and inverter beside a house", "35% 50%"), // 41346495
  truckService: p("truck-service", "Mechanic servicing a truck engine", "60% 50%"), // 7541360
  truckNight: p("truck-night", "Mechanic checking a truck under a work light", "50% 35%"), // 7541346
  solarRoof: p("solar-roof", "Rooftop solar panels on a house under a blue sky", "60% 50%"), // 17762230
  solarPanels: p("solar-panels", "Close-up of rooftop solar panels in sunlight"), // 38171120
  solarAerial: p("solar-aerial", "Aerial view of a solar array on a rooftop"), // 35425754
  solarCommercial: p("solar-commercial", "Solar panels on a commercial rooftop seen from above"), // 9799994
  solarGlass: p("solar-glass", "Solar panel surface detail"), // 12606669
  jaipurNight: p("jaipur-night", "Jaipur city lights at night seen from Nahargarh Fort", "50% 30%"), // 12931237
  hawaMahal: p("hawa-mahal", "Hawa Mahal in Jaipur lit up at night", "50% 40%"), // 36659954
  jumpstart: p("jumpstart", "Car battery with jump leads attached"), // 6473244
  batteryCables: p("battery-cables", "Battery in an engine bay with charging cables"), // 32282233
} as const;

/** Photo for each catalogue category, used on product cards and detail pages. */
export const categoryPhoto: Record<CategoryKey, Photo> = {
  car: IMG.carBattery,
  bike: IMG.bikeWorkshop,
  "inverter-battery": IMG.batteryTop,
  inverter: IMG.inverterBench,
  lithium: IMG.homeBattery,
  commercial: IMG.truckService,
};
