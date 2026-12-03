export type Side = "h" | "t";
/** -1 lowers the cost, 0 little effect, 1 raises it */
export type Effect = -1 | 0 | 1;

export interface Policy {
  id: string;
  name: string;
  note: string;
  /** WHY: 0 top-left, 1 top-right, 2 bottom-left, 3 bottom-right */
  quadrant: number | null;
  /** WHAT HAPPENS: which end of the scale it was placed on */
  side: Side | null;
  h: Effect;
  t: Effect;
}

export interface Board {
  title: string;
  axes: { xLow: string; xHigh: string; yLow: string; yHigh: string };
  /** order matches Policy.quadrant */
  quadrants: { title: string }[];
  scale: { h: string; t: string };
  policies: Policy[];
}

const policy = (name: string, note: string): Policy => ({
  id: crypto.randomUUID(),
  name,
  note,
  quadrant: null,
  side: null,
  h: 0,
  t: 0,
});

export function freshBoard(): Board {
  return {
    title: "Untitled",
    axes: { xLow: "Need X", xHigh: "Have X", yLow: "Need Y", yHigh: "Have Y" },
    quadrants: [
      { title: "Quadrant A" },
      { title: "Quadrant B" },
      { title: "Quadrant C" },
      { title: "Quadrant D" },
    ],
    scale: { h: "Housing cost", t: "Transportation cost" },
    policies: [],
  };
}

export function maHTBoard(): Board {
  return {
    title: "MA housing + transportation",
    axes: {
      xLow: "Need housing / jobs",
      xHigh: "Have housing / jobs",
      yLow: "Need transit",
      yHigh: "Have transit",
    },
    quadrants: [
      { title: "Build housing" },
      { title: "Protect Affordability" },
      { title: "Connect and Develop" },
      { title: "Add transit" },
    ],
    scale: { h: "Housing cost", t: "Transportation cost" },
    policies: [
      policy("MBTA Communities Act (§3A)", "multifamily zoning near transit"),
      policy("Parking-minimum reform", "Cambridge, Somerville, Boston"),
      policy("MBTA land for housing", "homes on station parking lots"),
      policy("Chapter 40R overlay", "smart-growth districts near transit"),
      policy("MBTA income-eligible fare", "~50% off for low-income riders"),
      policy("Fare-free bus routes", "Boston: routes 23, 28, 29"),
      policy("Green Line Extension", "Somerville / Medford stations"),
      policy("MBTA Bus Network Redesign", "more frequent core bus routes"),
    ],
  };
}
