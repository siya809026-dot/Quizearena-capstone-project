// Accepts one or more allowed frontend origins from CLIENT_URL.
// Example: CLIENT_URL=https://quizearena.vercel.app,http://localhost:5173
// Trailing slashes are removed automatically so a stray "/" never breaks CORS.
// Read lazily (inside the function) so dotenv has already loaded the .env file.
const clean = (url) => url.trim().replace(/\/+$/, "");

export const corsOrigin = (origin, callback) => {
  // Allow non-browser requests (curl, health checks) that send no Origin header
  if (!origin) return callback(null, true);

  const allowedOrigins = (process.env.CLIENT_URL || "")
    .split(",")
    .map(clean)
    .filter(Boolean);

  if (allowedOrigins.includes(clean(origin))) {
    return callback(null, true);
  }

  return callback(new Error(`CORS blocked for origin: ${origin}`));
};
