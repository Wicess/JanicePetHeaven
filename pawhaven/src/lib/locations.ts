import { KENNEL } from "@/lib/kennel";

/**
 * Every place we deliver a puppy, one entry per state (plus DC).
 *
 * These drive /puppies-for-sale/[state]. Each page is built from facts that
 * genuinely differ by state — distance from the kennel and therefore how the
 * puppy travels, the airport a flight nanny hands over at, the climate a
 * short-nosed or heavily-coated breed will live in, and the cities we
 * actually drive or fly to. That is deliberate: a set of pages that only swap
 * the state name is what Google's doorway and scaled-content policies demote,
 * and that demotion lands on the whole domain, not just those pages.
 *
 * Only list places we really ship to. If delivery to a state stops, delete it
 * here — the page, the sitemap entry and the internal links all go with it.
 */

export type Climate = "hot-humid" | "hot-dry" | "cold" | "temperate";

export interface Airport {
  code: string;
  name: string;
}

export interface DeliveryState {
  slug: string;
  name: string;
  abbr: string;
  /** Largest cities first. The first is where distance is measured to. */
  cities: string[];
  /** [lat, lng] of the first city. */
  coords: [number, number];
  /** Where a flight nanny hands over; the busiest in-state airport first. */
  airports: Airport[];
  climate: Climate;
  /** Anything a buyer here must know that is not true elsewhere. */
  note?: string;
}

export const DELIVERY_STATES: DeliveryState[] = [
  { slug: "alabama", name: "Alabama", abbr: "AL", cities: ["Birmingham", "Huntsville", "Montgomery", "Mobile"], coords: [33.52, -86.8], airports: [{ code: "BHM", name: "Birmingham-Shuttlesworth International" }, { code: "HSV", name: "Huntsville International" }], climate: "hot-humid" },
  { slug: "alaska", name: "Alaska", abbr: "AK", cities: ["Anchorage", "Fairbanks", "Juneau"], coords: [61.22, -149.9], airports: [{ code: "ANC", name: "Ted Stevens Anchorage International" }], climate: "cold" },
  { slug: "arizona", name: "Arizona", abbr: "AZ", cities: ["Phoenix", "Tucson", "Mesa", "Scottsdale"], coords: [33.45, -112.07], airports: [{ code: "PHX", name: "Phoenix Sky Harbor International" }, { code: "TUS", name: "Tucson International" }], climate: "hot-dry" },
  { slug: "arkansas", name: "Arkansas", abbr: "AR", cities: ["Little Rock", "Fayetteville", "Fort Smith", "Bentonville"], coords: [34.75, -92.29], airports: [{ code: "LIT", name: "Clinton National (Little Rock)" }, { code: "XNA", name: "Northwest Arkansas National" }], climate: "hot-humid" },
  { slug: "california", name: "California", abbr: "CA", cities: ["Los Angeles", "San Diego", "San Jose", "San Francisco", "Sacramento"], coords: [34.05, -118.24], airports: [{ code: "LAX", name: "Los Angeles International" }, { code: "SFO", name: "San Francisco International" }, { code: "SAN", name: "San Diego International" }], climate: "temperate" },
  { slug: "colorado", name: "Colorado", abbr: "CO", cities: ["Denver", "Colorado Springs", "Aurora", "Fort Collins"], coords: [39.74, -104.99], airports: [{ code: "DEN", name: "Denver International" }], climate: "cold" },
  { slug: "connecticut", name: "Connecticut", abbr: "CT", cities: ["Bridgeport", "Stamford", "New Haven", "Hartford"], coords: [41.18, -73.19], airports: [{ code: "BDL", name: "Bradley International (Hartford)" }], climate: "cold" },
  { slug: "delaware", name: "Delaware", abbr: "DE", cities: ["Wilmington", "Dover", "Newark"], coords: [39.74, -75.55], airports: [{ code: "PHL", name: "Philadelphia International (nearest major airport)" }], climate: "temperate" },
  { slug: "washington-dc", name: "Washington, DC", abbr: "DC", cities: ["Washington"], coords: [38.91, -77.04], airports: [{ code: "DCA", name: "Ronald Reagan Washington National" }, { code: "IAD", name: "Washington Dulles International" }], climate: "temperate" },
  { slug: "florida", name: "Florida", abbr: "FL", cities: ["Jacksonville", "Miami", "Tampa", "Orlando"], coords: [28.54, -81.38], airports: [{ code: "MCO", name: "Orlando International" }, { code: "MIA", name: "Miami International" }, { code: "TPA", name: "Tampa International" }], climate: "hot-humid" },
  { slug: "georgia", name: "Georgia", abbr: "GA", cities: ["Atlanta", "Augusta", "Columbus", "Savannah"], coords: [33.75, -84.39], airports: [{ code: "ATL", name: "Hartsfield-Jackson Atlanta International" }], climate: "hot-humid" },
  { slug: "hawaii", name: "Hawaii", abbr: "HI", cities: ["Honolulu", "Hilo", "Kailua"], coords: [21.31, -157.86], airports: [{ code: "HNL", name: "Daniel K. Inouye International (Honolulu)" }], climate: "hot-humid", note: "Hawaii is rabies-free, and every dog arriving must complete the Hawaii Department of Agriculture rabies programme — two rabies vaccinations, a blood test and a waiting period — to avoid quarantine. A young puppy cannot meet that, so a puppy for Hawaii stays with us until it qualifies; we plan the timing with you. Current rules are at hdoa.hawaii.gov." },
  { slug: "idaho", name: "Idaho", abbr: "ID", cities: ["Boise", "Meridian", "Nampa", "Idaho Falls"], coords: [43.62, -116.2], airports: [{ code: "BOI", name: "Boise Airport" }], climate: "cold" },
  { slug: "illinois", name: "Illinois", abbr: "IL", cities: ["Chicago", "Aurora", "Naperville", "Springfield"], coords: [41.88, -87.63], airports: [{ code: "ORD", name: "Chicago O'Hare International" }, { code: "MDW", name: "Chicago Midway International" }], climate: "cold" },
  { slug: "indiana", name: "Indiana", abbr: "IN", cities: ["Indianapolis", "Fort Wayne", "Evansville", "Carmel"], coords: [39.77, -86.16], airports: [{ code: "IND", name: "Indianapolis International" }], climate: "temperate" },
  { slug: "iowa", name: "Iowa", abbr: "IA", cities: ["Des Moines", "Cedar Rapids", "Davenport", "Iowa City"], coords: [41.59, -93.62], airports: [{ code: "DSM", name: "Des Moines International" }], climate: "cold" },
  { slug: "kansas", name: "Kansas", abbr: "KS", cities: ["Wichita", "Overland Park", "Kansas City", "Topeka"], coords: [37.69, -97.34], airports: [{ code: "ICT", name: "Wichita Dwight D. Eisenhower National" }, { code: "MCI", name: "Kansas City International (MO, serves the KC metro)" }], climate: "temperate" },
  { slug: "kentucky", name: "Kentucky", abbr: "KY", cities: ["Louisville", "Lexington", "Bowling Green"], coords: [38.25, -85.76], airports: [{ code: "SDF", name: "Louisville Muhammad Ali International" }, { code: "CVG", name: "Cincinnati/Northern Kentucky International" }], climate: "temperate" },
  { slug: "louisiana", name: "Louisiana", abbr: "LA", cities: ["New Orleans", "Baton Rouge", "Shreveport", "Lafayette"], coords: [29.95, -90.07], airports: [{ code: "MSY", name: "Louis Armstrong New Orleans International" }], climate: "hot-humid" },
  { slug: "maine", name: "Maine", abbr: "ME", cities: ["Portland", "Lewiston", "Bangor"], coords: [43.66, -70.26], airports: [{ code: "PWM", name: "Portland International Jetport" }], climate: "cold" },
  { slug: "maryland", name: "Maryland", abbr: "MD", cities: ["Baltimore", "Columbia", "Germantown", "Frederick"], coords: [39.29, -76.61], airports: [{ code: "BWI", name: "Baltimore/Washington International" }], climate: "temperate" },
  { slug: "massachusetts", name: "Massachusetts", abbr: "MA", cities: ["Boston", "Worcester", "Springfield", "Cambridge"], coords: [42.36, -71.06], airports: [{ code: "BOS", name: "Boston Logan International" }], climate: "cold" },
  { slug: "michigan", name: "Michigan", abbr: "MI", cities: ["Detroit", "Grand Rapids", "Ann Arbor", "Lansing"], coords: [42.33, -83.05], airports: [{ code: "DTW", name: "Detroit Metropolitan Wayne County" }, { code: "GRR", name: "Gerald R. Ford International (Grand Rapids)" }], climate: "cold" },
  { slug: "minnesota", name: "Minnesota", abbr: "MN", cities: ["Minneapolis", "Saint Paul", "Rochester", "Duluth"], coords: [44.98, -93.27], airports: [{ code: "MSP", name: "Minneapolis-Saint Paul International" }], climate: "cold" },
  { slug: "mississippi", name: "Mississippi", abbr: "MS", cities: ["Jackson", "Gulfport", "Southaven", "Hattiesburg"], coords: [32.3, -90.18], airports: [{ code: "JAN", name: "Jackson-Medgar Wiley Evers International" }], climate: "hot-humid" },
  { slug: "missouri", name: "Missouri", abbr: "MO", cities: ["Kansas City", "St. Louis", "Springfield", "Columbia"], coords: [38.63, -90.2], airports: [{ code: "STL", name: "St. Louis Lambert International" }, { code: "MCI", name: "Kansas City International" }], climate: "temperate" },
  { slug: "montana", name: "Montana", abbr: "MT", cities: ["Billings", "Missoula", "Bozeman", "Great Falls"], coords: [45.78, -108.5], airports: [{ code: "BZN", name: "Bozeman Yellowstone International" }, { code: "BIL", name: "Billings Logan International" }], climate: "cold" },
  { slug: "nebraska", name: "Nebraska", abbr: "NE", cities: ["Omaha", "Lincoln", "Bellevue"], coords: [41.26, -95.93], airports: [{ code: "OMA", name: "Eppley Airfield (Omaha)" }], climate: "cold" },
  { slug: "nevada", name: "Nevada", abbr: "NV", cities: ["Las Vegas", "Henderson", "Reno"], coords: [36.17, -115.14], airports: [{ code: "LAS", name: "Harry Reid International (Las Vegas)" }, { code: "RNO", name: "Reno-Tahoe International" }], climate: "hot-dry" },
  { slug: "new-hampshire", name: "New Hampshire", abbr: "NH", cities: ["Manchester", "Nashua", "Concord"], coords: [42.99, -71.46], airports: [{ code: "MHT", name: "Manchester-Boston Regional" }, { code: "BOS", name: "Boston Logan International" }], climate: "cold" },
  { slug: "new-jersey", name: "New Jersey", abbr: "NJ", cities: ["Newark", "Jersey City", "Paterson", "Edison"], coords: [40.74, -74.17], airports: [{ code: "EWR", name: "Newark Liberty International" }], climate: "temperate" },
  { slug: "new-mexico", name: "New Mexico", abbr: "NM", cities: ["Albuquerque", "Las Cruces", "Santa Fe"], coords: [35.08, -106.65], airports: [{ code: "ABQ", name: "Albuquerque International Sunport" }], climate: "hot-dry" },
  { slug: "new-york", name: "New York", abbr: "NY", cities: ["New York City", "Buffalo", "Rochester", "Albany"], coords: [40.71, -74.01], airports: [{ code: "JFK", name: "John F. Kennedy International" }, { code: "LGA", name: "LaGuardia" }, { code: "BUF", name: "Buffalo Niagara International" }], climate: "cold" },
  { slug: "north-carolina", name: "North Carolina", abbr: "NC", cities: ["Charlotte", "Raleigh", "Greensboro", "Durham"], coords: [35.23, -80.84], airports: [{ code: "CLT", name: "Charlotte Douglas International" }, { code: "RDU", name: "Raleigh-Durham International" }], climate: "temperate" },
  { slug: "north-dakota", name: "North Dakota", abbr: "ND", cities: ["Fargo", "Bismarck", "Grand Forks"], coords: [46.88, -96.79], airports: [{ code: "FAR", name: "Hector International (Fargo)" }], climate: "cold" },
  { slug: "ohio", name: "Ohio", abbr: "OH", cities: ["Columbus", "Cleveland", "Cincinnati", "Toledo"], coords: [39.96, -83.0], airports: [{ code: "CMH", name: "John Glenn Columbus International" }, { code: "CLE", name: "Cleveland Hopkins International" }], climate: "temperate" },
  { slug: "oklahoma", name: "Oklahoma", abbr: "OK", cities: ["Oklahoma City", "Tulsa", "Norman"], coords: [35.47, -97.52], airports: [{ code: "OKC", name: "Will Rogers World Airport (Oklahoma City)" }, { code: "TUL", name: "Tulsa International" }], climate: "hot-humid" },
  { slug: "oregon", name: "Oregon", abbr: "OR", cities: ["Portland", "Eugene", "Salem", "Bend"], coords: [45.52, -122.68], airports: [{ code: "PDX", name: "Portland International" }], climate: "temperate" },
  { slug: "pennsylvania", name: "Pennsylvania", abbr: "PA", cities: ["Philadelphia", "Pittsburgh", "Allentown", "Harrisburg"], coords: [39.95, -75.17], airports: [{ code: "PHL", name: "Philadelphia International" }, { code: "PIT", name: "Pittsburgh International" }], climate: "temperate" },
  { slug: "rhode-island", name: "Rhode Island", abbr: "RI", cities: ["Providence", "Warwick", "Cranston"], coords: [41.82, -71.41], airports: [{ code: "PVD", name: "Rhode Island T. F. Green International" }], climate: "cold" },
  { slug: "south-carolina", name: "South Carolina", abbr: "SC", cities: ["Charleston", "Columbia", "Greenville", "Myrtle Beach"], coords: [32.78, -79.93], airports: [{ code: "CHS", name: "Charleston International" }, { code: "GSP", name: "Greenville-Spartanburg International" }], climate: "hot-humid" },
  { slug: "south-dakota", name: "South Dakota", abbr: "SD", cities: ["Sioux Falls", "Rapid City", "Aberdeen"], coords: [43.54, -96.73], airports: [{ code: "FSD", name: "Sioux Falls Regional" }], climate: "cold" },
  { slug: "tennessee", name: "Tennessee", abbr: "TN", cities: ["Nashville", "Memphis", "Knoxville", "Chattanooga"], coords: [36.16, -86.78], airports: [{ code: "BNA", name: "Nashville International" }, { code: "MEM", name: "Memphis International" }], climate: "hot-humid" },
  { slug: "texas", name: "Texas", abbr: "TX", cities: ["Houston", "Dallas", "San Antonio", "Austin", "Fort Worth"], coords: [29.76, -95.37], airports: [{ code: "IAH", name: "George Bush Intercontinental (Houston)" }, { code: "DFW", name: "Dallas/Fort Worth International" }, { code: "AUS", name: "Austin-Bergstrom International" }], climate: "hot-humid" },
  { slug: "utah", name: "Utah", abbr: "UT", cities: ["Salt Lake City", "Provo", "St. George", "Ogden"], coords: [40.76, -111.89], airports: [{ code: "SLC", name: "Salt Lake City International" }], climate: "cold" },
  { slug: "vermont", name: "Vermont", abbr: "VT", cities: ["Burlington", "South Burlington", "Rutland"], coords: [44.48, -73.21], airports: [{ code: "BTV", name: "Burlington International" }], climate: "cold" },
  { slug: "virginia", name: "Virginia", abbr: "VA", cities: ["Virginia Beach", "Richmond", "Arlington", "Norfolk"], coords: [36.85, -75.98], airports: [{ code: "IAD", name: "Washington Dulles International" }, { code: "RIC", name: "Richmond International" }, { code: "ORF", name: "Norfolk International" }], climate: "temperate" },
  { slug: "washington", name: "Washington", abbr: "WA", cities: ["Seattle", "Spokane", "Tacoma", "Bellevue"], coords: [47.61, -122.33], airports: [{ code: "SEA", name: "Seattle-Tacoma International" }], climate: "temperate" },
  { slug: "west-virginia", name: "West Virginia", abbr: "WV", cities: ["Charleston", "Huntington", "Morgantown"], coords: [38.35, -81.63], airports: [{ code: "CRW", name: "West Virginia International Yeager (Charleston)" }], climate: "temperate" },
  { slug: "wisconsin", name: "Wisconsin", abbr: "WI", cities: ["Milwaukee", "Madison", "Green Bay"], coords: [43.04, -87.91], airports: [{ code: "MKE", name: "Milwaukee Mitchell International" }, { code: "MSN", name: "Dane County Regional (Madison)" }], climate: "cold" },
  { slug: "wyoming", name: "Wyoming", abbr: "WY", cities: ["Cheyenne", "Casper", "Laramie"], coords: [41.14, -104.82], airports: [{ code: "JAC", name: "Jackson Hole Airport" }, { code: "DEN", name: "Denver International (nearest hub to Cheyenne)" }], climate: "cold" },
];

export function stateBySlug(slug: string): DeliveryState | undefined {
  return DELIVERY_STATES.find((s) => s.slug === slug);
}

/** Great-circle miles. Labelled "straight-line" wherever it is shown. */
function haversineMiles([lat1, lng1]: [number, number], [lat2, lng2]: [number, number]) {
  const R = 3958.8;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

/**
 * Straight-line miles from the premises, or null while KENNEL.geo is unset —
 * a distance from an unknown point would be invented.
 */
export function milesFromKennel(state: DeliveryState): number | null {
  const g = KENNEL.geo;
  if (!g) return null;
  return Math.round(haversineMiles([g.latitude, g.longitude], state.coords) / 10) * 10;
}

/**
 * How a puppy reaches the state's largest city. Hawaii and Alaska always fly.
 * Null when the premises are not set: then the method is "whichever suits the
 * distance", quoted in the information pack.
 */
export function deliveryMethodFor(state: DeliveryState): "ground" | "flight" | null {
  if (state.abbr === "HI" || state.abbr === "AK") return "flight";
  const miles = milesFromKennel(state);
  if (miles === null) return null;
  return miles <= KENNEL.delivery.groundMaxMiles ? "ground" : "flight";
}

/** Nearest other delivery states, for "nearby" internal links. */
export function nearbyStates(state: DeliveryState, n = 4): DeliveryState[] {
  return DELIVERY_STATES.filter((s) => s.slug !== state.slug)
    .map((s) => ({ s, d: haversineMiles(state.coords, s.coords) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, n)
    .map(({ s }) => s);
}

/**
 * Care advice that changes with the climate a buyer lives in. General,
 * well-established guidance — not a claim about how we schedule delivery.
 */
export const CLIMATE_NOTES: Record<Climate, { label: string; byBreed: Record<string, string> }> = {
  "hot-humid": {
    label: "Hot, humid summers",
    byBreed: {
      "french-bulldog":
        "Heat and humidity are the real danger for a French Bulldog here. Walk before 9am or after sunset, keep the house air-conditioned, and never leave one in a parked car — Frenchies cannot pant off heat the way longer-nosed dogs can.",
      cavapoo:
        "Cavapoos cope with humid summers if the coat is kept in a short clip from May to September. Watch for ear infections — warm, damp weather and floppy ears are a known combination.",
      poodle:
        "Poodles handle heat better than most small breeds, but a dense coat still traps it. A shorter summer clip and midday rest in the shade are enough.",
      dachshund:
        "Dachshunds sit close to hot ground, so pavement heat reaches them first. Walk early and late, keep longhaired coats brushed out rather than shaved, and dry the ears after swims or rain to head off infections.",
    },
  },
  "hot-dry": {
    label: "Very hot, dry summers",
    byBreed: {
      "french-bulldog":
        "Desert heat is dangerous for a short-nosed breed. Pavement can pass 140°F in summer and burn paws within seconds — walk at dawn, test the ground with the back of your hand, and keep a Frenchie indoors in the afternoon.",
      cavapoo:
        "Keep walks to early morning and evening in summer and carry water. The coat protects against sun, so a moderate clip is better than a shave.",
      poodle:
        "Poodles tolerate dry heat reasonably well. Avoid hot pavement, and don't shave to the skin — the coat shields against sunburn.",
      dachshund:
        "Low to the ground, a Dachshund feels hot pavement and sand sooner than a taller dog. Walk at dawn or after sunset, carry water, and keep afternoons indoors in summer.",
    },
  },
  cold: {
    label: "Cold winters",
    byBreed: {
      "french-bulldog":
        "A Frenchie's single short coat gives little protection below freezing. A fitted coat for walks, short outings in snow, and paw balm against road salt.",
      cavapoo:
        "A Cavapoo in a full coat handles cold well; one clipped short for grooming needs a jacket in winter. Rinse road salt off the paws after walks.",
      poodle:
        "Poodles are fine in the cold in a full coat. If you keep a short clip, Toy Poodles especially will need a sweater below about 40°F.",
      dachshund:
        "Short legs mean a Dachshund's belly brushes the snow. Smooth and Miniature Dachshunds usually need a coat below freezing, and a shovelled patch helps a breed already slow to house-train. Rinse road salt off the paws.",
    },
  },
  temperate: {
    label: "Four seasons",
    byBreed: {
      "french-bulldog":
        "Summer heatwaves are the risk to plan for: on days over 80°F keep a Frenchie's walks short and early, with air-conditioning at home.",
      cavapoo:
        "An easy climate for a Cavapoo. Adjust the clip with the seasons — shorter in summer, fuller in winter.",
      poodle:
        "Poodles are comfortable year-round here; a sweater for a short-clipped Toy in mid-winter is the only adjustment most owners make.",
      dachshund:
        "An easy climate for a Dachshund. A coat for smooth-haired dogs on the coldest days, and shorter walks in summer heatwaves.",
    },
  },
};
