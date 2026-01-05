export function getKeyByName(...args: string[]) {
  return `bites:${args.join(":")}`;
}

export const restaurantKeyById = (restaurantId: string) =>
  getKeyByName("restaurant", restaurantId);

export const reviewKeyById = (reviewId: string) =>
  getKeyByName("review", reviewId);

export const reviewDetailsKeyById = (reviewDetailsId: string) =>
  getKeyByName("reviewDetails", reviewDetailsId);

export const cuisinesKey = getKeyByName("cuisines");

export const cuisineKeyByName = (cuisineName: string) =>
  getKeyByName("cuisine", cuisineName);

export const restaurantCuisinesKeyByName = (restaurantId: string) =>
  getKeyByName("restaurant_cuisines", restaurantId);
