// ---------------------------------------------------------------------------
// All of the site's copy, figures and contact details live in this one file.
// Lines marked TODO are placeholders: replace them before the site goes live.
// ---------------------------------------------------------------------------
import {
  Cable,
  Droplets,
  Flame,
  Gauge,
  Handshake,
  Layers,
  PackageCheck,
  Recycle,
  RefreshCw,
  Scissors,
  ShieldCheck,
  Truck,
} from "lucide-react";

export const company = {
  name: "DIK",
  tagline: "Where Waste Finds Purpose",
  descriptor: "Pyrolysis oil manufacturer",
  email: "dikgreenenergy@gmail.com",
  phone: "+91 99339 98898",
  whatsapp: "", // optional: digits only with country code, e.g. "919933998898", adds a WhatsApp button
  address: ["Survey No. 735, Plot No. 2, At Ghutu", "Morbi – 363642"],
};

export const nav = [
  { label: "About", href: "#about" },
  { label: "Process", href: "#process" },
  { label: "Products", href: "#products" },
  { label: "Why DIK", href: "#why" },
  { label: "Industries", href: "#industries" },
];

export const hero = {
  eyebrow: company.descriptor,
  lede: "DIK turns end-of-life tyres and plastic scrap into pyrolysis oil, recovered carbon black and steel. Fuel and raw material that industry can put straight back to work.",
  facts: [
    { label: "Feedstock", value: "Tyres & plastics" },
    { label: "Process", value: "Oxygen-free pyrolysis" },
    { label: "Output", value: "Oil · Carbon · Steel · Gas" },
  ],
  chips: [
    { value: "≈ 450 °C", label: "Reactor temperature" },
    { value: "4 outputs", label: "From one waste stream" },
  ],
};

export const marquee = [
  "Pyrolysis oil",
  "Recovered carbon black",
  "Steel wire",
  "Pyrolysis gas",
  "Circular energy",
  "Zero open burning",
];

export const about = {
  // `accent: true` renders that phrase in the italic serif.
  statement: [
    { text: "We take what the world throws away," },
    { text: "worn-out tyres and plastic scrap,", accent: true },
    { text: "and break it down with heat, not fire. What comes out is" },
    { text: "fuel and raw material", accent: true },
    { text: "that factories, kilns and furnaces can use again." },
  ],
  pillars: [
    {
      icon: Recycle,
      title: "Recover",
      text: "We take in end-of-life tyres and plastic scrap that would otherwise be dumped, stockpiled or burned in the open.",
    },
    {
      icon: Flame,
      title: "Convert",
      text: "Sealed reactors heat the material without oxygen, turning solid waste into oil, gas, carbon and steel.",
    },
    {
      icon: RefreshCw,
      title: "Return",
      text: "Every output goes back into industry as fuel or raw material. The loop closes and the waste is gone.",
    },
  ],
};

export const process = {
  lede: "Pyrolysis is thermal decomposition without oxygen. Nothing is burned. Long hydrocarbon chains are simply cracked into shorter, useful ones.",
  steps: [
    {
      icon: Truck,
      title: "Collect & sort",
      text: "End-of-life tyres and plastic scrap arrive from collectors, fleets and recyclers. Every load is inspected and sorted so only suitable feedstock moves forward.",
      meta: "Feedstock in",
    },
    {
      icon: Scissors,
      title: "Size & prepare",
      text: "Material is cut down and prepared so it heats evenly and feeds safely into the reactor.",
      meta: "Sized & fed",
    },
    {
      icon: Flame,
      title: "Pyrolysis",
      text: "Inside a sealed, oxygen-free reactor, heat breaks the material down into hydrocarbon vapour. No flame touches the feedstock; it is controlled decomposition, not incineration.",
      meta: "≈ 450 °C · no oxygen",
    },
    {
      icon: Droplets,
      title: "Condense",
      text: "Hot vapour passes through condensers and cools into pyrolysis oil. The gas that will not condense is routed back to heat the reactor.",
      meta: "Vapour → oil",
    },
    {
      icon: PackageCheck,
      title: "Recover & dispatch",
      text: "Oil is filtered and stored for tanker dispatch. Carbon black and steel wire are recovered, packed and sent back into industry.",
      meta: "Nothing wasted",
    },
  ],
};

// `share` is the typical share of output by weight for tyre feedstock and drives
// the yield bar. These are indicative industry figures.
// TODO: replace with your own plant's numbers.
// The four `color` values were checked together for colour-blind separation and
// contrast in this exact order, so change them as a set, not one at a time.
export const products = {
  lede: "A tyre is oil, carbon and steel bound together. Pyrolysis takes it apart again, and every part has a buyer.",
  yieldTitle: "Typical output from one tonne of waste tyres, by weight",
  yieldNote: "Indicative figures. Actual yield varies with feedstock and operating conditions.",
  items: [
    {
      key: "oil",
      icon: Droplets,
      name: "Pyrolysis oil",
      aka: "TPO",
      text: "A dense, high-energy liquid fuel used as a furnace-oil alternative across heavy industry. Supplied in bulk tanker loads.",
      uses: ["Industrial boilers", "Furnaces & kilns", "Hot-mix plants", "Heavy-duty burners"],
      share: 45,
      color: "#14702f",
    },
    {
      key: "carbon",
      icon: Layers,
      name: "Recovered carbon black",
      aka: "Char · rCB",
      text: "The fine carbon left behind after pyrolysis. Reused as a filler, a pigment or a solid fuel.",
      uses: ["Rubber goods", "Pigments & inks", "Fuel briquettes"],
      share: 30,
      color: "#c08500",
    },
    {
      key: "steel",
      icon: Cable,
      name: "Steel wire",
      aka: "Bead wire",
      text: "High-tensile wire recovered from the tyre casing and sold as clean scrap for remelting.",
      uses: ["Re-rolling mills", "Foundries"],
      share: 15,
      color: "#2f6fd0",
    },
    {
      key: "gas",
      icon: Flame,
      name: "Pyrolysis gas",
      aka: "Pyro-gas",
      text: "Captured and burned to heat our own reactors, which cuts the outside fuel the process needs.",
      uses: ["Reactor heating", "Process energy"],
      share: 10,
      color: "#cf5527",
    },
  ],
};

export const why = {
  lede: "Scrap tyres do not rot. Left alone they pile up, hold water and catch fire. Processed properly, they replace fuel that would otherwise be drilled and shipped.",
  stats: [
    { to: 100, suffix: "%", label: "Of each tyre recovered as oil, carbon, steel or gas" },
    { to: 4, label: "Useful outputs from a single waste stream" },
    { from: 9, to: 0, label: "Open burning. Reactors are sealed and oxygen-free" },
    { to: 450, prefix: "≈", suffix: "°C", label: "Typical reactor temperature during pyrolysis" },
  ],
  // TODO: these are starter claims; keep only the ones that are true for your plant.
  reasons: [
    {
      icon: Gauge,
      title: "Consistent quality",
      text: "Each batch is checked before dispatch, so your burners see the same fuel every time.",
    },
    {
      icon: Truck,
      title: "Dependable supply",
      text: "Bulk tanker loads planned around your consumption, not ours.",
    },
    {
      icon: ShieldCheck,
      title: "Responsible by design",
      text: "Sealed reactors, gas recovery and emission control at every stage of the process.",
    },
    {
      icon: Handshake,
      title: "Fair to suppliers",
      text: "Clear weighment and prompt payment for scrap tyre and plastic suppliers.",
    },
  ],
};

export const industries = {
  lede: "Wherever heat is the main cost, pyrolysis oil earns its place. The solid outputs go back into manufacturing.",
  items: [
    { name: "Cement & lime kilns", use: "Pyrolysis oil as kiln fuel" },
    { name: "Steel plants & foundries", use: "Furnace fuel · steel wire scrap" },
    { name: "Boilers & thermal units", use: "Industrial heating fuel" },
    { name: "Brick, ceramic & glass", use: "High-heat burner fuel" },
    { name: "Hot-mix & asphalt plants", use: "Burner fuel for aggregate drying" },
    { name: "Rubber & plastics", use: "Recovered carbon black as filler" },
  ],
};

export const contact = {
  // The enquiry form has no backend. It posts straight from the browser to
  // Web3Forms (https://web3forms.com), which emails each enquiry to the address
  // the access key was created for. To switch it on:
  //   1. On web3forms.com, create an access key for dikgreenenergy@gmail.com.
  //   2. Copy the key from the email they send and paste it between the quotes
  //      below (or set VITE_WEB3FORMS_KEY in the Vercel project settings).
  // The key is meant to live in public frontend code; all it can do is deliver
  // messages to that inbox. While it is empty, the form falls back to opening
  // the visitor's own email app with the enquiry filled in.
  web3formsKey: import.meta.env.VITE_WEB3FORMS_KEY || "",
  lede: "Tell us what you need, or what you have to supply. We will come back with availability and pricing.",
  interests: [
    "Buy pyrolysis oil",
    "Buy carbon black",
    "Buy steel scrap",
    "Supply scrap tyres / plastic",
    "Something else",
  ],
};
