import ts from 'typescript'
import { readFileSync, writeFileSync } from 'node:fs'

const source = readFileSync(new URL('./src/client.jsx', import.meta.url), 'utf8')
const result = ts.transpileModule(source, {
  fileName: 'client.jsx',
  reportDiagnostics: true,
  compilerOptions: {
    jsx: ts.JsxEmit.React,
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.None,
    removeComments: false,
  },
})
if (result.diagnostics && result.diagnostics.length > 0) {
  const message = result.diagnostics
    .map((d) => ts.flattenDiagnosticMessageText ? ts.flattenDiagnosticMessageText(d.messageText, '\n') : String(d.messageText))
    .join('\n')
  throw new Error('TypeScript transpile diagnostics:\n' + message)
}
if (!result.outputText.includes('window.__ModuleLoader__.load(')) {
  throw new Error('Built output is missing the module registration wrapper')
}
if (!result.outputText.includes("require('react')")) {
  throw new Error('Built output is missing the React factory require')
}
writeFileSync(new URL('./client.js', import.meta.url), result.outputText)
console.log('Built client.js (' + result.outputText.length + ' chars)')
