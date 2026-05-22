/**
 * Curated Node.js examples. Each `program` is fed to the simulator, which
 * generates the animated step trace. Line numbers in ops map 1:1 to the lines
 * of the displayed `code` so the editor can highlight the active line.
 */
import type { Program } from '../lib/simulator'

export interface Example {
  id: string
  title: string
  level: string
  blurb: string
  interview: string
  code: string
  program: Program
}

export const examples: Example[] = [
  {
    id: 'sync-timeout-promise',
    title: 'Sync, macrotask & microtask',
    level: 'Fundamentals',
    blurb:
      'The canonical question. Synchronous code runs first, then the microtask queue (Promises), then macrotasks (timers). The output order is 1, 2, 3, 4 — not source order.',
    interview:
      'Key line for an interviewer: “The call stack must be empty before the event loop pulls anything from a queue, and microtasks always drain before the next macrotask.”',
    code: `console.log('1: sync start')

setTimeout(() => {
  console.log('4: timeout callback')
}, 0)

Promise.resolve().then(() => {
  console.log('3: promise callback')
})

console.log('2: sync end')`,
    program: {
      mainLabel: 'main module',
      mainLine: 1,
      ops: [
        { type: 'log', value: '1: sync start', line: 1 },
        { type: 'setTimeout', delay: 0, label: 'timeout callback', line: 3, bodyLine: 3, body: [{ type: 'log', value: '4: timeout callback', line: 4 }] },
        { type: 'microtask', via: 'Promise.resolve().then', label: 'promise callback', line: 7, bodyLine: 7, body: [{ type: 'log', value: '3: promise callback', line: 8 }] },
        { type: 'log', value: '2: sync end', line: 11 },
      ],
    },
  },

  {
    id: 'nexttick-vs-promise',
    title: 'process.nextTick vs Promise',
    level: 'Node-specific',
    blurb:
      'Both are "microtasks", but Node keeps two separate queues. The nextTick queue is drained completely before the Promise microtask queue — and both run before any timer.',
    interview:
      'nextTick is NOT part of the event loop or libuv; it is a Node construct that runs after the current operation, with higher priority than Promise jobs. Overusing it can starve the loop (I/O never gets a turn).',
    code: `console.log('start')

setTimeout(() => console.log('timeout'), 0)

Promise.resolve().then(() => {
  console.log('promise')
})

process.nextTick(() => {
  console.log('nextTick')
})

console.log('end')`,
    program: {
      mainLabel: 'main module',
      mainLine: 1,
      ops: [
        { type: 'log', value: 'start', line: 1 },
        { type: 'setTimeout', delay: 0, label: 'timeout', line: 3, bodyLine: 3, body: [{ type: 'log', value: 'timeout', line: 3 }] },
        { type: 'microtask', via: 'Promise.then', label: 'promise', line: 5, bodyLine: 5, body: [{ type: 'log', value: 'promise', line: 6 }] },
        { type: 'nextTick', label: 'nextTick', line: 9, bodyLine: 9, body: [{ type: 'log', value: 'nextTick', line: 10 }] },
        { type: 'log', value: 'end', line: 13 },
      ],
    },
  },

  {
    id: 'timeout-vs-immediate-top',
    title: 'setTimeout(0) vs setImmediate (top level)',
    level: 'Gotcha',
    blurb:
      'At the top level of a module the order is NOT guaranteed — it depends on how fast the process starts relative to the timer threshold. This sim shows the common case (timeout first), but you should answer "non-deterministic" in an interview.',
    interview:
      'The honest answer: at module scope the order is non-deterministic because the 0ms timer may or may not have elapsed by the time the timers phase is first reached. Compare this with the I/O example, where the order becomes deterministic.',
    code: `setTimeout(() => {
  console.log('timeout')
}, 0)

setImmediate(() => {
  console.log('immediate')
})`,
    program: {
      mainLabel: 'main module',
      mainLine: 1,
      ops: [
        { type: 'setTimeout', delay: 0, label: 'timeout', line: 1, bodyLine: 1, body: [{ type: 'log', value: 'timeout', line: 2 }] },
        { type: 'setImmediate', label: 'immediate', line: 5, bodyLine: 5, body: [{ type: 'log', value: 'immediate', line: 6 }] },
      ],
    },
  },

  {
    id: 'immediate-vs-timeout-io',
    title: 'setImmediate vs setTimeout inside I/O',
    level: 'Gotcha',
    blurb:
      'Inside an I/O callback (the poll phase), setImmediate ALWAYS wins. After the poll callback, the very next phase is check — so the immediate runs this turn, while the timer waits for the next turn.',
    interview:
      'This is the deterministic counterpart to the previous example. The libuv phase order — poll → check → (next turn) timers — is what guarantees setImmediate before setTimeout when scheduled from within I/O.',
    code: `const fs = require('fs')

fs.readFile(__filename, () => {
  setTimeout(() => {
    console.log('timeout')
  }, 0)
  setImmediate(() => {
    console.log('immediate')
  })
})`,
    program: {
      mainLabel: 'main module',
      mainLine: 1,
      ops: [
        {
          type: 'readFile',
          label: 'readFile callback',
          line: 3,
          bodyLine: 3,
          body: [
            { type: 'setTimeout', delay: 0, label: 'timeout', line: 4, bodyLine: 4, body: [{ type: 'log', value: 'timeout', line: 5 }] },
            { type: 'setImmediate', label: 'immediate', line: 7, bodyLine: 7, body: [{ type: 'log', value: 'immediate', line: 8 }] },
          ],
        },
      ],
    },
  },

  {
    id: 'async-await',
    title: 'async / await is just microtasks',
    level: 'Fundamentals',
    blurb:
      'await desugars to .then(). Everything before the first await runs synchronously; everything after it is scheduled as a microtask (the function "continuation"). Output order: 1, 2, 3.',
    interview:
      'Senior framing: "await does not block the thread — it suspends the async function and registers the remainder as a microtask continuation, then returns control to the caller." That is why "2: after main() call" prints before "3: after await".',
    code: `async function main() {
  console.log('1: before await')
  await null
  console.log('3: after await')
}

main()
console.log('2: after main() call')`,
    program: {
      mainLabel: 'main module',
      mainLine: 7,
      ops: [
        { type: 'log', value: '1: before await', line: 2 },
        { type: 'microtask', via: 'await continuation', label: 'main() continuation (after await)', line: 3, bodyLine: 3, body: [{ type: 'log', value: '3: after await', line: 4 }] },
        { type: 'log', value: '2: after main() call', line: 8 },
      ],
    },
  },

  {
    id: 'mixed-queues',
    title: 'All queues at once',
    level: 'Advanced',
    blurb:
      'Timers, immediate, Promises, and nextTick interleaved. Watch how callbacks scheduled FROM inside a microtask jump the line — a nextTick queued inside a Promise runs before the next pending Promise.',
    interview:
      'The "explain the exact output" stress test. The rule that resolves it: drain the WHOLE nextTick queue, then drain the WHOLE Promise queue (V8 runs every job, including ones queued mid-drain, before Node re-checks nextTick). That is why "promise in nextTick" prints before "nextTick in promise". Macrotasks only resume once both queues are empty.',
    code: `console.log('start')

setTimeout(() => console.log('timeout'), 0)
setImmediate(() => console.log('immediate'))

Promise.resolve().then(() => {
  console.log('promise 1')
  process.nextTick(() =>
    console.log('nextTick in promise'))
})

process.nextTick(() => {
  console.log('nextTick 1')
  Promise.resolve().then(() =>
    console.log('promise in nextTick'))
})

console.log('end')`,
    program: {
      mainLabel: 'main module',
      mainLine: 1,
      ops: [
        { type: 'log', value: 'start', line: 1 },
        { type: 'setTimeout', delay: 0, label: 'timeout', line: 3, bodyLine: 3, body: [{ type: 'log', value: 'timeout', line: 3 }] },
        { type: 'setImmediate', label: 'immediate', line: 4, bodyLine: 4, body: [{ type: 'log', value: 'immediate', line: 4 }] },
        {
          type: 'microtask', via: 'Promise.then', label: 'promise 1', line: 6, bodyLine: 6,
          body: [
            { type: 'log', value: 'promise 1', line: 7 },
            { type: 'nextTick', label: 'nextTick in promise', line: 8, bodyLine: 8, body: [{ type: 'log', value: 'nextTick in promise', line: 9 }] },
          ],
        },
        {
          type: 'nextTick', label: 'nextTick 1', line: 12, bodyLine: 12,
          body: [
            { type: 'log', value: 'nextTick 1', line: 13 },
            { type: 'microtask', via: 'Promise.then', label: 'promise in nextTick', line: 14, bodyLine: 14, body: [{ type: 'log', value: 'promise in nextTick', line: 15 }] },
          ],
        },
        { type: 'log', value: 'end', line: 18 },
      ],
    },
  },
]
