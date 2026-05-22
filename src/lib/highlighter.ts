import { createHighlighterCore, type HighlighterCore } from 'shiki/core'
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript'
import js from 'shiki/langs/javascript.mjs'
import theme from 'shiki/themes/github-dark-default.mjs'

export const THEME = 'github-dark-default'

// Fine-grained build: bundle ONLY the JavaScript grammar + one theme, and use
// the pure-JS regex engine so we avoid shipping the Oniguruma wasm. Keeps the
// highlighter tiny instead of pulling in every language Shiki ships.
let _promise: Promise<HighlighterCore> | null = null
export function getHighlighter(): Promise<HighlighterCore> {
  if (!_promise) {
    _promise = createHighlighterCore({
      themes: [theme],
      langs: [js],
      engine: createJavaScriptRegexEngine(),
    })
  }
  return _promise
}
