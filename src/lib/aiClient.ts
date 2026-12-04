export const CLIENT_AI_FALLBACK_MESSAGE =
  'AI guidance is temporarily unavailable. Your saved career journey and verified resources are still accessible. You can continue your progress and try AI assistance again later.';

export interface AiApiResult<T> {
  ok: boolean;
  data?: T;
  errorCode?: string;
  message?: string;
}

export async function postAiEndpoint<TReq, TRes>(
  endpoint: string,
  payload: TReq
): Promise<AiApiResult<TRes>> {
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const json = (await response.json()) as AiApiResult<TRes>;
    if (!response.ok || !json.ok) {
      return {
        ok: false,
        errorCode: json.errorCode || 'AI_UNAVAILABLE',
        message: json.message || CLIENT_AI_FALLBACK_MESSAGE,
      };
    }
    return { ok: true, data: json.data };
  } catch {
    return {
      ok: false,
      errorCode: 'NETWORK_ERROR',
      message: CLIENT_AI_FALLBACK_MESSAGE,
    };
  }
}
