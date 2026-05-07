const devJwtSecret = "charans-openspace-local-dev-token-secret";

export const jwtSecret = process.env.JWT_SECRET || devJwtSecret;
export const jwtExpiresIn = process.env.JWT_EXPIRES_IN || "7d";
