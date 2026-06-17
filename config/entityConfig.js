const entityConfig = {
  name: "Student",
  collection: "students",
  apiPrefix: "/academy",
  routePath: "/students",
  fields: {
    id: { type: "Number", unique: true, required: false },
    name: { type: "String", required: true },
    email: { type: "String", required: false },
    course: { type: "String", required: false },
    age: { type: "Number", required: false },
    grade: { type: "Number", required: true },
    nota: { type: "Number", required: false },
    passed: { type: "Boolean", required: false },
    average: { type: "Number", required: false }
  },
  validate(data) {
    if (data.grade < 0) {
      throw new Error("Grade cannot be negative");
    }
    if (data.age !== undefined && data.age < 0) {
      throw new Error("Age cannot be negative");
    }
  },
  calculations: {
    onSave(data) {
      const inputGrade = Number(data.grade);
      data.nota = inputGrade > 10 ? 10 : inputGrade;
      data.passed = data.nota >= 7;
    },
    onList(items) {
      const total = items.reduce((sum, item) => sum + (item.nota || 0), 0);
      const avg = items.length > 0 ? Number((total / items.length).toFixed(2)) : 0;
      items.sort((a, b) => (b.nota || 0) - (a.nota || 0));
      return items.map((item, index) => {
        item.rank = index + 1;
        item.average = avg;
        return item;
      });
    },
    onItem(item) {
      return item;
    }
  },
  listCalculationPath: "/average",
  seedDataPath: "./data/initialData.json",
  testMockData: {
    name: "Alice Johnson",
    email: "alice.johnson@example.com",
    course: "Computer Science",
    age: 20,
    grade: 9.5
  },
  testUpdateMockData: {
    grade: 8.0
  }
};

module.exports = entityConfig;
