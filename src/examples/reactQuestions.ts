/**
 * "Predict the output" React interview questions. These are hand-authored
 * (React's runtime can't be cheaply simulated like the event loop), and every
 * output reflects React 18 behavior in a typical dev build unless noted.
 */

export interface ReactQuestion {
  id: string
  title: string
  topic: string
  code: string
  output: string[]
  answer: string
  why: string
  fix: string
  takeaway: string
}

export const reactQuestions: ReactQuestion[] = [
  {
    id: 'stale-batched-state',
    title: 'Three setCount(count + 1) in a row',
    topic: 'State batching',
    code: `function Counter() {
  const [count, setCount] = useState(0)

  function handleClick() {
    setCount(count + 1)
    setCount(count + 1)
    setCount(count + 1)
  }

  console.log('render, count =', count)
  return <button onClick={handleClick}>{count}</button>
}`,
    output: ['render, count = 0', '// click', 'render, count = 1'],
    answer: 'After one click, count is 1 — not 3.',
    why:
      'During this render `count` is a constant 0 (it is a captured value, not a live variable). All three calls compute 0 + 1 = 1. React batches the three updates into one re-render with the final value 1.',
    fix:
      'Use the updater form: setCount(c => c + 1) three times → React applies each to the latest queued value → 3.',
    takeaway:
      'State is a snapshot per render. Reading `count` gives this render’s value; pass a function when the next value depends on the previous.',
  },

  {
    id: 'render-vs-effects-order',
    title: 'render vs layout effect vs passive effect',
    topic: 'Effect timing',
    code: `function Component() {
  console.log('1: render')

  useLayoutEffect(() => {
    console.log('2: layout effect')
  })

  useEffect(() => {
    console.log('3: passive effect')
  })

  return <div>hi</div>
}`,
    output: ['1: render', '2: layout effect', '3: passive effect'],
    answer: 'render → useLayoutEffect → useEffect.',
    why:
      'React renders (builds the virtual DOM), commits to the real DOM, then runs useLayoutEffect SYNCHRONOUSLY before the browser paints. useEffect (passive) runs asynchronously AFTER paint.',
    fix:
      'Use useLayoutEffect only when you must read/measure layout before paint (e.g. tooltip positioning); otherwise prefer useEffect to avoid blocking paint.',
    takeaway:
      'Layout effects run before paint and can block it; passive effects run after paint.',
  },

  {
    id: 'mount-order-parent-child',
    title: 'Effect order: parent vs child',
    topic: 'Effect timing',
    code: `function Parent() {
  console.log('Parent render')
  useEffect(() => console.log('Parent effect'))
  return <Child />
}

function Child() {
  console.log('Child render')
  useEffect(() => console.log('Child effect'))
  return null
}`,
    output: ['Parent render', 'Child render', 'Child effect', 'Parent effect'],
    answer: 'Renders top-down, but effects fire bottom-up (child before parent).',
    why:
      'React renders parent first to know what children to render. Effects run after the whole tree commits, and React flushes them depth-first from the bottom — children are fully set up before their parent’s effect runs.',
    fix: 'Rely on this when a parent effect depends on children having mounted (e.g. measuring child DOM).',
    takeaway: 'Render is top-down; effect (and cleanup on the way in) is bottom-up.',
  },

  {
    id: 'strictmode-double-effect',
    title: 'StrictMode in development',
    topic: 'StrictMode',
    code: `// App is wrapped in <React.StrictMode> (React 18, dev build)
function Widget() {
  useEffect(() => {
    console.log('mount')
    return () => console.log('cleanup')
  }, [])

  return null
}`,
    output: ['mount', 'cleanup', 'mount'],
    answer: 'In dev StrictMode the effect runs, is cleaned up, then runs again.',
    why:
      'React 18 intentionally double-invokes mount effects in development to surface effects that are not cleanup-safe. In production it runs once: just "mount".',
    fix:
      'Make effects idempotent and always return a proper cleanup. If you see a bug only in StrictMode, the effect has a missing/incorrect cleanup — that is the lesson, not a React bug.',
    takeaway: 'Dev StrictMode = mount→cleanup→mount. Production = mount. Write effects that survive remounting.',
  },

  {
    id: 'stale-closure-interval',
    title: 'setInterval logging state',
    topic: 'Stale closures',
    code: `function Timer() {
  const [count, setCount] = useState(0)

  useEffect(() => {
    setInterval(() => console.log(count), 1000)
  }, [])

  return (
    <button onClick={() => setCount(count + 1)}>
      {count}
    </button>
  )
}`,
    output: ['0', '0', '0', '// ...forever, even after clicking'],
    answer: 'It logs 0 every second regardless of how many times you click.',
    why:
      'The effect runs once (empty deps). The interval closure captured `count` from the first render = 0. Re-renders create new `count` values, but the running closure still points at the old one.',
    fix:
      'Read the latest value via the updater: setCount(c => { console.log(c); return c }), or store it in a ref, or add count to deps and reset the interval.',
    takeaway: 'Closures freeze the values from the render that created them. Empty-deps effects are the classic trap.',
  },

  {
    id: 'setstate-not-immediate',
    title: 'console.log right after setState',
    topic: 'State snapshot',
    code: `function Counter() {
  const [count, setCount] = useState(0)

  function handleClick() {
    setCount(count + 1)
    console.log('count is now', count)
  }

  return <button onClick={handleClick}>{count}</button>
}`,
    output: ['// click', 'count is now 0'],
    answer: 'Logs 0 — the OLD value — even though we just called setCount.',
    why:
      'setState does not mutate the `count` variable. It schedules a re-render; `count` only takes the new value in the NEXT render. The log runs in the current render’s scope, where count is still 0.',
    fix: 'If you need the next value now, compute it yourself: const next = count + 1; setCount(next); console.log(next).',
    takeaway: 'setState is asynchronous with respect to the current function — the variable does not change mid-handler.',
  },

  {
    id: 'automatic-batching-18',
    title: 'setState inside setTimeout (React 17 vs 18)',
    topic: 'Automatic batching',
    code: `function App() {
  const [a, setA] = useState(0)
  const [b, setB] = useState(0)

  console.log('render')

  function handleClick() {
    setTimeout(() => {
      setA(x => x + 1)
      setB(x => x + 1)
    }, 0)
  }

  return <button onClick={handleClick}>go</button>
}`,
    output: ['render', '// click', 'render   // React 18: ONE re-render', '// React 17 would log render TWICE here'],
    answer: 'React 18 batches both updates → one re-render. React 17 did not batch inside timeouts → two re-renders.',
    why:
      'Before 18, React only batched updates inside React event handlers. React 18’s automatic batching extends this to timeouts, promises, and native handlers, so unrelated setState calls in the same tick collapse into one render.',
    fix: 'If you ever NEED a synchronous render between updates (rare), wrap one in flushSync.',
    takeaway: 'React 18 batches state updates everywhere, not just in event handlers — fewer renders by default.',
  },

  {
    id: 'key-remount',
    title: 'Changing a key',
    topic: 'Reconciliation',
    code: `function Profile({ userId }) {
  return <Avatar key={userId} userId={userId} />
}

function Avatar({ userId }) {
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    console.log('mount', userId)
    return () => console.log('unmount', userId)
  }, [])
  return null
}
// userId goes 1 -> 2`,
    output: ['mount 1', '// userId changes to 2', 'unmount 1', 'mount 2'],
    answer: 'Changing the key unmounts the old instance and mounts a fresh one — local state resets.',
    why:
      'React identifies an element by its position AND key. A new key is treated as a different element, so React tears down the old fiber (running cleanup) and builds a new one with fresh state.',
    fix: 'Use this on purpose to reset component state when an identity changes (e.g. switching the selected user). Avoid unstable keys (like array index or Math.random) that remount unintentionally.',
    takeaway: 'Same key = update in place; different key = unmount + remount (state lost).',
  },
]
