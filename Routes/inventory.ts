import express, { type Request, type Response } from "express";
import { supabase } from "../supabase";
const router = express.Router();

router.get("/:user_id", async (req: Request, res: Response) => {
  const { user_id } = req.params;
  const { data: userData, error: userRetriveError } = await supabase
    .from("inventory")
    .select("*")
    .eq("user_id", user_id);

  if (userRetriveError) {
    res.status(400).json({
      data: "Error Getting Inventory",
    });
    return;
  }

  if (userData && userData.length > 0) {
    res.status(200).json({
      data: userData,
    });
    return;
  }

  const { data: newUserData, error: newUserError } = await supabase
    .from("inventory")
    .insert({
      user_id: user_id,
      iron_ore: 0,
      copper_ore: 0,
      carbon: 0,
      cobalt: 0,
    })
    .select("*");

  if (newUserError) {
    res.status(400).json({
      data: "Error Getting Inventory",
    });
    return;
  }

  res.status(201).json({
    data: newUserData,
  });
});

router.post(
  "/updateInventory/:user_id",
  async (req: Request, res: Response) => {
    const { user_id } = req.params;
    const { iron_ore, copper_ore, cardon, cobalt } = req.body;

    const { data: updateData, error: updateDataError } = await supabase
      .from("inventory")
      .update({
        iron_ore,
        copper_ore,
        cardon,
        cobalt,
      });

    if (updateDataError) {
      res.status(500).json({
        data: "Error Updating DataBase",
      });
      return;
    }

    res.status(201).json({
      data: updateData,
    });
  },
);
export default router;
