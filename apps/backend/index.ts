import express from "express";
import { prisma } from "./db";
import { CreateAvatarSchema, CreateUserSchema } from "./types";
import { v4 as uuidv4 } from "uuid";
import { createimage } from "./image";
const app = express();
app.use(express.json());
// const ai = new GoogleGenAI({
//   apiKey: process.env.GOOGLE_API_KEY,
// });

//Auth
app.post("/api/v1/signup", async (req, res) => {
  const { success, data } = CreateUserSchema.safeParse(req.body);
  if (!success) {
    res.status(411).json({ message: "Incorrect credentials" });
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

  const leftProfileId = uuidv4();
  const rightProfileId = uuidv4();
  const frontProfileId = uuidv4();
  await Promise.all([
    createimage(
      "Create a side profile for the user for the left side. It should be a high quality portfolio shoot type photo",
      data.image,
      `./assets/${leftProfileId}`,
    ),
    createimage(
      "Create a side profile for the user for the right side. It should be a high quality portfolio shoot type photo",
      data.image,
      `./assets/${rightProfileId}`,
    ),
    createimage(
      "Create a front profile for the user. It should be a high quality portfolio shoot type photo",
      data.image,
      `./assets/${frontProfileId}`,
    ),
  ]);

  //Put in S3 then put in db
  res.json({});
});

// app.post("/api/v1/avatar", async (req, res) => {
//   console.log("Avatar endpoint hit");

//   try {
//     console.log("Before createimage");

//     await createimage(
//       "Create a front profile photo",
//       req.body.image,
//       "./assets/test.png",
//     );

//     console.log("After createimage");

//     res.json({ success: true });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json(err);
//   }
// });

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
