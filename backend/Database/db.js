require("dotenv").config();
const mongoose = require("mongoose");

let cachedPromise = null;

const connectToMongo = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!cachedPromise) {
    const mongoURI = process.env.MONGODB_URI;
    if (!mongoURI) {
      throw new Error("MONGODB_URI environment variable is not set");
    }

    cachedPromise = mongoose
      .connect(mongoURI, { useNewUrlParser: true })
      .then((conn) => {
        console.log("Connected to MongoDB Successfully");
        return conn;
      })
      .catch((error) => {
        cachedPromise = null;
        console.error("Error connecting to MongoDB", error);
        throw error;
      });
  }

  return cachedPromise;
};

module.exports = connectToMongo;
