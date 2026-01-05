import express from "express";
import { errorHandler } from "./middlewares/errorHandler.js";
import restaurantRouter from "./routes/restaurants.js";
import cuisineRouter from "./routes/cuisines.js";

const PORT = process.env.PORT || 3000;

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/restaurants", restaurantRouter);
app.use("/cuisines", cuisineRouter);

app.use(errorHandler);

app
  .listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  })
  .on("error", (error) => {
    throw new Error(error.message);
  });
