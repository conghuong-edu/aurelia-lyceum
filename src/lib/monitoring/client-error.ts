import { redactPiiNd13 } from '@/modules/ai-orchestrator';

export interface ClientErrorPayload {
  message: string;
  digest?: string;
  pathname?: string;
  timestamp: string;
}

export function sanitizeClientErrorPayload(input: {
  message: string;
  digest?: string;
  pathname?: string;
}): ClientErrorPayload {
  const scrubbedMessage = redactPiiNd13(input.message.slice(0, 500)).text;
  const scrubbedPath = (input.pathname || '/').slice(0, 200);
  return {
    message: scrubbedMessage,
    digest: input.digest?.slice(0, 80),
    pathname: scrubbedPath,
    timestamp: new Date().toISOString(),
  };
}
