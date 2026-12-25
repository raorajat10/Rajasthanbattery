// Rajasthan Battery House: shop facts and product catalogue.
// Model names are real models sold in India by each brand. Specs are indicative:
// check the warranty card / brand sheet for the exact unit in stock before quoting.
// No prices on the site on purpose: prices change often, customers ask on call or WhatsApp.

export const SHOP = {
  name: "Rajasthan Battery House",
  since: 2003,
  city: "Jaipur, Rajasthan",
  phone: "+91 76270 50987",
  tel: "tel:+917627050987",
  wa: "https://wa.me/917627050987",
  leadEmail: "rajasthanbatteryjpr@gmail.com", // website pop-up enquiries are emailed here (via formsubmit.co)
  hours: "every day, 10 am to 8 pm", // from the Google Business Profile, 2026-12-25; keep seo.tsx in step
  address: "Main Tonk Road, India Gate, Sitapura, Sanganer, Jaipur, Rajasthan 302033", // same as the Google Business Profile
  street: "Main Tonk Road, India Gate, Sitapura, Sanganer",
  pin: "302033",
  maps: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Rajasthan Battery House, Tonk Road, Sitapura, Jaipur"),
  mapEmbed: "https://www.google.com/maps?q=" + encodeURIComponent("Rajasthan Battery House, Tonk Road, Sitapura, Jaipur, Rajasthan 302033") + "&output=embed",
  sister: { name: "Sarvatra Energy", url: "https://sarvatraenergy.com", text: "Rooftop solar in Jaipur, PM Surya Ghar registered vendor" },
};

export const waLink = (msg: string) => `${SHOP.wa}?text=${encodeURIComponent(msg)}`;

export type CategoryKey = "car" | "bike" | "inverter-battery" | "inverter" | "lithium" | "commercial";

export const categories: { key: CategoryKey; name: string; hindi: string; blurb: string }[] = [
  { key: "car", name: "Car & SUV", hindi: "कार बैटरी", blurb: "Maintenance-free starting batteries for hatchbacks, sedans, SUVs and diesels." },
  { key: "bike", name: "Two-wheeler", hindi: "बाइक बैटरी", blurb: "Scooter and motorcycle batteries that start first time, every morning." },
  { key: "inverter-battery", name: "Inverter batteries", hindi: "इन्वर्टर बैटरी", blurb: "Tall tubular batteries for long summer power cuts at home and shop." },
  { key: "inverter", name: "Inverters", hindi: "इन्वर्टर", blurb: "Pure sine wave home UPS that keep fans, lights, fridge and Wi-Fi running." },
  { key: "lithium", name: "Lithium", hindi: "लिथियम", blurb: "Zero-maintenance lithium inverter systems: faster charging, no water top-up." },
  { key: "commercial", name: "Truck & tractor", hindi: "ट्रक / ट्रैक्टर", blurb: "Heavy-duty batteries for trucks, buses, tractors and gensets." },
];

/** Category pages with their own URL, H1 and server-rendered products (Google Ads land here). */
export type Landing = { path: string; categories: CategoryKey[]; h1: string; title: string; description: string; text: string; msg: string };

export const landings: Record<"car" | "bike" | "inverter", Landing> = {
  car: {
    path: "/batteries/car/", categories: ["car"],
    h1: "Car Battery Shop Near You – Sitapura, Jaipur",
    title: "Car battery shop in Sitapura, Jaipur",
    description: "Car and SUV batteries from Amaron, Exide and Bosch on Tonk Road, Sitapura, Jaipur. Brand warranty, doorstep fitting and old battery exchange.",
    text: "Amaron, Exide and Bosch batteries for hatchbacks, sedans, SUVs and diesels. Doorstep fitting in Jaipur, and your old battery's value comes off the bill.",
    msg: "Namaste, I need a car battery. Please share today's price with exchange.",
  },
  bike: {
    path: "/batteries/two-wheeler/", categories: ["bike"],
    h1: "Bike & Scooty Battery Shop Near You – Sitapura, Jaipur",
    title: "Bike & scooty battery shop in Sitapura, Jaipur",
    description: "Bike and scooty batteries from Exide and Amaron on Tonk Road, Sitapura, Jaipur. Maintenance-free, with brand warranty and old battery exchange.",
    text: "Exide and Amaron batteries for Activa, Jupiter, Splendor, Pulsar, Royal Enfield and more. Maintenance-free, with the brand's warranty card.",
    msg: "Namaste, I need a bike/scooty battery. Please share today's price with exchange.",
  },
  inverter: {
    path: "/batteries/inverter/", categories: ["inverter-battery", "inverter", "lithium"],
    h1: "Inverter & Inverter Battery Shop Near You – Sitapura, Jaipur",
    title: "Inverter & inverter battery shop in Sitapura, Jaipur",
    description: "Home inverters and tall tubular inverter batteries from Luminous, Exide, Amaron and Microtek on Tonk Road, Sitapura, Jaipur, with doorstep fitting.",
    text: "Tall tubular batteries, home inverters and lithium systems from Luminous, Exide, Amaron and Microtek. Tell us what runs in a power cut and we size it for you.",
    msg: "Namaste, I need an inverter / inverter battery. Please share today's price with exchange.",
  },
};

/** Best page for a category: its own page if it has one, else the filtered catalogue. */
export const categoryHref = (k: CategoryKey) => Object.values(landings).find((l) => l.categories[0] === k || (k === "inverter" && l.categories.includes(k)))?.path ?? `/batteries/?cat=${k}`;

export type Brand = "Amaron" | "Exide" | "Bosch" | "Luminous" | "Microtek";

export const brands: { name: Brand; line: string; color: string }[] = [
  { name: "Amaron", line: "Car, bike and inverter batteries", color: "#0f7a3d" },
  { name: "Exide", line: "Car, bike, inverter and truck batteries", color: "#d71920" },
  { name: "Bosch", line: "Car batteries", color: "#1d3f8f" },
  { name: "Luminous", line: "Inverters, tubular and lithium", color: "#1d5fb8" },
  { name: "Microtek", line: "Inverters and inverter batteries", color: "#e2231a" },
];

export type Product = {
  slug: string;
  brand: Brand;
  model: string;
  series: string;
  category: CategoryKey;
  capacity: string;
  tech: string;
  warranty: string;
  fits: string;
  highlights: string[];
  specs: [string, string][];
  shape: "car" | "bike" | "tubular" | "inverter" | "lithium" | "truck";
  /** Official product packshot for this exact model, e.g. "/products/exide-invamaster-imtt1500.png". Falls back to a category photo. */
  image?: string;
  /** True when the packshot shows the brand's range / a sibling size, not this exact model. */
  imageIsRange?: boolean;
};

export const products: Product[] = [
  // ---- Car & SUV
  {
    slug: "amaron-pro-38b20l", brand: "Amaron", model: "Pro 38B20L", series: "Amaron Pro", category: "car",
    capacity: "35 Ah", tech: "Maintenance-free, calcium alloy", warranty: "Up to 66 months*", fits: "Alto, WagonR, Swift, i10, Kwid",
    highlights: ["Zero maintenance, no water top-up", "Silver-calcium grids resist heat", "Strong cranking for city traffic"],
    specs: [["Capacity", "35 Ah"], ["Voltage", "12 V"], ["Terminal layout", "Left positive (L)"], ["Type", "Sealed MF"]],
    shape: "car", image: "/products/amaron-pro-38b20l.webp", imageIsRange: true,
  },
  {
    slug: "amaron-pro-din65", brand: "Amaron", model: "Pro DIN65", series: "Amaron Pro", category: "car",
    capacity: "65 Ah", tech: "Maintenance-free, DIN size", warranty: "Up to 72 months*", fits: "Creta, Seltos, Polo, Vento, Rapid",
    highlights: ["European DIN footprint", "Higher cold cranking current", "Built for cars with more electronics"],
    specs: [["Capacity", "65 Ah"], ["Voltage", "12 V"], ["Size", "DIN 65"], ["Type", "Sealed MF"]],
    shape: "car", image: "/products/amaron-pro-din65.webp", imageIsRange: true,
  },
  {
    slug: "exide-mileage-ml38b20l", brand: "Exide", model: "Mileage ML38B20L", series: "Exide Mileage", category: "car",
    capacity: "35 Ah", tech: "Maintenance-free", warranty: "Up to 55 months*", fits: "Alto, Celerio, Santro, i10, Kwid",
    highlights: ["Value pick for small cars", "Low self-discharge if the car stands", "Ready to fit, factory charged"],
    specs: [["Capacity", "35 Ah"], ["Voltage", "12 V"], ["Terminal layout", "Left positive (L)"], ["Type", "Sealed MF"]],
    shape: "car", image: "/products/exide-mileage-ml38b20l.webp",
  },
  {
    slug: "exide-matrix-mt40b20l", brand: "Exide", model: "Matrix MT40B20L", series: "Exide Matrix", category: "car",
    capacity: "35 Ah", tech: "Maintenance-free, high cranking", warranty: "Up to 72 months*", fits: "Swift, Baleno, Dzire, i20, Amaze",
    highlights: ["Premium Exide car range", "Long warranty for daily drivers", "Handles heavy AC and music loads"],
    specs: [["Capacity", "35 Ah"], ["Voltage", "12 V"], ["Terminal layout", "Left positive (L)"], ["Type", "Sealed MF"]],
    shape: "car", image: "/products/exide-matrix-mt40b20l.webp",
  },
  {
    slug: "bosch-s5-din74", brand: "Bosch", model: "S5 DIN74", series: "Bosch S5", category: "car",
    capacity: "74 Ah", tech: "Maintenance-free, premium", warranty: "Up to 72 months*", fits: "XUV700, Hector, Innova Crysta, Fortuner (per spec)",
    highlights: ["German engineering, high cold cranking", "Suited to SUVs and diesels", "Spill-proof labyrinth lid"],
    specs: [["Capacity", "74 Ah"], ["Voltage", "12 V"], ["Size", "DIN 74"], ["Type", "Sealed MF"]],
    shape: "car", image: "/products/bosch-s5-din74.webp", imageIsRange: true,
  },
  // ---- Two-wheeler
  {
    slug: "exide-xplore-xltz5", brand: "Exide", model: "Xplore XLTZ5", series: "Exide Xplore", category: "bike",
    capacity: "5 Ah", tech: "VRLA, maintenance-free", warranty: "Up to 48 months*", fits: "Splendor, Activa, Jupiter, Pulsar 150",
    highlights: ["Factory charged, fit and go", "No acid top-up ever", "Compact for scooters"],
    specs: [["Capacity", "5 Ah"], ["Voltage", "12 V"], ["Type", "VRLA MF"]],
    shape: "bike", image: "/products/exide-xplore-xltz5.webp", imageIsRange: true,
  },
  {
    slug: "amaron-pro-bike-rider-etz5l", brand: "Amaron", model: "Pro Bike Rider ETZ5L", series: "Amaron Pro Bike Rider", category: "bike",
    capacity: "5 Ah", tech: "VRLA, maintenance-free", warranty: "Up to 48 months*", fits: "Most 100–150 cc bikes and scooters",
    highlights: ["Strong self-start on cold mornings", "Vibration resistant", "Zero maintenance"],
    specs: [["Capacity", "5 Ah"], ["Voltage", "12 V"], ["Type", "VRLA MF"]],
    shape: "bike", image: "/products/amaron-pro-bike-rider-etz5l.webp", imageIsRange: true,
  },
  {
    slug: "exide-xplore-xltz9", brand: "Exide", model: "Xplore XLTZ9", series: "Exide Xplore", category: "bike",
    capacity: "9 Ah", tech: "VRLA, maintenance-free", warranty: "Up to 48 months*", fits: "Royal Enfield, KTM, Dominar",
    highlights: ["For big bikes with more electronics", "High cranking current", "Sealed and spill-proof"],
    specs: [["Capacity", "9 Ah"], ["Voltage", "12 V"], ["Type", "VRLA MF"]],
    shape: "bike", image: "/products/exide-xplore-xltz9.webp",
  },
  // ---- Inverter batteries
  {
    slug: "exide-invamaster-imtt1500", brand: "Exide", model: "InvaMaster IMTT1500", series: "Exide InvaMaster", category: "inverter-battery",
    capacity: "150 Ah", tech: "Tall tubular", warranty: "Up to 60 months*", fits: "850 to 1450 VA home inverters",
    highlights: ["Tall tubular plates for deep, long backup", "Low water loss, long top-up interval", "Best seller for 2–3 BHK homes"],
    specs: [["Capacity", "150 Ah"], ["Voltage", "12 V"], ["Plate", "Tall tubular"], ["Electrolyte", "~18 L"]],
    shape: "tubular", image: "/products/exide-invamaster-imtt1500.webp", imageIsRange: true,
  },
  {
    slug: "luminous-red-charge-rc18000", brand: "Luminous", model: "Red Charge RC 18000", series: "Luminous Red Charge", category: "inverter-battery",
    capacity: "150 Ah", tech: "Tall tubular", warranty: "Up to 60 months*", fits: "900 to 1500 VA home inverters",
    highlights: ["Thick tubular plates for frequent cuts", "Fast recharge between outages", "Water level indicator"],
    specs: [["Capacity", "150 Ah"], ["Voltage", "12 V"], ["Plate", "Tall tubular"]],
    shape: "tubular", image: "/products/luminous-red-charge-rc18000.webp",
  },
  {
    slug: "luminous-red-charge-rc25000", brand: "Luminous", model: "Red Charge RC 25000", series: "Luminous Red Charge", category: "inverter-battery",
    capacity: "200 Ah", tech: "Tall tubular", warranty: "Up to 60 months*", fits: "1100 to 2000 VA inverters, bigger homes and shops",
    highlights: ["Extra backup for coolers and fridge", "Pairs well for 24 V systems", "Robust in Rajasthan heat"],
    specs: [["Capacity", "200 Ah"], ["Voltage", "12 V"], ["Plate", "Tall tubular"]],
    shape: "tubular", image: "/products/luminous-red-charge-rc25000.webp",
  },
  {
    slug: "amaron-current-tall-tubular-150", brand: "Amaron", model: "Current Tall Tubular 150", series: "Amaron Current", category: "inverter-battery",
    capacity: "150 Ah", tech: "Tall tubular", warranty: "Up to 60 months*", fits: "850 to 1450 VA home inverters",
    highlights: ["Low maintenance tubular design", "Consistent backup over the years", "Amaron service-backed warranty"],
    specs: [["Capacity", "150 Ah"], ["Voltage", "12 V"], ["Plate", "Tall tubular"]],
    shape: "tubular", image: "/products/amaron-current-tall-tubular-150.webp", imageIsRange: true,
  },
  // ---- Inverters
  {
    slug: "luminous-zelio-plus-1100", brand: "Luminous", model: "Zelio+ 1100", series: "Luminous Zelio+", category: "inverter",
    capacity: "900 VA · 12 V", tech: "Pure sine wave home UPS", warranty: "24 months*", fits: "1 battery, 2–3 BHK essentials",
    highlights: ["Pure sine wave: quiet fans, safe for electronics", "Display shows backup time and charge", "Works with tubular and flat plate"],
    specs: [["Rating", "900 VA"], ["System", "12 V, single battery"], ["Waveform", "Pure sine wave"]],
    shape: "inverter", image: "/products/luminous-zelio-plus-1100.webp",
  },
  {
    slug: "luminous-zelio-plus-1700", brand: "Luminous", model: "Zelio+ 1700", series: "Luminous Zelio+", category: "inverter",
    capacity: "1500 VA · 24 V", tech: "Pure sine wave home UPS", warranty: "24 months*", fits: "2 batteries, larger homes, fridge + cooler",
    highlights: ["Runs heavier loads on 24 V", "Smart charging for longer battery life", "Low noise operation"],
    specs: [["Rating", "1500 VA"], ["System", "24 V, two batteries"], ["Waveform", "Pure sine wave"]],
    shape: "inverter", image: "/products/luminous-zelio-plus-1700.webp",
  },
  {
    slug: "microtek-sebz-1100", brand: "Microtek", model: "UPS SEBz 1100", series: "Microtek SEBz", category: "inverter",
    capacity: "900 VA · 12 V", tech: "Sine wave home UPS", warranty: "24 months*", fits: "1 battery, fans, lights, TV, router",
    highlights: ["Digital display and overload protection", "Wide input voltage for rural supply", "Budget-friendly sine wave"],
    specs: [["Rating", "900 VA"], ["System", "12 V, single battery"], ["Waveform", "Sine wave"]],
    shape: "inverter",
  },
  // ---- Lithium
  {
    slug: "luminous-li-on-1250", brand: "Luminous", model: "Li-ON 1250", series: "Luminous Li-ON", category: "lithium",
    capacity: "1100 VA · built-in lithium", tech: "Lithium-ion, all-in-one", warranty: "Up to 60 months*", fits: "Apartments, offices, no space for a tall battery",
    highlights: ["Inverter and battery in one slim unit", "Charges much faster than lead-acid", "No water, no fumes, wall-friendly"],
    specs: [["Rating", "1100 VA"], ["Chemistry", "Lithium-ion"], ["Maintenance", "Zero"]],
    shape: "lithium", image: "/products/luminous-li-on-1250.webp",
  },
  // ---- Commercial
  {
    slug: "exide-xpress-heavy-duty-xp1500", brand: "Exide", model: "Xpress Heavy Duty XP1500", series: "Exide Xpress", category: "commercial",
    capacity: "150 Ah", tech: "Heavy-duty flat plate", warranty: "Up to 24 months*", fits: "Trucks, buses, gensets",
    highlights: ["Built for long-haul vibration", "High reserve capacity", "Low water loss"],
    specs: [["Capacity", "150 Ah"], ["Voltage", "12 V"], ["Use", "Commercial vehicle"]],
    shape: "truck", image: "/products/exide-xpress-heavy-duty-xp1500.webp",
  },
  {
    slug: "amaron-hi-life-pro-tractor-88ah", brand: "Amaron", model: "Hi-Life Pro Tractor 88 Ah", series: "Amaron Hi-Life Pro", category: "commercial",
    capacity: "88 Ah", tech: "Low maintenance, heavy duty", warranty: "Up to 48 months*", fits: "Mahindra, Swaraj, Sonalika, John Deere tractors",
    highlights: ["Handles dust and field vibration", "Strong cranking for diesel engines", "Low maintenance"],
    specs: [["Capacity", "88 Ah"], ["Voltage", "12 V"], ["Use", "Tractor"]],
    shape: "truck",
  },
];

export const byCategory = (k: CategoryKey) => products.filter((p) => p.category === k);
export const featured = ["exide-invamaster-imtt1500", "amaron-pro-38b20l", "luminous-zelio-plus-1100", "bosch-s5-din74", "luminous-li-on-1250", "exide-xplore-xltz5"]
  .map((s) => products.find((p) => p.slug === s)!);

export const services = [
  { t: "Free battery check", d: "Bring your car, bike or inverter battery. We load-test it in a few minutes and tell you honestly if it still has life." },
  { t: "Fitting at your doorstep", d: "Across Jaipur we deliver and fit inverter and car batteries at home, office or the parking lot." },
  { t: "Old battery exchange", d: "Your old lead-acid battery has scrap value. We take it for safe recycling and take its value off the new bill." },
  { t: "Warranty claim help", d: "We are an authorised dealer, not a brand service centre: we take your claim to the brand and follow it up so you don't have to." },
  { t: "Backup sizing", d: "Tell us what runs during a power cut. We size the inverter and battery so you are not over-paying or under-powered." },
  { t: "Solar through Sarvatra", d: "Our sister company Sarvatra Energy designs rooftop solar in Jaipur, including PM Surya Ghar subsidy paperwork." },
];

export const faqs = [
  { q: "Where is Rajasthan Battery House in Jaipur?", a: "We are on Main Tonk Road, India Gate, Sitapura, Sanganer, Jaipur (Rajasthan 302033). Call or WhatsApp +91 76270 50987 for directions, or open the map on our Contact page." },
  { q: "Which battery brands do you sell in Jaipur?", a: "We are an authorised dealer for Amaron, Exide, Bosch, Luminous and Microtek: car, bike, inverter, lithium and truck batteries, plus home inverters." },
  { q: "Do you fit the battery at home?", a: "Yes. For inverter and car batteries in Jaipur we deliver and fit, usually the same day if the model is in stock." },
  { q: "What do I get for my old battery?", a: "Every old lead-acid battery has scrap value based on its size. We check it and take that amount off your new battery bill." },
  { q: "Are these genuine batteries with brand warranty?", a: "Yes. We sell only new, genuine Amaron, Exide, Bosch, Luminous and Microtek products with the brand's warranty card." },
  { q: "Which inverter battery is best for a home in Jaipur?", a: "For long summer power cuts a tall tubular inverter battery (150 to 220 Ah) from Exide, Amaron, Luminous or Microtek is the usual choice. Tell us what runs during a cut and we size the battery and inverter for you." },
  { q: "How long does a car battery last in Jaipur?", a: "Most car batteries last about 3 to 4 years, and Jaipur's summer heat can shorten that. Slow starts or a swollen case are signs it is time; bring the car in for a free battery check." },
  { q: "Why are prices not on the website?", a: "Battery prices change with lead rates and brand offers. Call or WhatsApp and we will send today's best price with exchange." },
];
