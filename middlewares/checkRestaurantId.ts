import type { Request, Response, NextFunction } from "express";
import { initializeRedisClient } from "../utils/client.js";
import { errorResponse } from "../utils/responses.js";
import { restaurantKeyById } from "../utils/keys.js";

export const checkRestaurantExists = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { restaurantId } = req.params;
  if (!restaurantId) {
    return errorResponse(res, 400, "Restaurant ID is not found");
  }
  const client = await initializeRedisClient();
  const exists = await client.exists(restaurantKeyById(restaurantId));
  if (!exists) {
    return errorResponse(res, 404, "Restaurant not found");
  }
  next();
};
