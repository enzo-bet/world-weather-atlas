// Kinds of entries, how many of each are in the atlas, and the fields each can be grouped by
const EDU_TYPES = {
  cloud: { n: "Clouds", count: 108, min: 5, person: 0, f: [] },
  wind: { n: "Winds", count: 119, min: 5, person: 0, f: ["Place"] },
  phenom: { n: "Weather and sky phenomena", count: 153, min: 8, person: 0, f: [] },
  climate: { n: "Climates and climate zones", count: 53, min: 6, person: 0, f: [] },
  instrument: { n: "Weather instruments", count: 68, min: 6, person: 0, f: ["Invented by", "Measures"] },
  cyclone: { n: "Hurricanes, typhoons and cyclones", count: 422, min: 8, person: 0, f: ["Places hit"] },
  tornado: { n: "Tornadoes and severe storms", count: 136, min: 4, person: 0, f: ["Places hit"] },
  flood: { n: "Floods", count: 199, min: 6, person: 0, f: ["Places hit"] },
  heat: { n: "Heat waves, cold waves and droughts", count: 75, min: 4, person: 0, f: ["Places hit"] },
  winter: { n: "Blizzards, ice storms and winter storms", count: 45, min: 3, person: 0, f: ["Places hit"] },
  meteorologist: { n: "Meteorologists", count: 176, min: 12, person: 1, f: ["Known for", "Awards"] },
  climatologist: { n: "Climate scientists", count: 94, min: 10, person: 1, f: ["Known for", "Awards"] }
};
