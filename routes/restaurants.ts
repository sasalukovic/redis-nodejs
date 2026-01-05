import express from "express";
import type { Request } from "express";
import { validate } from "../middlewares/validate.js";
import { restaurantSchema, type Restaurant } from "../schemas/restaurant.js";
import { initializeRedisClient } from "../utils/client.js";
import { nanoid } from "nanoid";
import {
  cuisineKeyByName,
  cuisinesKey,
  restaurantCuisinesKeyByName,
  restaurantKeyById,
  reviewDetailsKeyById,
  reviewKeyById,
} from "../utils/keys.js";
import { errorResponse, successResponse } from "../utils/responses.js";
import { checkRestaurantExists } from "../middlewares/checkRestaurantId.js";
import { reviewSchema, type Review } from "../schemas/review.js";

const router = express.Router();

router.post("/", validate(restaurantSchema), async (req, res, next) => {
  const data = req.body as Restaurant;
  try {
    const client = await initializeRedisClient();
    const id = nanoid();
    const restaurantId = restaurantKeyById(id);
    const hash = { id, name: data.name, location: data.location };
    await Promise.all([
      ...data.cuisines.map(async (cuisine) =>
        Promise.all([
          client.sAdd(cuisinesKey, cuisine),
          client.sAdd(cuisineKeyByName(cuisine), id),
          client.sAdd(restaurantCuisinesKeyByName(id), cuisine),
        ])
      ),
      client.hSet(restaurantId, hash),
    ]);
    return successResponse(res, hash, "Added new restaurant!");
  } catch (error) {
    next(error);
  }
});

router.post(
  "/:restaurantId/review",
  checkRestaurantExists,
  validate(reviewSchema),
  async (req: Request<{ restaurantId: string }>, res, next) => {
    const { restaurantId } = req.params;
    const data = req.body as Review;
    try {
      const client = await initializeRedisClient();
      const reviewId = nanoid();
      const reviewKey = reviewKeyById(restaurantId);
      const reviewDetailsKey = reviewDetailsKeyById(reviewId);
      const reviewDataList = {
        id: reviewId,
        ...data,
        timestamp: Date.now(),
        restaurantId,
      };
      await Promise.all([
        client.lPush(reviewKey, reviewId),
        client.hSet(reviewDetailsKey, reviewDataList),
      ]);
      return successResponse(res, reviewDataList, "Added new review!");
    } catch (error) {
      next(error);
    }
  }
);

router.get(
  "/:restaurantId/reviews",
  checkRestaurantExists,
  async (req: Request<{ restaurantId: string }>, res, next) => {
    const { restaurantId } = req.params;
    const { page = "1", limit = "10" } = req.query;
    const start = (Number(page) - 1) * Number(limit);
    const end = start + Number(limit) - 1;
    try {
      const client = await initializeRedisClient();
      const reviewKey = reviewKeyById(restaurantId);
      const reviewIds = await client.lRange(reviewKey, start, end);
      const reviews = await Promise.all(
        reviewIds.map(async (id) => {
          const reviewDetails = await client.hGetAll(reviewDetailsKeyById(id));
          return reviewDetails;
        })
      );
      return successResponse(res, reviews, "Fetched reviews successfully!");
    } catch (error) {
      next(error);
    }
  }
);

router.delete(
  "/:restaurantId/reviews/:reviewId",
  checkRestaurantExists,
  async (
    req: Request<{ restaurantId: string; reviewId: string }>,
    res,
    next
  ) => {
    const { restaurantId, reviewId } = req.params;
    try {
      const client = await initializeRedisClient();
      const reviewKey = reviewKeyById(restaurantId);
      const reviewDetailsKey = reviewDetailsKeyById(reviewId);
      const [removedResult, deleteResult] = await Promise.all([
        client.lRem(reviewKey, 0, reviewId),
        client.del(reviewDetailsKey),
      ]);
      if (removedResult === 0 && deleteResult === 0) {
        return errorResponse(res, 404, "Review not found");
      }
      return successResponse(res, reviewId, "Deleted review successfully!");
    } catch (error) {
      next(error);
    }
  }
);

router.get(
  "/:restaurantId",
  checkRestaurantExists,
  async (req: Request<{ restaurantId: string }>, res, next) => {
    const { restaurantId } = req.params;
    try {
      const client = await initializeRedisClient();
      const restaurantKey = restaurantKeyById(restaurantId);
      const [viewPoints, restaurant, cuisines] = await Promise.all([
        client.hIncrBy(restaurantKey, "viewPoints", 1),
        client.hGetAll(restaurantKey),
        client.sMembers(restaurantCuisinesKeyByName(restaurantId)),
      ]);

      return successResponse(
        res,
        {
          ...restaurant,
          viewPoints,
          cuisines,
        },
        "Fetched restaurant successfully!"
      );
    } catch (error) {
      next(error);
    }
  }
);

export default router;
