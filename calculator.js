export const NO_ANSWER = 'The service does not answer. Try again.';
export const BAD_ANSWER = 'The answer of the service is not readable. Try again.';

const failure = (message) => ({ failed: true, text: `Error: ${message}` });

export async function readAnswer(response) {
  if (response.status === 502) return failure(NO_ANSWER);
  let body;
  try {
    body = await response.json();
  } catch {
    return failure(BAD_ANSWER);
  }
  if (response.ok && typeof body?.result === 'number') {
    return { failed: false, text: `Result: ${body.result}` };
  }
  if (typeof body?.error === 'string') return failure(body.error);
  return failure(BAD_ANSWER);
}

export async function addNumbers(a, b, request = fetch) {
  try {
    return await readAnswer(await request(`/api/sum?${new URLSearchParams({ a, b })}`));
  } catch {
    return failure(NO_ANSWER);
  }
}

// textContent keeps text from the service as text. Do not use innerHTML here.
export function show(element, { failed, text }) {
  element.textContent = text;
  element.classList.toggle('failed', failed);
}
