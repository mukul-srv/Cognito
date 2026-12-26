/** A build without a Clerk key is the open public site: no login, same-origin /api functions. */
export const PUBLIC_MODE = !import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
/** Local Vite also runs without login. */
export const DEMO_MODE = import.meta.env.DEV || PUBLIC_MODE;
