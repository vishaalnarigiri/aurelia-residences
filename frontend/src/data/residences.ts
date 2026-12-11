export type LightingMode = "day" | "sunset" | "night";
export type ViewStage = "hero" | "floor" | "plan" | "tour";
export type AvailabilityStatus = "Available" | "Reserved" | "Sold";
export type PlanVariant = "corner3" | "panorama2" | "terrace3" | "penthouse4";

export interface Apartment {
  id: string;
  unitNumber: string;
  floor: number;
  tower: "North Tower" | "South Tower";
  type: string;
  areaSqFt: number;
  areaSqM: number;
  terraceSqFt: number;
  bedrooms: number;
  bathrooms: number;
  balconies: number;
  ceilingHeight: string;
  exposure: string;
  price: string;
  status: AvailabilityStatus;
  planVariant: PlanVariant;
  description: string;
  plateRect: {
    x: number;
    y: number;
    w: number;
    h: number;
  };
}

export interface FloorData {
  level: number;
  label: string;
  tier: string;
  elevationFt: number;
  highlightNote: string;
  apartments: Apartment[];
}

export const PROJECT_INFO = {
  name: "Aurelia Residences",
  tagline: "Sculpted light above the skyline.",
  location: "480 Crescent Promenade, Waterfront District",
  completion: "Q4 2028",
  architects: "Atelier Varenne & Partners",
  totalFloors: 14,
  totalResidences: 40,
};

function buildStandardFloor(level: number): FloorData {
  const basePriceBoost = (level - 4) * 95_000;
  const formatPrice = (val: number) =>
    "$" + (val / 1_000_000).toFixed(2) + "M";

  const tier =
    level >= 11
      ? "Sky Collection"
      : level === 8
      ? "Sky Bridge Collection"
      : "Horizon Collection";

  const highlightNote =
    level === 8
      ? "Direct private access to the suspended botanical Sky Bridge & wellness lounge."
      : level >= 11
      ? "Unobstructed 270° panoramic skyline & harbor exposures with 11′ 6″ ceilings."
      : "Elevated canopy views over the sculpted travertine courtyard and reflecting pool.";

  const statusA: AvailabilityStatus =
    level === 5 || level === 9 ? "Reserved" : "Available";
  const statusB: AvailabilityStatus =
    level === 6 ? "Sold" : level === 11 ? "Reserved" : "Available";
  const statusC: AvailabilityStatus =
    level === 4 || level === 7 ? "Sold" : "Available";
  const statusD: AvailabilityStatus =
    level === 10 ? "Available" : level === 8 ? "Reserved" : "Available";

  return {
    level,
    label: `Level ${level}`,
    tier,
    elevationFt: 42 + (level - 1) * 13,
    highlightNote,
    apartments: [
      {
        id: `${level}A`,
        unitNumber: `Residence ${level}A`,
        floor: level,
        tower: "North Tower",
        type: "3 Bed Corner",
        areaSqFt: 2480,
        areaSqM: 230,
        terraceSqFt: 340,
        bedrooms: 3,
        bathrooms: 3.5,
        balconies: 2,
        ceilingHeight: level >= 11 ? "11′ 6″" : "10′ 8″",
        exposure: "South-West Skyline",
        price: formatPrice(3_450_000 + basePriceBoost),
        status: statusA,
        planVariant: "corner3",
        description:
          "Corner glass salon framed by floor-to-ceiling acoustic glazing, bespoke travertine kitchen island, and dual sunrise-to-sunset loggias.",
        plateRect: { x: 4, y: 6, w: 43, h: 42 },
      },
      {
        id: `${level}B`,
        unitNumber: `Residence ${level}B`,
        floor: level,
        tower: "North Tower",
        type: "2 Bed Panorama",
        areaSqFt: 1840,
        areaSqM: 171,
        terraceSqFt: 210,
        bedrooms: 2,
        bathrooms: 2.5,
        balconies: 1,
        ceilingHeight: level >= 11 ? "11′ 6″" : "10′ 8″",
        exposure: "North-West Harbor",
        price: formatPrice(2_480_000 + basePriceBoost),
        status: statusB,
        planVariant: "panorama2",
        description:
          "Expansive open-plan entertaining gallery with private elevator vestibule, library alcove, and deep cantilevered dining terrace.",
        plateRect: { x: 53, y: 6, w: 43, h: 42 },
      },
      {
        id: `${level}C`,
        unitNumber: `Residence ${level}C`,
        floor: level,
        tower: "South Tower",
        type: "3 Bed Sky Terrace",
        areaSqFt: 2620,
        areaSqM: 243,
        terraceSqFt: 410,
        bedrooms: 3,
        bathrooms: 3.5,
        balconies: 2,
        ceilingHeight: level >= 11 ? "11′ 6″" : "10′ 8″",
        exposure: "South-East Waterfront",
        price: formatPrice(3_720_000 + basePriceBoost),
        status: statusC,
        planVariant: "terrace3",
        description:
          "Double-aspect residence with wrap-around garden loggia, primary spa suite with freestanding limestone soaking tub, and wine gallery.",
        plateRect: { x: 4, y: 54, w: 43, h: 40 },
      },
      {
        id: `${level}D`,
        unitNumber: `Residence ${level}D`,
        floor: level,
        tower: "South Tower",
        type: "2 Bed Courtyard",
        areaSqFt: 1760,
        areaSqM: 164,
        terraceSqFt: 195,
        bedrooms: 2,
        bathrooms: 2,
        balconies: 1,
        ceilingHeight: level >= 11 ? "11′ 6″" : "10′ 8″",
        exposure: "East Botanical Park",
        price: formatPrice(2_290_000 + basePriceBoost),
        status: statusD,
        planVariant: "panorama2",
        description:
          "Serene eastern orientation overlooking the reflecting courtyard, featuring white-oak herringbone floors and sculpted bronze millwork.",
        plateRect: { x: 53, y: 54, w: 43, h: 40 },
      },
    ],
  };
}

function buildPenthouseFloor(level: number): FloorData {
  const isCrown = level === 14;
  return {
    level,
    label: `Level ${level}`,
    tier: isCrown ? "Crown Penthouse" : "Sky Penthouse",
    elevationFt: 42 + (level - 1) * 14,
    highlightNote: isCrown
      ? "Full-crown private elevator landings with 13′ ceilings, outdoor summer kitchens, and direct rooftop infinity pool access."
      : "Half-floor Sky Penthouses featuring wrap-around panoramic terraces and private climate-controlled wine rooms.",
    apartments: [
      {
        id: `PH-${level}W`,
        unitNumber: isCrown ? "Crown Penthouse West" : `Sky Penthouse ${level}W`,
        floor: level,
        tower: "North Tower",
        type: "4 Bed Crown Penthouse",
        areaSqFt: isCrown ? 4650 : 3980,
        areaSqM: isCrown ? 432 : 370,
        terraceSqFt: isCrown ? 1120 : 780,
        bedrooms: 4,
        bathrooms: 4.5,
        balconies: 3,
        ceilingHeight: isCrown ? "13′ 0″" : "12′ 4″",
        exposure: "360° Panoramic",
        price: isCrown ? "$8.95M" : "$6.85M",
        status: "Available",
        planVariant: "penthouse4",
        description:
          "Signature half-floor architectural residence with double-height living gallery, sculptural stone fireplace, private study, and panoramic sunset terrace.",
        plateRect: { x: 4, y: 10, w: 44, h: 80 },
      },
      {
        id: `PH-${level}E`,
        unitNumber: isCrown ? "Crown Penthouse East" : `Sky Penthouse ${level}E`,
        floor: level,
        tower: "North Tower",
        type: "4 Bed Sky Penthouse",
        areaSqFt: isCrown ? 4420 : 3820,
        areaSqM: isCrown ? 411 : 355,
        terraceSqFt: isCrown ? 980 : 720,
        bedrooms: 4,
        bathrooms: 4.5,
        balconies: 3,
        ceilingHeight: isCrown ? "13′ 0″" : "12′ 4″",
        exposure: "North-East & Waterfront",
        price: isCrown ? "$8.40M" : "$6.45M",
        status: isCrown ? "Available" : "Reserved",
        planVariant: "penthouse4",
        description:
          "Expansive eastern penthouse pairing sunrise waterfront vistas with a chef's catering pantry, private elevator foyer, and bespoke travertine spa suite.",
        plateRect: { x: 52, y: 10, w: 44, h: 80 },
      },
    ],
  };
}

export const FLOORS: FloorData[] = [
  buildStandardFloor(4),
  buildStandardFloor(5),
  buildStandardFloor(6),
  buildStandardFloor(7),
  buildStandardFloor(8),
  buildStandardFloor(9),
  buildStandardFloor(10),
  buildStandardFloor(11),
  buildStandardFloor(12),
  buildPenthouseFloor(13),
  buildPenthouseFloor(14),
];

export function getFloorByLevel(level: number): FloorData {
  return FLOORS.find((f) => f.level === level) || FLOORS[6];
}
