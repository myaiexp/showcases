// The DevTools client: replies reach their caller, and a dead browser or tab rejects instead of hanging
import { describe, expect, it } from 'vitest';
import { Cdp, openPage, type Socket } from './cdp.ts';

/** A browser end of the socket: answers each command through `reply`, null for no answer. */
function fakeSocket(reply: (method: string, params: Record<string, unknown>) => object | null) {
  const target = new EventTarget();
  const sent: { id: number; method: string; params: Record<string, unknown>; sessionId?: string }[] = [];
  const receive = (message: object): boolean => target.dispatchEvent(new MessageEvent('message', { data: JSON.stringify(message) }));
  const close = (): boolean => target.dispatchEvent(new Event('close'));
  const socket: Socket = {
    addEventListener: target.addEventListener.bind(target),
    close: () => void close(),
    send(text) {
      const command = JSON.parse(text) as (typeof sent)[number];
      sent.push(command);
      const answer = reply(command.method, command.params);
      if (answer) queueMicrotask(() => receive({ id: command.id, ...answer }));
    },
  };
  return { socket, sent, receive, close };
}

/** A browser with one tab, whose evaluations answer `evaluation`. */
const tab = (evaluation: object | null) =>
  fakeSocket((method) => {
    if (method === 'Target.createTarget') return { result: { targetId: 'T' } };
    if (method === 'Target.attachToTarget') return { result: { sessionId: 'S' } };
    if (method === 'Runtime.evaluate') return evaluation;
    return { result: {} };
  });

describe('Cdp', () => {
  it('gives each command its own reply, whatever order they come in', async () => {
    const { socket, sent, receive } = fakeSocket(() => null);
    const cdp = new Cdp(socket);
    const first = cdp.send('A');
    const second = cdp.send('B', { x: 1 }, 'S');
    receive({ id: sent[1]!.id, result: { n: 2 } });
    receive({ id: sent[0]!.id, result: { n: 1 } });
    expect(await Promise.all([first, second])).toEqual([{ n: 1 }, { n: 2 }]);
    expect(sent[1]).toMatchObject({ method: 'B', params: { x: 1 }, sessionId: 'S' });
  });

  it('rejects a refused command with the browser’s reason', async () => {
    const { socket } = fakeSocket(() => ({ error: { message: 'No target' } }));
    await expect(new Cdp(socket).send('A')).rejects.toThrow(/A: No target/);
  });

  it('rejects what is waiting, and what comes later, once the browser is gone', async () => {
    const { socket, close } = fakeSocket(() => null);
    const cdp = new Cdp(socket);
    const waiting = cdp.send('A');
    close();
    await expect(waiting).rejects.toThrow(/browser went away/);
    await expect(cdp.send('B')).rejects.toThrow(/browser went away/);
  });
});

describe('openPage', () => {
  it('evaluates in its tab and returns the value, awaiting promises', async () => {
    const { socket, sent } = tab({ result: { result: { value: { a: 1 } } } });
    const page = await openPage(new Cdp(socket));
    expect(await page.evaluate('x()')).toEqual({ a: 1 });
    expect(sent.at(-1)).toMatchObject({ sessionId: 'S', params: { expression: 'x()', awaitPromise: true, returnByValue: true } });
  });

  it('rejects when the expression throws', async () => {
    const { socket } = tab({ result: { result: {}, exceptionDetails: { text: 'Uncaught', exception: { description: 'Error: boom' } } } });
    const page = await openPage(new Cdp(socket));
    await expect(page.evaluate('x()')).rejects.toThrow(/boom/);
  });

  it('rejects a navigation the browser could not make', async () => {
    const { socket } = fakeSocket((method) => {
      if (method === 'Page.navigate') return { result: { errorText: 'net::ERR_CONNECTION_REFUSED' } };
      return { result: { targetId: 'T', sessionId: 'S' } };
    });
    const page = await openPage(new Cdp(socket));
    await expect(page.goto('http://localhost:1/')).rejects.toThrow(/ERR_CONNECTION_REFUSED/);
  });

  it('rejects an evaluation whose tab crashes under it, and says the page crashed', async () => {
    const { socket, receive } = tab(null);
    const page = await openPage(new Cdp(socket));
    const stuck = page.evaluate('x()');
    receive({ method: 'Inspector.targetCrashed', sessionId: 'S', params: {} });
    await expect(stuck).rejects.toThrow(/page crashed/);
    expect(page.gone()).toMatch(/page crashed/);
  });

  it('says the browser is gone after it closes', async () => {
    const { socket, close } = tab(null);
    const page = await openPage(new Cdp(socket));
    expect(page.gone()).toBeNull();
    close();
    expect(page.gone()).toMatch(/browser went away/);
  });
});
