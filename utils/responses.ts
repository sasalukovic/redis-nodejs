import type { Response } from "express";

export function successResponse(
  res: Response,
  data: any,
  message: string = "success"
) {
  res.status(200).json({
    success: true,
    data,
    message,
  });
}

export function errorResponse(
  res: Response,
  statusCode: number,
  error: string
) {
  res.status(statusCode).json({
    success: false,
    error,
  });
}
