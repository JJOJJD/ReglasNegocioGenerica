const entityConfig = {
  name: "SoccerPlayer",
  collection: "soccerplayers",
  apiPrefix: "/sports",
  routePath: "/soccerPlayers",
  fields: {
    id: { type: "Number", unique: true, required: false },
    name: { type: "String", required: true },
    team: { type: "String", required: false },
    position: { type: "String", required: false },
    nationality: { type: "String", required: false },
    year: { type: "Number", required: true },
    goals: { type: "Number", required: true },
    año: { type: "Number", required: false },
    goles: { type: "Number", required: false }
  },
  validate(data) {
    if (data.year < 1800 || data.year > 2100) {
      throw new Error("Year must be a valid year");
    }
    if (data.goals < 0) {
      throw new Error("Goals cannot be negative");
    }
  },
  calculations: {
    onSave(data) {
      data.año = Number(data.year);
      data.goles = Number(data.goals);
    },
    onList(items) {
      items.sort((a, b) => (b.goles || 0) - (a.goles || 0));
      return items.map((item, index) => {
        item.rank = index + 1;
        return item;
      });
    },
    onItem(item) {
      return item;
    }
  },
  listCalculationPath: "/ranking",
  seedDataPath: "./data/initialData.json",
  testMockData: {
    name: "Lionel Messi",
    team: "Inter Miami",
    position: "Forward",
    nationality: "Argentina",
    year: 2025,
    goals: 35
  },
  testUpdateMockData: {
    year: 2026,
    goals: 40
  }
};

module.exports = entityConfig;
