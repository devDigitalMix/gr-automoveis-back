import mongoose from "mongoose";

let isConnected = false;

async function connectDatabase() {
  if (isConnected) return;

  try {
    await mongoose.connect(process.env.DATABASE_URL);
    isConnected = true;
    console.log("MongoDB Atlas Connected!");
  } catch (err) {
    console.log(`Error connecting to MongoDB Atlas: ${err}`);
    throw err;
  }
}

export default connectDatabase;
