import jwt from "jsonwebtoken";
import { jwtExpiresIn, jwtSecret } from "../config/auth.js";

export function signToken(user) {
  return jwt.sign(
    { id: user._id, role: user.role },
    jwtSecret,
    { expiresIn: jwtExpiresIn }
  );
}
