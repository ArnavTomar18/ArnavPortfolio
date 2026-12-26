import axios from "axios";

// ✅ Correct base URL (no trailing slash)
const API_URL =
  import.meta.env.VITE_API_URL || "https://arnavtomar.site/";

const api = axios.create({
  baseURL: API_URL,
  timeout: 60000,
  headers: {
    "Content-Type": "application/json",
  },
});

// ------------------------
// RESPONSE INTERCEPTOR
// ------------------------

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === "ECONNABORTED") {
      throw new Error("Request timed out. Try again.");
    }

    if (!error.response) {
      throw new Error("Server not reachable. Check connection.");
    }

    if (error.response.status === 429) {
      throw new Error("Too many requests. Slow down.");
    }

    if (error.response.status === 503) {
      throw new Error("AI service unavailable. Try again later.");
    }

    const message =
      error.response?.data?.detail ||
      "Something went wrong.";

    throw new Error(message);
  }
);

// ------------------------
// CHAT API
// ------------------------

export const sendMessage = async (message, sessionId) => {
  const response = await api.post("/chat", {
    message,
    session_id: sessionId,
  });

  return response.data; // { response, session_id, sources }
};
