import { useMemo, useRef, useState } from 'react'
import { useToast } from '../../context/useToast'
import type { FunderDraft } from '../../types/models'
import {
  funderTemplateCsv,
  parseCsv,
  parseFunderRows,
  type FunderImportResult,
} from '../../utils/funderImport'
import { formatCompactCurrency } from '../../utils/insights'
import { Icon } from '../Icon'

type Props = {
  existingNames: string[]
  onImport: (drafts: FunderDraft[]) => void
}

export function FunderImport({ existingNames, onImport }: Props) {
  const { notify } = useToast()
  const inputRef = useRef<HTMLInputElement>(null)
  const [fileName, setFileName] = useState('')
  const [table, setTable] = useState<unknown[][] | null>(null)
  const [reading, setReading] = useState(false)
  const [readError, setReadError] = useState('')
  const [dragging, setDragging] = useState(false)

  const result: FunderImportResult | null = useMemo(
    () => (table ? parseFunderRows(table, existingNames) : null),
    [existingNames, table],
  )
  const ready = result?.rows.filter((row) => row.errors.length === 0 && !row.duplicate) ?? []
  const duplicates = result?.rows.filter((row) => row.duplicate) ?? []
  const invalid = result?.rows.filter((row) => row.errors.length > 0) ?? []

  const reset = () => {
    setTable(null)
    setFileName('')
    setReadError('')
    if (inputRef.current) inputRef.current.value = ''
  }

  const readFile = async (file: File) => {
    setReading(true)
    setReadError('')
    setTable(null)
    setFileName(file.name)
    try {
      if (/\.csv$/i.test(file.name)) {
        setTable(parseCsv(await file.text()))
      } else if (/\.xlsx$/i.test(file.name)) {
        const { readSheet } = await import('read-excel-file/browser')
        setTable((await readSheet(file, { worker: false })) as unknown[][])
      } else if (/\.xls$/i.test(file.name)) {
        setReadError(
          'Older .xls files are not supported. Open the file in Excel and choose Save As → Excel Workbook (.xlsx), then upload it again.',
        )
      } else {
        setReadError('Please upload an Excel (.xlsx) or CSV file.')
      }
    } catch {
      setReadError(
        'This file could not be read. Make sure it is a valid .xlsx or .csv file that is not password protected.',
      )
    } finally {
      setReading(false)
    }
  }

  const downloadTemplate = () => {
    const url = URL.createObjectURL(
      new Blob([funderTemplateCsv()], { type: 'text/csv;charset=utf-8' }),
    )
    const link = document.createElement('a')
    link.href = url
    link.download = 'funders-import-template.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  const runImport = () => {
    onImport(ready.map((row) => row.draft))
    notify({
      message: `Imported ${ready.length} funder${ready.length === 1 ? '' : 's'} into the directory`,
    })
    reset()
  }

  return (
    <section className="card funder-import" aria-label="Import funders from Excel">
      <div className="card-heading">
        <div>
          <h2>Import funders from Excel</h2>
          <p>Upload a list of funders and they are added to the directory in one go.</p>
        </div>
        <button type="button" className="secondary-button" onClick={downloadTemplate}>
          Download template
        </button>
      </div>

      <ol className="import-steps">
        <li>Download the template, or use your own file with a heading row.</li>
        <li>
          Only <strong>Funder name</strong> is required. Other columns are matched by
          their headings (category, country, website, contact, email, phone,
          instruments, minimum/maximum funding, sectors and so on).
        </li>
        <li>Upload an .xlsx or .csv file, check the preview, then import.</li>
      </ol>

      <label
        className={`import-drop ${dragging ? 'dragging' : ''}`}
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault()
          setDragging(false)
          const file = event.dataTransfer.files[0]
          if (file) void readFile(file)
        }}
      >
        <Icon name="plus" size={22} />
        <strong>{fileName || 'Choose an Excel or CSV file, or drop it here'}</strong>
        <small>.xlsx or .csv</small>
        <input
          ref={inputRef}
          type="file"
          aria-label="Funders file"
          accept=".xlsx,.csv"
          onChange={(event) => {
            const file = event.target.files?.[0]
            if (file) void readFile(file)
          }}
        />
      </label>

      {reading && <p className="import-note">Reading file…</p>}
      {readError && (
        <div className="weight-warning" role="alert">
          {readError}
        </div>
      )}
      {result?.fatal && (
        <div className="weight-warning" role="alert">
          {result.fatal}
          {result.detectedColumns.length > 0 &&
            ` Columns found: ${result.detectedColumns.join(', ')}.`}
        </div>
      )}

      {result && !result.fatal && (
        <>
          <div className="import-summary" role="status">
            <span className="ok">{ready.length} ready to import</span>
            <span className="warn">{duplicates.length} already in directory (skipped)</span>
            <span className="bad">{invalid.length} with errors (skipped)</span>
          </div>
          <div className="import-table-wrap">
            <table className="import-table">
              <thead>
                <tr>
                  <th>Row</th>
                  <th>Funder</th>
                  <th>Category</th>
                  <th>Instruments</th>
                  <th>Funding range</th>
                  <th>Check</th>
                </tr>
              </thead>
              <tbody>
                {result.rows.map((row) => {
                  const state =
                    row.errors.length > 0
                      ? 'bad'
                      : row.duplicate
                        ? 'warn'
                        : row.warnings.length > 0
                          ? 'note'
                          : 'ok'
                  return (
                    <tr key={row.line} className={`import-row ${state}`}>
                      <td>{row.line}</td>
                      <td>
                        <strong>{row.draft.name || '—'}</strong>
                      </td>
                      <td>{row.draft.category}</td>
                      <td>{row.draft.financingInstruments.join(', ')}</td>
                      <td>
                        {row.draft.maximumFunding === 0 && row.draft.minimumFunding === 0
                          ? 'Not specified'
                          : `${formatCompactCurrency(row.draft.minimumFunding)} – ${formatCompactCurrency(row.draft.maximumFunding)}`}
                      </td>
                      <td>
                        {row.errors.length > 0 && row.errors.join('; ')}
                        {row.errors.length === 0 && row.duplicate && 'Already in the directory'}
                        {row.errors.length === 0 && !row.duplicate && row.warnings.length > 0 && row.warnings.join('; ')}
                        {row.errors.length === 0 && !row.duplicate && row.warnings.length === 0 && 'Ready'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div className="modal-actions import-actions">
            <button type="button" className="secondary-button" onClick={reset}>
              Clear
            </button>
            <button
              type="button"
              className="primary-button"
              disabled={ready.length === 0}
              onClick={runImport}
            >
              Import {ready.length} funder{ready.length === 1 ? '' : 's'}
            </button>
          </div>
        </>
      )}
    </section>
  )
}
