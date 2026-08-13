const axios = require("axios");

const AI_BASE_URL =
  process.env.AI_API_BASE_URL;

const generateBookSummary =
  async (book) => {
    const prompt = `
You are an AI assistant for a digital E-Library.

Generate a useful and accurate summary of the
following book.

Book Title: ${book.title}
Author: ${book.author}
Category: ${book.category || "Not provided"}

Description:
${book.description || "Not provided"}

Content/Excerpt:
${book.content || "Not provided"}

Rules:
- Do not invent facts not present in the provided data.
- If limited information is available, clearly mention that.
- Keep the summary concise but useful.

Return the response in this format:

SUMMARY:
A clear summary of the book.

KEY THEMES:
- Theme 1
- Theme 2
- Theme 3

RECOMMENDED FOR:
Describe the type of reader who may enjoy this book.
`;

    const response = await axios.post(
      `${AI_BASE_URL}/v1/chat/completions`,
      {
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content:
              "You are a helpful book summarization assistant."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        max_tokens: 700,
        temperature: 0.5
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.AI_API_TOKEN}`,
          "Content-Type":
            "application/json"
        },
        timeout: 30000
      }
    );

    return response.data;
  };

const getAIUsage = async () => {
  const response = await axios.get(
    `${AI_BASE_URL}/v1/usage`,
    {
      headers: {
        Authorization: `Bearer ${process.env.AI_API_TOKEN}`
      }
    }
  );

  return response.data;
};

module.exports = {
  generateBookSummary,
  getAIUsage
};