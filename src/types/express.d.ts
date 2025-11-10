import { AuthObject } from '@clerk/clerk-sdk-node'; // or define your own type

declare global {
  namespace Express {
    interface Request {
      auth?: AuthObject & {
        userId: string;
        sessionId?: string;
        orgId?: string | null;
        claims?: Record<string, any>;
      };
    }
  }
}
