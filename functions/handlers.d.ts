export function handleAiSupportRequest(params: {
  body: Record<string, unknown>;
  authUser: { uid: string } | null;
  apiKey?: string;
  fetchImpl?: typeof fetch;
}): Promise<{ status: number; payload: { reply?: string; safetyNotice?: boolean; error?: string } }>;

export function handleContactRequest(params: {
  body: Record<string, unknown>;
  authUser: { uid: string } | null;
  db: {
    collection: (name: string) => {
      doc: (id: string) => {
        set: (data: Record<string, unknown>) => Promise<void>;
      };
    };
  };
}): Promise<{ status: number; payload: { ok?: boolean; id?: string; error?: string } }>;
