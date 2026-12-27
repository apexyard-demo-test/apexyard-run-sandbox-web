import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addNumbers, show, BAD_ANSWER, NO_ANSWER } from './calculator.js';

const answers = (body, status = 200) => async () => new Response(body, { status });

test('shows a good answer', async () => {
  let asked;
  const answer = await addNumbers('2', '3&x', async (path) => {
    asked = path;
    return new Response('{"result":5}');
  });
  assert.equal(asked, '/api/sum?a=2&b=3%26x');
  assert.deepEqual(answer, { failed: false, text: 'Result: 5' });
});

test('shows the error of the service', async () => {
  const answer = await addNumbers('x', '1', answers('{"error":"a and b must be numbers"}', 400));
  assert.deepEqual(answer, { failed: true, text: 'Error: a and b must be numbers' });
});

test('handles an answer that is not JSON or has no result', async () => {
  for (const body of ['<html>oops</html>', 'null', '{"result":"5"}']) {
    const answer = await addNumbers('1', '1', answers(body));
    assert.deepEqual(answer, { failed: true, text: `Error: ${BAD_ANSWER}` });
  }
});

test('says that the service does not answer', async () => {
  const offline = async () => {
    throw new TypeError('fetch failed');
  };
  for (const request of [offline, answers('any text', 502)]) {
    const answer = await addNumbers('1', '1', request);
    assert.deepEqual(answer, { failed: true, text: `Error: ${NO_ANSWER}` });
  }
});

test('shows hostile text as text', async () => {
  const hostile = '<img src=x onerror="alert(1)">';
  const element = { textContent: '', classList: { toggle() {} } };
  show(element, await addNumbers('1', '1', answers(JSON.stringify({ error: hostile }), 400)));
  assert.equal(element.textContent, `Error: ${hostile}`);
  assert.equal('innerHTML' in element, false);
});
