// Tailwind runs through webpack: Turbopack starts a helper process on a port, which GoDaddy Node.js hosting blocks.
export default { plugins: { "@tailwindcss/postcss": {} } };
