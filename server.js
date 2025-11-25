const net = require("net");
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

// ------------------ Database Setup ------------------
mongoose.connect("YOUR_MONGODB_ATLAS_URL")
  .then(() => console.log("Connected to MongoDB"))
  .catch(err => console.error(err));

const DataSchema = mongoose.Schema({
  device_id: String,
  temperature: Number,
  humidity: Number,
  timestamp: { type: Date, default: Date.now }
});

const SensorData = mongoose.model("SensorData", DataSchema);

// ------------------ TCP SERVER ------------------
const tcpServer = net.createServer((socket) => {
  console.log("📡 New device connected!");

  let buffer = "";

  socket.on("data", async (chunk) => {
    buffer += chunk.toString();

    // process only complete JSON ending with newline
    if (buffer.endsWith("\n")) {
      const trimmed = buffer.trim();
      buffer = ""; // reset buffer

      try {
        const jsonData = JSON.parse(trimmed);
        console.log("Received:", jsonData);

        const entry = new SensorData(jsonData);
        await entry.save();

        socket.write("ACK\n");
      } catch (err) {
        console.error("Invalid JSON Format:", trimmed);
        socket.write("ERROR\n");
      }
    }
  });

  socket.on("close", () => console.log("❌ Device disconnected"));
});

tcpServer.listen(5000, () => console.log("🚀 TCP Server listening on port 5000"));


// ------------------ REST API FOR FRONTEND ------------------
const app = express();
app.use(cors());

app.get("/data", async (req, res) => {
  const results = await SensorData.find().sort({ timestamp: -1 }).limit(100);
  res.json(results);
});

app.listen(3001, () => console.log("🌐 REST API running on port 3001"));
