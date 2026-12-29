import mongoose from "mongoose";

export async function connectDatabase() {
  if (!process.env.MONGODB_URI) {
    console.log(
      "MONGODB_URI is not set. Starting in demo mode (in-memory records).",
    );
    return false;
  }
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected to MongoDB");
  return true;
}
