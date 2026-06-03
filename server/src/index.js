import app, { connectDatabase } from "./app.js";

const PORT = process.env.PORT || 5001;

async function startServer() {
  try {
    await connectDatabase();
    app.listen(PORT, () => {
      console.log(`Effort Tracker API running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Could not connect to MongoDB:", error.message);
    process.exit(1);
  }
}

startServer();
