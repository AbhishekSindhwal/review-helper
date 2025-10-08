// import express from "express";
// import fetch from "node-fetch";
// import dotenv from "dotenv";
// import cors from "cors"

// import { GoogleGenAI } from "@google/genai";

// dotenv.config();

// const app = express();
// app.use(express.json());


// app.use(cors({
//   origin: "*",
//   methods: ["GET", "POST", "OPTIONS"],
//   allowedHeaders: ["Content-Type"]
// }));

// // app.use((req, res, next) => {
// //   res.setHeader("Access-Control-Allow-Origin", "*");
// //   res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
// //   res.setHeader("Access-Control-Allow-Headers", "Content-Type");
// //   next();
// // });


// console.log("success 1")
// const ai = new GoogleGenAI({});


// app.post("/summarize", async (req, res) => {
//   try {
//     console.log("success")
//     const { product } = req.body;

//     const prompt = `
// Summarize the following product reviews for "${product.title}".
// Current Price: ${product.price}.
// Reviews: ${product.reviews.join("\n")}
// Tell me if this is a good buy at this price.`;


//     const response = await ai.models.generateContent({
//     model: "gemini-2.5-flash",
//     contents: [{ parts: [{ text: prompt }]}],
//   });

//     const data = await response.json();
//     console.log(response.text,"data")
//     res.send(response.text);

//   } catch (error) {
//     console.error("Error:", error);
//     res.status(500).json({ error: "Something went wrong" });
//   }
// });

// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => console.log(`Proxy running on port ${PORT}`));




import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
app.use(express.json());

app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
  })
);

console.log("✅ Server setup complete");

// ✅ Initialize the GoogleGenAI client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

app.post("/summarize", async (req, res) => {
  try {
    console.log("✅ /summarize endpoint hit");

    const { product } = req.body;

    if (!product || !product.title) {
      return res.status(400).json({ error: "Product data missing" });
    }

    const prompt = `
Summarize the following product reviews for "${product.title}".
Current Price: ${product.price}.
Reviews:
${product.reviews?.join("\n") || "No reviews available."}

Tell me if this is a good buy at this price.
`;

    // ✅ Use the new SDK’s API (different from older one)
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
    });

    // ✅ Extract text directly
    const summary = response.text;

    console.log("✅ Gemini Summary:", summary);
    res.status(200).json({ summary });
  } catch (error) {
    console.error("❌ Error in /summarize:", error);
    res.status(500).json({ error: "Something went wrong" });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Proxy running on port ${PORT}`));
