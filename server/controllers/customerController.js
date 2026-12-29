import Customer from "../models/Customer.js";

let demoCustomers = [];
let nextId = 1;
const normalizeGst = (value) =>
  String(value || "")
    .trim()
    .toUpperCase();

export function createCustomerController(databaseEnabled) {
  return {
    async list(req, res) {
      try {
        res.json(
          databaseEnabled
            ? await Customer.find().sort({ createdAt: -1 })
            : demoCustomers,
        );
      } catch {
        res.status(500).json({ message: "Could not load customers." });
      }
    },
    async create(req, res) {
      try {
        const data = {
          ...req.body,
          gstNumber: normalizeGst(req.body.gstNumber),
        };
        const duplicate = databaseEnabled
          ? await Customer.findOne({ gstNumber: data.gstNumber })
          : demoCustomers.some(
              (c) => normalizeGst(c.gstNumber) === data.gstNumber,
            );
        if (duplicate)
          return res
            .status(409)
            .json({ message: "GST number already exists." });
        const customer = databaseEnabled
          ? await Customer.create(data)
          : { ...data, _id: String(nextId++), branches: [] };
        if (!databaseEnabled) demoCustomers = [customer, ...demoCustomers];
        res.status(201).json(customer);
      } catch (error) {
        if (error.code === 11000)
          return res
            .status(409)
            .json({ message: "GST number already exists." });
        if (error.name === "ValidationError")
          return res.status(400).json({ message: error.message });
        res.status(500).json({ message: "Could not save customer." });
      }
    },
    async update(req, res) {
      try {
        const data = {
          ...req.body,
          gstNumber: normalizeGst(req.body.gstNumber),
        };
        const duplicate = databaseEnabled
          ? await Customer.findOne({
              gstNumber: data.gstNumber,
              _id: { $ne: req.params.id },
            })
          : demoCustomers.some(
              (c) =>
                c._id !== req.params.id &&
                normalizeGst(c.gstNumber) === data.gstNumber,
            );
        if (duplicate)
          return res
            .status(409)
            .json({ message: "GST number already exists." });
        let customer = databaseEnabled
          ? await Customer.findByIdAndUpdate(req.params.id, data, {
              new: true,
              runValidators: true,
            })
          : demoCustomers.find((c) => c._id === req.params.id);
        if (!customer)
          return res.status(404).json({ message: "Customer not found." });
        if (!databaseEnabled) Object.assign(customer, data);
        res.json(customer);
      } catch (error) {
        if (error.code === 11000)
          return res
            .status(409)
            .json({ message: "GST number already exists." });
        if (error.name === "ValidationError")
          return res.status(400).json({ message: error.message });
        res.status(500).json({ message: "Could not update customer." });
      }
    },
    async remove(req, res) {
      try {
        const customer = databaseEnabled
          ? await Customer.findByIdAndDelete(req.params.id)
          : demoCustomers.find((c) => c._id === req.params.id);
        if (!customer)
          return res.status(404).json({ message: "Customer not found." });
        if (!databaseEnabled)
          demoCustomers = demoCustomers.filter((c) => c._id !== req.params.id);
        res.json({ message: "Customer deleted successfully." });
      } catch {
        res.status(500).json({ message: "Could not delete customer." });
      }
    },
    async addBranch(req, res) {
      const branchName = String(req.body.branchName || "").trim();
      if (!branchName)
        return res.status(400).json({ message: "Branch name is required." });
      try {
        const customer = databaseEnabled
          ? await Customer.findByIdAndUpdate(
              req.params.id,
              { $addToSet: { branches: branchName } },
              { new: true },
            )
          : demoCustomers.find((c) => c._id === req.params.id);
        if (!customer)
          return res.status(404).json({ message: "Customer not found." });
        if (!databaseEnabled && !customer.branches.includes(branchName))
          customer.branches.push(branchName);
        res.json(customer);
      } catch {
        res.status(500).json({ message: "Could not add branch." });
      }
    },
  };
}
