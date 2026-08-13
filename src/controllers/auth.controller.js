const User = require("../models/User");
const generateToken =
  require("../utils/generateToken");
const asyncHandler =
  require("../utils/asyncHandler");

const register = asyncHandler(
  async (req, res) => {
    const { name, email, password } = req.body;

    const existingUser =
      await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered"
      });
    }

    const user = await User.create({
      name,
      email,
      password
    });

    const token = generateToken(user);

    res.status(201).json({
      success: true,
      message:
        "User registered successfully",
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        },
        token
      }
    });
  }
);

const login = asyncHandler(
  async (req, res) => {
    const { email, password } = req.body;

    const user =
      await User.findOne({ email }).select(
        "+password"
      );

    if (!user) {
      return res.status(401).json({
        success: false,
        message:
          "Invalid email or password"
      });
    }

    const isPasswordCorrect =
      await user.comparePassword(password);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message:
          "Invalid email or password"
      });
    }

    const token = generateToken(user);

    res.json({
      success: true,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        },
        token
      }
    });
  }
);

const getMe = asyncHandler(
  async (req, res) => {
    res.json({
      success: true,
      data: req.user
    });
  }
);

module.exports = {
  register,
  login,
  getMe
};