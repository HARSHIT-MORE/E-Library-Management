const Joi = require("joi");

const registerSchema = Joi.object({
  name: Joi.string()
    .trim()
    .min(2)
    .max(100)
    .required(),

  email: Joi.string()
    .trim()
    .lowercase()
    .email()
    .required(),

  password: Joi.string()
    .min(6)
    .max(128)
    .required(),
});

const loginSchema = Joi.object({
  email: Joi.string()
    .trim()
    .lowercase()
    .email()
    .required(),

  password: Joi.string()
    .required(),
});

const createBookSchema = Joi.object({
  title: Joi.string()
    .trim()
    .min(1)
    .max(300)
    .required(),

  author: Joi.string()
    .trim()
    .min(2)
    .max(200)
    .required(),

  isbn: Joi.string()
    .trim()
    .max(30)
    .optional(),

  description: Joi.string()
    .trim()
    .max(10000)
    .allow("")
    .optional(),

  content: Joi.string()
    .max(50000)
    .allow("")
    .optional(),

  category: Joi.string()
    .trim()
    .max(100)
    .allow("")
    .optional(),

  publishedYear: Joi.number()
    .integer()
    .min(0)
    .max(new Date().getFullYear())
    .optional(),

  totalCopies: Joi.number()
    .integer()
    .min(1)
    .max(100000)
    .required(),
});

const updateBookSchema = Joi.object({
  title: Joi.string()
    .trim()
    .min(1)
    .max(300),

  author: Joi.string()
    .trim()
    .min(2)
    .max(200),

  isbn: Joi.string()
    .trim()
    .max(30),

  description: Joi.string()
    .trim()
    .max(10000)
    .allow(""),

  content: Joi.string()
    .max(50000)
    .allow(""),

  category: Joi.string()
    .trim()
    .max(100)
    .allow(""),

  publishedYear: Joi.number()
    .integer()
    .min(0)
    .max(new Date().getFullYear()),

  totalCopies: Joi.number()
    .integer()
    .min(1)
    .max(100000),
}).min(1);

const borrowBookSchema = Joi.object({
  borrowingDays: Joi.number()
    .integer()
    .min(1)
    .max(60)
    .default(14),
});

module.exports = {
  registerSchema,
  loginSchema,
  createBookSchema,
  updateBookSchema,
  borrowBookSchema,
};