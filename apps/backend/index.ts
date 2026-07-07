import express from "express";
import { prisma } from "./db";
import z from "zod";
import fs from "fs";
import { CreateAvatarSchema, CreateUserSchema } from "./types";
import { GoogleGenAI } from "@google/genai";
import axios from "axios";

const app = express();
app.use(express.json());
const ai = new GoogleGenAI({
  apiKey: process.env.GOOGLE_API_KEY,
});

//Auth
app.post("/api/v1/signup", async (req, res) => {
  const { success, data } = CreateUserSchema.safeParse(req.body);
  if (!success) {
    res.status(411).json({ message: "Inncorrect credentials" });
    return;
  }
  const user = await prisma.user.create({
    data: {
      username: req.body.username,
      password: req.body.password,
    },
  });
  res.json({
    id: user.id,
  });
});

app.post("/api/v1/signin", (req, res) => {});

//Avatar
app.post("/api/v1/avatar", async (req, res) => {
  console.log(req.body);
  const { success, data } = CreateAvatarSchema.safeParse(req.body);
  if (!success) {
    console.log(result.error.format());
    res.status(411).json({ message: "Inncorrect" });
    return;
  }
  const base64Image = await axios
    .get(data.image, {
      responseType: "arraybuffer",
    })
    .then((response) =>
      Buffer.from(response.data, "binary").toString("base64"),
    );

  const prompt = [
    {
      text: "Create a left side profile for this user. Given the image, create a portfolioheadshot from the left side of this user",
    },
    {
      inlineData: {
        mimeType: "image/png",
        data: base64Image,
      },
    },
  ];
  const response = await ai.models.generateContent({
    model: "gemini-3.1-flash-image",
    contents: prompt,
  });
  const parts = response.candidates?.[0]?.content?.parts!;
  for (const part of parts) {
    if (part.text) {
      console.log(part.text);
    } else if (part.inlineData) {
      const imageData = part.inlineData.data;
      const buffer = Buffer.from(imageData, "base64");
      fs.writeFileSync("./assets/gemini-native-image.png", buffer);
      console.log("Image saved as gemini-native-image.png");
    }
  }
  res.json({});
});

app.post("/api/v1/avatar/:avatarID", (req, res) => {});

app.post("/api/v1/avatars", (req, res) => {});

app.post("/api/v1/video", (req, res) => {});

app.post("/api/v1/video/:videoID", (req, res) => {});

app.post("/api/v1/videos", (req, res) => {});

app.post("/api/v1/me", (req, res) => {});

app.post("/api/v1/models", (req, res) => {});

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
