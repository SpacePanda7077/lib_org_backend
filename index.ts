import express, { type Request, type Response } from "express";
import cors from "cors";

import authRoute from "./Routes/auth";
import inventoryRoute from "./Routes/inventory";
import missionRoute from "./Routes/missions";

const app = express();
const port = 3000;
// Middleware
app.use(cors());
app.use(express.json());

app.get("/", (req: Request, res: Response) => {
  res.send("Hello World!");
});

app.use("/api/auth", authRoute);
app.use("/api/inventory", inventoryRoute);
app.use("/api/mission", missionRoute);

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
