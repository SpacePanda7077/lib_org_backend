import express, { type Request, type Response } from "express";
import { supabase } from "../supabase";
import uniqid from "uniqid";
import {
  GenerateRandomNumber,
  GetMissions,
  type WorkDone,
} from "../Missions/Missions";
const router = express.Router();

router.get("/", async (req: Request, res: Response) => {
  try {
    const mission = await getCurrentMission();
    res.status(200).json({
      data: mission,
    });
  } catch (err: any) {
    res.status(500).json({
      data: `Error Getting Mission: ${err.message}`,
    });
  }
});

router.post("/perform", async (req: Request, res: Response) => {
  try {
    const { slashersKilled, satalliteEngaged } = req.body;
    console.log(slashersKilled, satalliteEngaged);
    const mission = await getCurrentMission();
    if (mission.is_completed) {
      res.status(400).json({
        data: "Mission Is Completed For The Week",
      });
      return;
    }
    const performed = await performMission(mission, {
      slashersKilled,
      satalliteEngaged,
    });

    res.status(201).json({
      data: performed,
    });
  } catch (err: any) {
    res.status(400).json({
      data: `Error Performing Mission: ${err.message}`,
    });
  }
});

export default router;

async function getCurrentMission() {
  const now = Date.now();
  const { data: currentMission, error: CurrentMisssionError } = await supabase
    .from("missions")
    .select("*")
    .gt("expires_at", new Date().toISOString());

  if (CurrentMisssionError) {
    console.log(CurrentMisssionError);
    throw new Error("Error Getting Current Mission");
  }
  if (currentMission && currentMission.length > 0) {
    const mission = currentMission[0];
    return mission;
  }
  const mission_created = createMission();
  if (!mission_created) {
    throw new Error("Error Generating New Mission");
  }
  const missionCount = GenerateRandomNumber(mission_created.range);
  mission_created.description = mission_created.description.replace(
    "number",
    missionCount.toString(),
  );
  mission_created.objective = missionCount;

  const { data: newCurrentMission, error: newCurrentMissionError } =
    await supabase
      .from("missions")
      .insert({
        name: mission_created.name,
        description: mission_created.description,
        current_completion_rate: mission_created.current_completion_rate,
        objective: mission_created.objective,
        is_completed: mission_created.is_completed,
        expires_at: new Date(
          Date.now() + 7 * 24 * 60 * 60 * 1000,
        ).toISOString(),
      })
      .select("*");

  if (newCurrentMissionError) {
    throw new Error("Error Creating New Mission");
  }
  const newMission = newCurrentMission[0];
  return newMission;
}

function createMission() {
  const missions = GetMissions();
  const randomMissionIndex = Math.floor(Math.random() * missions.length);
  const randomMission = missions[randomMissionIndex];
  return randomMission;
}

async function performMission(currentmission: any, workdone: WorkDone) {
  const missions = GetMissions();
  const mission_name = currentmission.name;
  if (!mission_name) {
    throw new Error("No Mission Name");
  }
  const mission = missions.find((m) => m.name === mission_name);
  if (!mission) {
    throw new Error("Mission Not Found");
  }
  const performed_mission = await mission.fulfill(currentmission, workdone);

  if (performed_mission >= currentmission.objective) {
    const { data: updateMission, error: updateMisssionError } = await supabase
      .from("missions")
      .update({
        current_completion_rate: performed_mission,
        is_completed: true,
      })
      .gt("expires_at", new Date().toISOString())
      .select("*");

    if (updateMisssionError) {
      throw new Error("Error Updating Mission");
    }
    return updateMission[0];
  }

  const { data: updateMission, error: updateMisssionError } = await supabase
    .from("missions")
    .update({
      current_completion_rate: performed_mission,
    })
    .gt("expires_at", new Date().toISOString())
    .select("*");
  if (updateMisssionError) {
    throw new Error("Error Updating Mission");
  }
  return updateMission[0];
}
