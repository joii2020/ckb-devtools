import { useEffect, useMemo, useRef, useState } from 'react'
import Editor from '@monaco-editor/react'
import * as jsonMap from 'json-source-map'
import type { TxDoc, Transaction } from './types'

export default function App() {
  const editorRef = useRef<any>(null)
  const monacoRef = useRef<any>(null)
  const [jsonText, setJsonText] = useState<string>(
    JSON.stringify(
      {
        mock_info: { inputs: [], cell_deps: [], header_deps: [], extensions: [] },
        tx: {
          version: '0x0',
          cell_deps: [],
          header_deps: [],
          inputs: [
            { since: '0x0', previous_output: { tx_hash: '0x' + 'a'.repeat(64), index: '0x0' } },
          ],
          outputs: [
            { capacity: '0x1f4', lock: { code_hash: '0x' + 'c'.repeat(64), hash_type: 'type', args: '0x' }, type: null },
          ],
          outputs_data: ['0x'],
          witnesses: ['0x'],
        },
      },
      null,
      2
    )
  )
  const [ptrs, setPtrs] = useState<any>({})
  const [lastDecorations, setLastDecorations] = useState<string[]>([])
  const [parseErr, setParseErr] = useState<string>('')

  const onMount = (editor: any, m: any) => {
    editorRef.current = editor
    monacoRef.current = m
    editor.updateOptions({ minimap: { enabled: false }, automaticLayout: true, tabSize: 2 })
  }

  useEffect(() => {
    try {
      const res = jsonMap.parse(jsonText, undefined, true) as any
      setPtrs(res.pointers || {})
      setParseErr('')
    } catch (e: any) {
      setParseErr(e?.message || 'JSON 解析失败')
      setPtrs({})
    }
  }, [jsonText])

  const doc = useMemo(() => {
    try {
      return JSON.parse(jsonText) as TxDoc
    } catch {
      return null
    }
  }, [jsonText])

  const highlight = (pointer: string) => {
    const e = editorRef.current
    const m = monacoRef.current
    const node = ptrs[pointer]?.value
    if (!e || !m || !node) return
    const line = Math.max(1, node.line || 1) + 1
    const decos = e.deltaDecorations(
      lastDecorations,
      [{ range: new m.Range(line, 1, line, 1), options: { isWholeLine: true, inlineClassName: 'monaco-highlight' } }]
    )
    setLastDecorations(decos)
    e.revealLineInCenter(line)
  }

  const setDoc = (updater: (d: TxDoc) => void) => {
    try {
      const d = JSON.parse(jsonText) as TxDoc
      updater(d)
      setJsonText(JSON.stringify(d, null, 2))
    } catch { }
  }

  const TxSummary = ({ tx }: { tx: Transaction }) => (
    <div className="section">
      <h3>Inputs ({tx.inputs.length})</h3>
      <div className="cards">
        {tx.inputs.map((inp, i) => (
          <div key={i} className="card" onClick={() => highlight(`/tx/inputs/${i}`)}>
            <div className="kv"><b>since:</b> {inp.since}</div>
            <div className="kv"><b>prev.tx:</b> {inp.previous_output?.tx_hash}</div>
            <div className="kv"><b>index:</b> {inp.previous_output?.index}</div>
          </div>
        ))}
      </div>

      <h3>Outputs ({tx.outputs.length})</h3>
      <div className="cards">
        {tx.outputs.map((o, i) => (
          <div key={i} className="card" onClick={() => highlight(`/tx/outputs/${i}`)}>
            <div className="kv"><b>capacity:</b> {o.capacity}</div>
            <div className="kv"><b>lock.args:</b> {o.lock.args}</div>
            <div style={{ marginTop: 8 }}>
              <input className="input" value={o.capacity}
                onChange={(e) => setDoc(d => { d.tx.outputs[i].capacity = e.target.value as any })}
                onClick={(ev) => ev.stopPropagation()} />
            </div>
          </div>
        ))}
      </div>

      <h3>Witnesses ({tx.witnesses.length})</h3>
      <div className="cards">
        {tx.witnesses.map((w, i) => (
          <div key={i} className="card" onClick={() => highlight(`/tx/witnesses/${i}`)}>
            <div className="kv"><b>witness[{i}]:</b> {w}</div>
          </div>
        ))}
      </div>
    </div>
  )

  return (
    <div className="app">
      <div className="left">
        <div className="toolbar">
          <button className="btn" onClick={() => setJsonText(JSON.stringify(JSON.parse(jsonText), null, 2))}>格式化</button>
        </div>
        <div className="editor">
          <Editor height="100%" defaultLanguage="json" value={jsonText}
            onMount={onMount} onChange={(v) => setJsonText(v || '')} />
        </div>
        {parseErr && <div className="err">{parseErr}</div>}
      </div>

      <div className="right">
        {doc?.tx ? <TxSummary tx={doc.tx} /> : <div className="section">在左侧粘贴完整交易 JSON</div>}
      </div>
    </div>
  )
}
