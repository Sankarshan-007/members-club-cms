import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Always load the backend's own .env file, regardless of the launch directory.
dotenv.config({ path: path.join(__dirname, ".env") });

const app = express();
const PORT = Number(process.env.PORT) || 5000;
// gpt-6-luna is a supported Responses API model. Override it in server/.env if needed.
const MODEL = process.env.OPENAI_MODEL?.trim() || "gpt-6-luna";
const PLAN_API = process.env.PLAN_API_URL || "http://localhost:3000/plans";
const API_KEY = process.env.OPENAI_API_KEY?.trim();

app.use(
  cors({
    origin: ["http://localhost:4000", "http://127.0.0.1:4000"],
  })
);
app.use(express.json({ limit: "1mb" }));

if (!API_KEY) {
  console.error("OPENAI_API_KEY is missing. Add it to server/.env.");
  process.exit(1);
}

const openai = new OpenAI({
  apiKey: API_KEY,
  timeout: 45_000,
  maxRetries: 2,
});

const instructions = `
You are MemberClub AI, the official AI assistant for the MemberClub membership website.

Help visitors understand membership plans, registration, login, profiles, carts and checkout.
Use Indian Rupees (₹). For current plan prices, categories, descriptions and benefits, call get_membership_plans instead of guessing.
Never claim to change a user's account or cart. Never ask for passwords or API keys. Never reveal private member information.
Be friendly, concise, professional and easy for beginner users to understand.
`;

const tools = [
  {
    type: "function",
    name: "get_membership_plans",
    description:
      "Retrieve the latest official MemberClub membership plans, prices, categories, descriptions and benefits.",
    parameters: {
      type: "object",
      properties: {},
      required: [],
      additionalProperties: false,
    },
    strict: true,
  },
];

async function getMembershipPlans() {
  const response = await fetch(PLAN_API, { signal: AbortSignal.timeout(10_000) });
  if (!response.ok) {
    throw new Error(`Membership API returned HTTP ${response.status}`);
  }

  const plans = await response.json();
  if (!Array.isArray(plans)) {
    throw new Error("Membership API returned invalid plan data.");
  }
  return plans;
}

async function executeFunction(call) {
  if (call.name !== "get_membership_plans") {
    return { success: false, message: "Unknown function." };
  }

  try {
    return { success: true, plans: await getMembershipPlans() };
  } catch (error) {
    console.error("Membership tool failed:", error.message);
    return {
      success: false,
      message: "Membership plans are temporarily unavailable. Please try again later.",
    };
  }
}

function getPublicAIError(error) {
  const status = error?.status ?? error?.statusCode;
  const code = error?.code ?? error?.error?.code ?? "";

  if (status === 401) {
    return {
      status: 401,
      code: "invalid_api_key",
      message:
        "The AI service rejected its API key. Create a new API key in your OpenAI Platform project and replace OPENAI_API_KEY in server/.env, then restart the backend.",
    };
  }

  if (status === 403) {
    return {
      status: 403,
      code: code || "permission_denied",
      message:
        "The API key does not have permission to use this model or project. Check the key's project and permissions.",
    };
  }

  if (status === 404 || code === "model_not_found") {
    return {
      status: 400,
      code: "model_not_found",
      message:
        `The configured model (${MODEL}) is not available to this API project. Check OPENAI_MODEL in server/.env.`,
    };
  }

  if (status === 429) {
    const billingCodes = [
      "insufficient_quota",
      "credit_balance_exhausted",
      "billing_hard_limit_reached",
      "project_spend_limit_exceeded",
      "organization_spend_limit_reached",
      "organization_spend_limit_exceeded",
    ];

    if (billingCodes.includes(code)) {
      return {
        status: 429,
        code: code || "billing_or_quota_limit",
        message:
          "The OpenAI API project has no available credits or has reached a spending limit. Check API billing, credits and project limits.",
      };
    }

    return {
      status: 429,
      code: code || "rate_limit_exceeded",
      message:
        "The AI service is receiving requests too quickly. Please wait a moment and try again.",
    };
  }

  if (status === 400) {
    return {
      status: 400,
      code: code || "invalid_request",
      message:
        "The AI service rejected the request. Check the model and request configuration in the backend.",
    };
  }

  if (status >= 500 || error?.name === "APIConnectionError") {
    return {
      status: 503,
      code: code || "ai_service_unavailable",
      message:
        "The AI service is temporarily unavailable. Please try again in a little while.",
    };
  }

  return {
    status: 500,
    code: code || "assistant_error",
    message:
      "The assistant could not complete this request. Check the backend terminal for the diagnostic details and try again.",
  };
}

app.get("/", (_req, res) => {
  res.send("MemberClub AI backend is running.");
});

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    status: "success",
    message: "MemberClub AI backend is running.",
    model: MODEL,
    apiKeyConfigured: Boolean(API_KEY),
  });
});

app.post("/api/assistant", async (req, res) => {
  const { message, history = [] } = req.body ?? {};

  if (typeof message !== "string" || !message.trim() || message.length > 2000) {
    return res.status(400).json({
      code: "invalid_message",
      error: "Please enter a valid message (up to 2,000 characters).",
    });
  }

  const safeHistory = Array.isArray(history)
    ? history
        .filter(
          (item) =>
            item &&
            ["user", "assistant"].includes(item.role) &&
            typeof item.content === "string"
        )
        .slice(-8)
        .map((item) => ({
          role: item.role,
          content: item.content.slice(0, 2000),
        }))
    : [];

  try {
    let response = await openai.responses.create({
      model: MODEL,
      instructions,
      input: [
        ...safeHistory,
        { role: "user", content: message.trim() },
      ],
      tools,
    });

    // Resolve function calls and return their results to the model.
    let turn = 0;
    while (turn < 5) {
      const functionCalls = response.output.filter(
        (item) => item.type === "function_call"
      );
      if (functionCalls.length === 0) break;

      const toolOutputs = await Promise.all(
        functionCalls.map(async (call) => ({
          type: "function_call_output",
          call_id: call.call_id,
          output: JSON.stringify(await executeFunction(call)),
        }))
      );

      response = await openai.responses.create({
        model: MODEL,
        instructions,
        previous_response_id: response.id,
        input: toolOutputs,
        tools,
      });
      turn += 1;
    }

    const reply = response.output_text?.trim();
    if (!reply) {
      return res.status(502).json({
        code: "empty_ai_response",
        error: "The AI service returned an empty response. Please try again.",
      });
    }

    return res.status(200).json({ reply });
  } catch (error) {
    const publicError = getPublicAIError(error);
    const requestId = error?.request_id || error?.requestID || error?.headers?.["x-request-id"];

    // Do not log the API key or request headers.
    console.error("MemberClub AI request failed:", {
      status: error?.status,
      code: error?.code,
      type: error?.type,
      message: error?.message,
      requestId,
    });

    return res.status(publicError.status).json({
      error: publicError.message,
      code: publicError.code,
      ...(requestId ? { requestId } : {}),
    });
  }
});

app.listen(PORT, () => {
  console.log("--------------------------------");
  console.log("MemberClub AI Backend Started");
  console.log(`Backend: http://localhost:${PORT}`);
  console.log(`Model: ${MODEL}`);
  console.log("API key: configured (value hidden)");
  console.log("--------------------------------");
});
