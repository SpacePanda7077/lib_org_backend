import { supabase } from "../supabase";

export interface WorkDone {
  slashersKilled: number;
  satalliteEngaged: number;
}

export function GetMissions() {
  const Missions = [
    {
      name: "Crowd Control",
      range: [1000, 5000],
      description: `Kill number Slashers`,
      current_completion_rate: 0,
      objective: 0,
      is_completed: false,
      fulfill: async (currentMission: any, workdone: WorkDone) => {
        const slashersKilled = workdone.slashersKilled;

        const current_completed = currentMission.current_completion_rate;
        const new_current_completed = current_completed + slashersKilled;
        return new_current_completed;
      },
    },
    {
      name: "Satalite Rework",
      range: [500, 2000],
      description: `Re-engage number Satalites`,
      current_completion_rate: 0,
      objective: 0,
      is_completed: false,
      fulfill: async (currentMission: any, workdone: WorkDone) => {
        const slashersKilled = workdone.satalliteEngaged;

        const current_completed = currentMission.current_completion_rate;
        const new_current_completed = current_completed + slashersKilled;
        return new_current_completed;
      },
    },
  ];
  return Missions;
}

export function GenerateRandomNumber(range: number[]) {
  const lowerRange = range[0]!;
  const higherRange = range[1]!;

  const randomNum = Math.floor(lowerRange + Math.random() * higherRange);
  return randomNum;
}
