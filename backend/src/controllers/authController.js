import { ApiError } from "../utils/apiError.js";
import { signToken } from "../utils/token.js";
import User from "../models/User.js";

function authPayload(user) {
  return {
    token: signToken(user),
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      title: user.title,
      avatar: user.avatar
    }
  };
}

export async function signup(req, res, next) {
  try {
    const exists = await User.findOne({ email: req.body.email });
    if (exists) throw new ApiError(409, "Email is already registered");

    const user = await User.create(req.body);
    res.status(201).json(authPayload(user));
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const user = await User.findOne({ email: req.body.email }).select("+password");
    if (!user || !(await user.comparePassword(req.body.password))) {
      throw new ApiError(401, "Invalid email or password");
    }

    user.lastActiveAt = new Date();
    await user.save();
    res.json(authPayload(user));
  } catch (error) {
    next(error);
  }
}

export async function me(req, res) {
  res.json({ user: req.user });
}
