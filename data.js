// Venture on Windows: December 2026 0.3.0 development builds, 60 s uncapped windows.
// Other runtimes: October 2026 Windows runs. Scenes and settings can differ.
// H3VR2 has no competitor measurements. Null grid entries mean untested.
// Values: [fps, 1% low fps] per runtime; null = did not reach gameplay. Marks: "*" fewer pixels,
// "†" modified to run, "‡" configuration changed to run, "§" different field of view.
window.VENTURE_DATA = {
  runtimes: ["Venture", "Refract Native", "Refract emulator", "AXRB 2.0.0", "AXRB 1.0.4"],
  h2h: [
    { name: "North Star", short: "North Star", img: "northstar",
      v: [[537, 327], [151, 102], [106, 65], [132, 102, "*"], [101, 63, "*‡"]] },
    { name: "Assassin's Creed Nexus", short: "AC Nexus", img: "acnexus",
      v: [[292, 194], [219, 133], [153, 89], [46, 40, "*"], [45, 38, "*‡"]] },
    { name: "Batman: Arkham Shadow", short: "Batman", img: "batman",
      v: [[352, 221], [176, 91], [136, 76], [130, 70], [94, 52, "‡"]] },
    { name: "Resident Evil 4", short: "Resident Evil 4", img: "re4",
      v: [[495, 271], [352, 141, "†"], null, [11, 8], null] },
    { name: "Asgard's Wrath 2", short: "Asgard's Wrath 2", img: "aw2",
      v: [[478, 285], [247, 185], null, [152, 125, "‡"], null] },
    { name: "Iron Man VR", short: "Iron Man", img: "ironman",
      v: [[281, 211], [168, 133, "*§"], null, null, [97, 42, "*"]] },
    { name: "Deadpool VR", short: "Deadpool", img: "deadpool",
      v: [[338, 170], [226, 106], null, [224, 108, "*"], null] },
  ],
  // The grid's order: what people care about most first (popular Quest exclusives lead), series kept together in order.
  order: ["batman", "aw2", "beatsaber", "re4", "acnexus", "ironman", "deadpool", "h3vr2", "vader", "vader2", "vader3",
    "twd", "moss", "moss2", "climb2", "jobsim", "firstcontact", "puzzling", "cooking", "elixir", "epic", "bait",
    "cactus", "vspeedway", "northstar"],
  // Which competitors reached gameplay (Refract Native, Refract emulator, AXRB 2.0.0, AXRB 1.0.4).
  games: [
    ["North Star", "northstar", 537, [1, 1, 1, "‡"]], ["Batman: Arkham Shadow", "batman", 352, [1, 1, 1, "‡"]],
    ["Assassin's Creed Nexus", "acnexus", 292, [1, 1, 1, "‡"]], ["Asgard's Wrath 2", "aw2", 478, [1, 0, "‡", 0]],
    ["Resident Evil 4", "re4", 495, ["†", 0, 1, 0]], ["Cooking Simulator VR", "cooking", 564, [0, 1, 0, 0]],
    ["Beat Saber", "beatsaber", 784], ["Moss", "moss", 601], ["Moss: Book II", "moss2", 671],
    ["Vader Immortal I", "vader", 792], ["Vader Immortal II", "vader2", 548], ["Vader Immortal III", "vader3", 436],
    ["TWD: Saints & Sinners", "twd", 537], ["Job Simulator", "jobsim", 702], ["Elixir", "elixir", 470],
    ["First Contact", "firstcontact", 358], ["Bait!", "bait", 517, [0, 0, 1, 0]], ["Cactus Cowboy", "cactus", 585],
    ["V-Speedway", "vspeedway", 603], ["Epic Roller Coasters", "epic", 544],
    ["The Climb 2", "climb2", 1066, [0, 0, 0, 1]], ["Iron Man VR", "ironman", 281, [1, 0, 0, 1]],
    ["Deadpool VR", "deadpool", 338, [1, 0, 1, 0]], ["H3VR2", "h3vr2", 504, [null, null, null, null]],
    ["Puzzling Places", "puzzling", 653, [0, 1, 0, 0]],
  ],
};
