import express, { type Request, type Response } from "express";
import { supabase } from "../supabase";
const router = express.Router();

router.get("/signin/:address", async (req: Request, res: Response) => {
  const { address } = req.params;
  if (!address && typeof address !== "string") {
    res.status(400).json({
      message: "invalid Address",
    });
    return;
  }
  console.log(address);
  const formatedAddress = (address as string).toLowerCase();
  const { data: userData, error: userRetriveError } = await supabase
    .from("users")
    .select("*")
    .eq("address", formatedAddress);

  if (userRetriveError) {
    console.log(userRetriveError);
    res.status(500).json({
      data: "Error Getting User",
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
    .from("users")
    .insert({
      user_name: "",
      address: formatedAddress,
      is_new_user: true,
    })
    .select("*");

  if (newUserError) {
    res.status(500).json({
      data: "Error Creating User",
    });
    return;
  }

  res.status(201).json({
    data: newUserData,
  });
});

router.post("/update_user", async (req: Request, res: Response) => {
  const { user_name, object_id, address } = req.body;
  if (!object_id || !address) {
    res.status(400).json({
      data: "Object Id  and address Is Required",
    });
    return;
  }
  const { data: update, error: updateError } = await supabase
    .from("users")
    .update({
      user_name: user_name ? user_name : "",
      is_new_user: false,
      object_id,
    })
    .eq("address", address)
    .select("*");
  if (updateError) {
    res.status(500).json({
      data: "Error Updating Player",
    });
    return;
  }
  res.status(201).json({
    data: update[0],
  });
});
export default router;
