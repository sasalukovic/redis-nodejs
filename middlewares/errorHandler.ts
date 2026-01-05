import type { Response, Request, NextFunction } from "express";
import { errorResponse } from "../utils/responses.js";

export function errorHandler(
  error: any,
  req: Request,
  res: Response,
  next: NextFunction
) {
  console.error("Error occurred:", error);
  errorResponse(res, 500, "Internal Server Error");
  next();
}
