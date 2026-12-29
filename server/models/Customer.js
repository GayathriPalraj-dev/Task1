import mongoose from "mongoose";

const customerSchema = new mongoose.Schema(
  {
    branchName: { type: String, required: true, trim: true },
    customerName: { type: String, required: true, trim: true },
    customerCountry: { type: String, required: true, trim: true },
    customerCode: { type: String, required: true, trim: true },
    customerState: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    address: { type: String, default: "", trim: true },
    customerPincode: { type: String, default: "", trim: true },
    companyName: { type: String, required: true, trim: true },
    panNumber: { type: String, default: "", trim: true, uppercase: true },
    gstNumber: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    username: { type: String, required: true, trim: true },
    password: { type: String, required: true },
    gstBillStatus: {
      type: String,
      enum: ["YES", "NO"],
      default: "YES",
    },
    contactPerson: { type: String, default: "", trim: true },
    operationEmail: {
      type: String,
      default: "",
      trim: true,
      lowercase: true,
    },
    contactNumber: { type: String, default: "", trim: true },
    paymentMode: {
      type: String,
      enum: ["CREDIT", "CASH", "ONLINE"],
      default: "CREDIT",
    },
    creditLimit: { type: Number, default: 0 },
    branches: { type: [String], default: [] },
  },
  { timestamps: true },
);

// GST values are normalized to uppercase before saving; this index enforces uniqueness.
customerSchema.index({ gstNumber: 1 }, { unique: true });

export default mongoose.model("Customer", customerSchema);
