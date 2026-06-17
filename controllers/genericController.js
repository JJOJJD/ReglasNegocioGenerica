const config = require("../config/entityConfig");
const dbServiceUrl = process.env.DB_SERVICE_URL || "http://localhost:3016";

class GenericController {
  async getAll(req, res) {
    try {
      const response = await fetch(`${dbServiceUrl}/db`);
      if (!response.ok) {
        return res.status(response.status).json({ message: "DB Service error" });
      }
      const items = await response.json();
      const formatted = items.map(item => config.calculations.onItem(item));
      res.json(formatted);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }

  async getListCalculation(req, res) {
    try {
      const response = await fetch(`${dbServiceUrl}/db`);
      if (!response.ok) {
        return res.status(response.status).json({ message: "DB Service error" });
      }
      const items = await response.json();
      const calculated = config.calculations.onList(items);
      res.json(calculated);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }

  async findById(req, res) {
    try {
      const response = await fetch(`${dbServiceUrl}/db/${req.params.id}`);
      if (response.status === 404) {
        return res.status(404).json({ message: "Not found" });
      }
      if (!response.ok) {
        return res.status(response.status).json({ message: "DB Service error" });
      }
      const item = await response.json();
      res.json(config.calculations.onItem(item));
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }

  async create(req, res) {
    try {
      config.validate(req.body);
      const itemData = {};
      for (const fieldName of Object.keys(config.fields)) {
        if (fieldName !== "id" && req.body[fieldName] !== undefined) {
          if (config.fields[fieldName].type === "Number") {
            itemData[fieldName] = Number(req.body[fieldName]);
          } else {
            itemData[fieldName] = req.body[fieldName];
          }
        }
      }
      config.calculations.onSave(itemData);
      const response = await fetch(`${dbServiceUrl}/db`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(itemData)
      });
      if (!response.ok) {
        const errorData = await response.json();
        return res.status(response.status).json({ message: errorData.message || "DB Service error" });
      }
      const savedItem = await response.json();
      res.status(201).json(config.calculations.onItem(savedItem));
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  }

  async update(req, res) {
    try {
      const getRes = await fetch(`${dbServiceUrl}/db/${req.params.id}`);
      if (getRes.status === 404) {
        return res.status(404).json({ message: "Not found" });
      }
      if (!getRes.ok) {
        return res.status(getRes.status).json({ message: "DB Service error" });
      }
      const currentItem = await getRes.json();
      const mergedData = { ...currentItem };
      for (const fieldName of Object.keys(config.fields)) {
        if (fieldName !== "id" && req.body[fieldName] !== undefined) {
          if (config.fields[fieldName].type === "Number") {
            mergedData[fieldName] = Number(req.body[fieldName]);
          } else {
            mergedData[fieldName] = req.body[fieldName];
          }
        }
      }
      config.validate(mergedData);
      config.calculations.onSave(mergedData);
      const response = await fetch(`${dbServiceUrl}/db/${req.params.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mergedData)
      });
      if (!response.ok) {
        const errorData = await response.json();
        return res.status(response.status).json({ message: errorData.message || "DB Service error" });
      }
      const updatedItem = await response.json();
      res.json(config.calculations.onItem(updatedItem));
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  }

  async delete(req, res) {
    try {
      const response = await fetch(`${dbServiceUrl}/db/${req.params.id}`, {
        method: "DELETE"
      });
      if (response.status === 404) {
        return res.status(404).json({ message: "Not found" });
      }
      if (!response.ok) {
        return res.status(response.status).json({ message: "DB Service error" });
      }
      res.json({ message: "Deleted successfully" });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
}

module.exports = new GenericController();
