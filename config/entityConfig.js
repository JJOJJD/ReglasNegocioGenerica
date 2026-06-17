const entityConfig = {
  name: "PictureFrame",
  collection: "picture_frames",
  apiPrefix: "/pictures-art",
  routePath: "/pictureFrame",
  fields: {
    id: { type: "Number", unique: true, required: false },
    serial: { type: "String", required: true },
    brand: { type: "String", required: true },
    model: { type: "String", required: true },
    date: { type: "String", required: true },
    price: { type: "Number", required: true },
    pice_time: { type: "Number", required: false },
    description: { type: "String", required: false },
    is_new: { type: "Boolean", required: true }
  },
  validate(data) {
    if (data.price !== undefined && data.price < 0) {
      throw new Error("Price cannot be negative");
    }
    if (data.serial !== undefined && !data.serial) {
      throw new Error("Serial is required");
    }
    if (data.brand !== undefined && !data.brand) {
      throw new Error("Brand is required");
    }
    if (data.model !== undefined && !data.model) {
      throw new Error("Model is required");
    }
  },
  calculations: {
    onSave(data) {
      const itemDate = new Date(data.date);
      const refDate = new Date("2026-06-17");
      let diffDays = 0;
      if (!isNaN(itemDate.getTime())) {
        const diffTime = refDate - itemDate;
        diffDays = Math.max(0, Math.floor(diffTime / (1000 * 60 * 60 * 24)));
      }
      const price = Number(data.price) || 0;
      let score = 10;
      score -= diffDays * 0.5;
      score -= price * 0.01;
      if (score < 1) {
        score = 1;
      }
      if (score > 10) {
        score = 10;
      }
      data.pice_time = Number(score.toFixed(2));
    },
    onList(items) {
      return items;
    },
    onItem(item) {
      return item;
    }
  },
  listCalculationPath: "",
  seedDataPath: "./data/initialData.json",
  testMockData: {
    serial: "PF-111",
    brand: "FrameIt",
    model: "Poster Frame",
    date: "2026-06-17",
    price: 18.5,
    description: "Large poster frame for art prints",
    is_new: true
  },
  testUpdateMockData: {
    price: 22.0
  }
};

module.exports = entityConfig;
