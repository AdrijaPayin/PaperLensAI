import { useState } from 'react'
import {
  BookOpen, Loader, Download, RotateCcw, Eye, EyeOff, Sparkles,
  Plus, Trash2, FileText, Layers, Lightbulb, Search, AlertTriangle,
  Copy, Check, GraduationCap, ListChecks, Microscope, Link2
} from 'lucide-react'
import styles from './App.module.css'

const EXAMPLE_PAPERS = [
  {
    title: 'Deep Learning-Based Fault Detection in Induction Motors Using Vibration Signals (2021)',
    text: `This paper proposes a CNN-based approach for fault detection in three-phase induction motors using vibration signal data. The authors collected vibration data from a test rig under four conditions: healthy, bearing fault, rotor imbalance, and stator winding fault. A 1D-CNN model was trained on time-domain vibration signals achieving 97.3% classification accuracy. The dataset consisted of 4800 samples collected at 12kHz sampling rate. The paper compares the CNN approach against traditional SVM and Random Forest classifiers using hand-crafted features (RMS, kurtosis, crest factor), showing CNN outperforms by ~5%. Limitations noted include: testing only on a single motor size (3HP), no evaluation under varying load conditions, and no real-time deployment testing. The authors suggest future work on transfer learning across motor sizes.`
  },
  {
    title: 'A Hybrid LSTM-Attention Model for Predictive Maintenance of Industrial Pumps (2022)',
    text: `This study presents a hybrid LSTM-Attention neural network for predicting remaining useful life (RUL) of centrifugal pumps in industrial settings. Using the NASA pump degradation dataset combined with a custom dataset from a chemical plant, the model achieves an RMSE of 8.2 hours in RUL prediction, outperforming standalone LSTM (RMSE 12.4) and standard attention models. The attention mechanism helps identify which sensor channels (vibration, temperature, flow rate) contribute most to degradation prediction at different stages. The paper notes limitations: the model requires at least 200 hours of historical data per pump before reliable predictions, computational cost is high for real-time deployment on edge devices, and the custom dataset is from a single plant limiting generalizability. Future work suggested includes model compression for edge deployment and multi-plant validation.`
  },
  {
    title: 'IoT-Enabled Real-Time Condition Monitoring System for Rotating Machinery (2023)',
    text: `This paper describes the design and implementation of a low-cost IoT-based condition monitoring system for rotating machinery (motors, pumps, fans) using ESP32 microcontrollers, MEMS accelerometers, and MQTT protocol for cloud data transmission. The system was deployed on 12 machines in a manufacturing facility over 6 months. Anomaly detection uses a simple threshold-based approach on FFT-derived features (dominant frequency, amplitude). The paper reports 89% detection accuracy for bearing faults but notes higher false positive rates (15%) during normal startup transients. Limitations include: no machine learning model used (purely threshold-based), system was not tested on machines larger than 10HP, and network reliability issues caused data gaps during the trial. The authors recommend integrating ML-based anomaly detection (referencing CNN/LSTM approaches) as future work and improving edge preprocessing to reduce data transmission load.`
  }
]

const FIELDS = [
  'General Engineering', 'Electrical / Electronics', 'Mechanical', 'Computer Science / AI',
  'Civil / Structural', 'Chemical', 'Robotics & Automation', 'Other'
]

const TABS = [
  { id: 'summaries', label: 'Paper Summaries', icon: FileText },
  { id: 'comparison', label: 'Comparison', icon: Layers },
  { id: 'gaps', label: 'Research Gaps', icon: Search },
  { id: 'ideas', label: 'Thesis / Project Ideas', icon: Lightbulb },
]

function CopyBtn({ text }) {
  const [copied, setCopied] = useState(false)
  return (
    <button className={styles.copyBtn} onClick={() => {
      navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    }}>
      {copied ? <Check size={11} /> : <Copy size={11} />}
      {copied ? 'Copied' : 'Copy'}
    </button>
  )
}

function PaperInput({ paper, index, onChange, onRemove, removable }) {
  return (
    <div className={styles.paperCard}>
      <div className={styles.paperCardHeader}>
        <span className={styles.paperNum}>Paper {index + 1}</span>
        {removable && (
          <button className={styles.removeBtn} onClick={onRemove}><Trash2 size={13} /></button>
        )}
      </div>
      <input
        className={styles.paperTitle}
        placeholder="Paper title (with year, if known)"
        value={paper.title}
        onChange={e => onChange({ ...paper, title: e.target.value })}
      />
      <textarea
        className={styles.paperText}
        placeholder="Paste the abstract, or key sections (methodology, results, limitations)..."
        rows={6}
        value={paper.text}
        onChange={e => onChange({ ...paper, text: e.target.value })}
      />
    </div>
  )
}

export default function App() {
  const [apiKey, setApiKey] = useState(localStorage.getItem('sl_key') || '')
  const [showKey, setShowKey] = useState(false)
  const [field, setField] = useState('General Engineering')
  const [papers, setPapers] = useState([
    { title: '', text: '' },
    { title: '', text: '' },
  ])
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('summaries')
  const [result, setResult] = useState(null)
  const [errorMsg, setErrorMsg] = useState('')

  const saveKey = k => { setApiKey(k); localStorage.setItem('sl_key', k) }

  const addPaper = () => setPapers(p => [...p, { title: '', text: '' }])
  const updatePaper = (i, data) => setPapers(p => p.map((x, idx) => idx === i ? data : x))
  const removePaper = (i) => setPapers(p => p.filter((_, idx) => idx !== i))

  const loadExample = () => {
    setPapers(EXAMPLE_PAPERS.map(p => ({ ...p })))
    setField('Electrical / Electronics')
  }

  const reset = () => {
    setPapers([{ title: '', text: '' }, { title: '', text: '' }])
    setResult(null)
    setErrorMsg('')
  }

  const validPapers = papers.filter(p => p.text.trim())

  const generate = async () => {
    if (!apiKey) { setErrorMsg('Please enter your Claude API key.'); return }
    if (validPapers.length < 2) { setErrorMsg('Please add at least 2 papers with content to compare.'); return }
    setErrorMsg('')
    setLoading(true)
    setResult(null)

    const papersText = validPapers.map((p, i) =>
      `### Paper ${i + 1}: ${p.title || '(untitled)'}\n${p.text.trim()}`
    ).join('\n\n')

    const systemPrompt = `You are ScholarLens AI, an expert research assistant helping engineering students review literature, compare papers, and identify research gaps for thesis or project topics.

Research field context: ${field}

Respond with ONLY valid JSON (no markdown fences, no preamble) matching exactly this schema:

{
  "papers": [
    {
      "title": "paper title as given or inferred",
      "objective": "1-2 sentence statement of the paper's main objective/research question",
      "methodology": "1-2 sentences describing the approach/method used",
      "keyFindings": "2-3 sentences on the main results/findings",
      "limitations": "1-2 sentences on stated or apparent limitations"
    }
  ],
  "comparison": {
    "commonThemes": ["list of 3-5 themes, methods, or findings shared across multiple papers"],
    "differences": [
      {"aspect": "an aspect being compared, e.g. 'Dataset size' or 'Model architecture'", "details": "how the papers differ on this aspect, referencing paper numbers"}
    ]
  },
  "researchGaps": [
    {
      "gap": "concise statement of an identified research gap",
      "explanation": "why this is a gap — what's missing or unaddressed across the reviewed papers",
      "relatedPapers": "which paper(s) (by number/title) this gap relates to"
    }
  ],
  "projectIdeas": [
    {
      "title": "concise project/thesis title",
      "description": "2-3 sentence description of the proposed work",
      "difficulty": "Beginner | Intermediate | Advanced",
      "addressesGap": "which research gap (from above) this idea addresses"
    }
  ]
}

Provide one entry in "papers" per input paper (in the same order). Identify 4-6 "differences" entries, 3-5 "researchGaps", and 4-6 "projectIdeas" ranging across difficulty levels, suitable for undergraduate or early postgraduate engineering students in the ${field} field.`

    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 4000,
          system: systemPrompt,
          messages: [{ role: 'user', content: `Papers to analyze:\n\n${papersText}` }],
        }),
      })
      const data = await res.json()
      if (data.error) throw new Error(data.error.message)
      let text = data.content[0].text.trim()
      text = text.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '')
      const parsed = JSON.parse(text)
      setResult(parsed)
      setActiveTab('summaries')
    } catch (err) {
      setErrorMsg('Error: ' + err.message + ' — try regenerating.')
    }
    setLoading(false)
  }

  const exportReport = () => {
    if (!result) return
    let md = `# Literature Review Report\n\n**Field:** ${field}\n**Papers analyzed:** ${result.papers.length}\n\n`

    md += `## Paper Summaries\n\n`
    result.papers.forEach((p, i) => {
      md += `### ${i + 1}. ${p.title}\n\n`
      md += `- **Objective:** ${p.objective}\n`
      md += `- **Methodology:** ${p.methodology}\n`
      md += `- **Key Findings:** ${p.keyFindings}\n`
      md += `- **Limitations:** ${p.limitations}\n\n`
    })

    md += `## Comparison\n\n### Common Themes\n\n`
    result.comparison.commonThemes.forEach(t => { md += `- ${t}\n` })
    md += `\n### Key Differences\n\n`
    result.comparison.differences.forEach(d => { md += `- **${d.aspect}**: ${d.details}\n` })

    md += `\n## Research Gaps\n\n`
    result.researchGaps.forEach((g, i) => {
      md += `${i + 1}. **${g.gap}**\n   - ${g.explanation}\n   - *Related to:* ${g.relatedPapers}\n\n`
    })

    md += `## Suggested Thesis / Project Ideas\n\n`
    result.projectIdeas.forEach((idea, i) => {
      md += `${i + 1}. **${idea.title}** (${idea.difficulty})\n   - ${idea.description}\n   - *Addresses:* ${idea.addressesGap}\n\n`
    })

    const blob = new Blob([md], { type: 'text/markdown' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `literature-review-${Date.now()}.md`
    a.click()
  }

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.logoArea}>
          <div className={styles.logoIcon}><BookOpen size={18} /></div>
          <span className={styles.logoText}>Scholar<span className={styles.logoAccent}>Lens</span> <em>AI</em></span>
          <span className={styles.logoSub}>Summarize · Compare · Find Gaps</span>
        </div>
        <div className={styles.keyArea}>
          <span className={styles.keyLabel}>API KEY</span>
          <input
            type={showKey ? 'text' : 'password'}
            className={styles.keyInput}
            placeholder="sk-ant-..."
            value={apiKey}
            onChange={e => saveKey(e.target.value)}
          />
          <button className={styles.eyeBtn} onClick={() => setShowKey(v => !v)}>
            {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
        </div>
      </header>

      <div className={styles.layout}>
        {/* Input panel */}
        <aside className={styles.inputPanel}>
          <div className={styles.panelHeader}>
            <h2><Microscope size={16} /> Papers to Review</h2>
            <button className={styles.exampleBtn} onClick={loadExample}>
              <Sparkles size={12} /> Load Example
            </button>
          </div>

          <div className={styles.field}>
            <label className={styles.fieldLabel}>Research Field</label>
            <select className={styles.select} value={field} onChange={e => setField(e.target.value)}>
              {FIELDS.map(f => <option key={f}>{f}</option>)}
            </select>
          </div>

          <div className={styles.papersList}>
            {papers.map((p, i) => (
              <PaperInput
                key={i}
                paper={p}
                index={i}
                onChange={data => updatePaper(i, data)}
                onRemove={() => removePaper(i)}
                removable={papers.length > 2}
              />
            ))}
          </div>

          <button className={styles.addPaperBtn} onClick={addPaper}>
            <Plus size={14} /> Add Another Paper
          </button>

          {errorMsg && <div className={styles.errorBox}><AlertTriangle size={13} /> {errorMsg}</div>}

          <div className={styles.btnRow}>
            <button className={styles.generateBtn} onClick={generate} disabled={loading}>
              {loading ? <Loader size={15} className={styles.spin} /> : <Sparkles size={15} />}
              {loading ? 'Analyzing Papers...' : 'Summarize & Find Gaps'}
            </button>
            <button className={styles.iconBtn} onClick={reset} title="Reset"><RotateCcw size={15} /></button>
          </div>

          <p className={styles.hint}>
            Tip: Paste abstracts, or full text sections (objective, methodology, results, limitations). Works best with 2-6 papers in the same domain.
          </p>
        </aside>

        {/* Results panel */}
        <main className={styles.resultsPanel}>
          {!result && !loading && (
            <div className={styles.emptyState}>
              <GraduationCap size={48} color="var(--border2)" />
              <h3>No review generated yet</h3>
              <p>Add at least 2 papers on the left, then click <strong>Summarize & Find Gaps</strong> to get:</p>
              <ul>
                <li><FileText size={13} /> Structured summary of each paper</li>
                <li><Layers size={13} /> Cross-paper comparison of themes & methods</li>
                <li><Search size={13} /> Identified research gaps</li>
                <li><Lightbulb size={13} /> Thesis / project ideas addressing those gaps</li>
              </ul>
            </div>
          )}

          {loading && (
            <div className={styles.emptyState}>
              <Loader size={40} className={styles.spin} color="var(--maroon)" />
              <h3>Reading through your papers...</h3>
              <p>Claude is summarizing each paper, comparing findings, and identifying gaps in the literature.</p>
            </div>
          )}

          {result && (
            <>
              <div className={styles.summaryBar}>
                <div>
                  <div className={styles.reviewTitle}>Literature Review — {field}</div>
                  <p>{result.papers.length} papers analyzed · {result.researchGaps.length} gaps identified · {result.projectIdeas.length} project ideas generated</p>
                </div>
                <button className={styles.exportBtn} onClick={exportReport}>
                  <Download size={14} /> Export Report (.md)
                </button>
              </div>

              <div className={styles.tabs}>
                {TABS.map(t => {
                  const Icon = t.icon
                  return (
                    <button key={t.id}
                      className={`${styles.tab} ${activeTab === t.id ? styles.tabActive : ''}`}
                      onClick={() => setActiveTab(t.id)}>
                      <Icon size={14} /> {t.label}
                    </button>
                  )
                })}
              </div>

              <div className={styles.tabContent}>
                {activeTab === 'summaries' && (
                  <div className={styles.summaryList}>
                    {result.papers.map((p, i) => (
                      <div key={i} className={styles.summaryCard}>
                        <div className={styles.summaryCardHeader}>
                          <span className={styles.paperBadge}>P{i + 1}</span>
                          <h4>{p.title}</h4>
                        </div>
                        <div className={styles.summaryRow}>
                          <span className={styles.summaryLabel}>Objective</span>
                          <p>{p.objective}</p>
                        </div>
                        <div className={styles.summaryRow}>
                          <span className={styles.summaryLabel}>Methodology</span>
                          <p>{p.methodology}</p>
                        </div>
                        <div className={styles.summaryRow}>
                          <span className={styles.summaryLabel}>Key Findings</span>
                          <p>{p.keyFindings}</p>
                        </div>
                        <div className={styles.summaryRow}>
                          <span className={styles.summaryLabel}>Limitations</span>
                          <p>{p.limitations}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'comparison' && (
                  <div className={styles.comparisonSection}>
                    <h4 className={styles.subHeading}><ListChecks size={14} /> Common Themes Across Papers</h4>
                    <div className={styles.themeList}>
                      {result.comparison.commonThemes.map((t, i) => (
                        <div key={i} className={styles.themeChip}>{t}</div>
                      ))}
                    </div>

                    <h4 className={styles.subHeading} style={{ marginTop: 20 }}><Layers size={14} /> Key Differences</h4>
                    <div className={styles.tableWrap}>
                      <table className={styles.table}>
                        <thead><tr><th>Aspect</th><th>Details</th></tr></thead>
                        <tbody>
                          {result.comparison.differences.map((d, i) => (
                            <tr key={i}>
                              <td className={styles.aspectCell}>{d.aspect}</td>
                              <td>{d.details}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {activeTab === 'gaps' && (
                  <div className={styles.gapsList}>
                    {result.researchGaps.map((g, i) => (
                      <div key={i} className={styles.gapCard}>
                        <div className={styles.gapHeader}>
                          <Search size={14} />
                          <h4>{g.gap}</h4>
                        </div>
                        <p>{g.explanation}</p>
                        <div className={styles.relatedTag}>
                          <Link2 size={11} /> {g.relatedPapers}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'ideas' && (
                  <div className={styles.ideasList}>
                    {result.projectIdeas.map((idea, i) => (
                      <div key={i} className={styles.ideaCard}>
                        <div className={styles.ideaHeader}>
                          <h4>{idea.title}</h4>
                          <span className={`${styles.diffBadge} ${styles['diff' + idea.difficulty]}`}>
                            {idea.difficulty}
                          </span>
                        </div>
                        <p>{idea.description}</p>
                        <div className={styles.ideaGap}>
                          <Lightbulb size={11} /> Addresses: {idea.addressesGap}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  )
}
