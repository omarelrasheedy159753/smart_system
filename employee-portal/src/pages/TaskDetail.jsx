import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import EmployeeLayout from '../layouts/EmployeeLayout'
import { apiRequest } from '../api/client'
import { STATUSES, formatDate, formatWindow, issueCode } from '../utils/taskFormat'
import IssuePhotos from '../components/IssuePhotos'
import IssueLocationMap from '../components/IssueLocationMap'

const API = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '')

const MAX_PHOTOS = 5
const MAX_BYTES = 10 * 1024 * 1024
const evidenceUrl = (task) => (image) => `${API}/employee/tasks/${task.task_id}/evidence/${image.image_id}`

// Photos picked for the "done" report, with previews the employee can remove
function EvidencePicker({ files, setFiles, setError }) {
  const [previews, setPreviews] = useState([])
  useEffect(() => {
    const urls = files.map((file) => URL.createObjectURL(file))
    setPreviews(urls)
    return () => urls.forEach((url) => URL.revokeObjectURL(url))
  }, [files])
  function add(event) {
    const picked = [...event.target.files]
    event.target.value = ''
    const bad = picked.find((file) => !['image/jpeg', 'image/png', 'image/webp'].includes(file.type))
    if (bad) return setError(`"${bad.name}" is not a JPG, PNG or WEBP photo.`)
    const big = picked.find((file) => file.size > MAX_BYTES)
    if (big) return setError(`"${big.name}" is larger than 10 MB.`)
    if (files.length + picked.length > MAX_PHOTOS) return setError(`You can attach up to ${MAX_PHOTOS} photos.`)
    setError('')
    setFiles([...files, ...picked])
  }
  return <div className="space-y-2">
    <p className="text-xs font-semibold text-slate-700">Photos of the finished work <span className="font-normal text-slate-400">(required, up to {MAX_PHOTOS})</span></p>
    <ul className="grid grid-cols-3 sm:grid-cols-5 gap-2">
      {previews.map((url, i) => <li key={url} className="relative">
        <img src={url} alt={`Selected photo ${i + 1}`} className="w-full h-20 object-cover rounded-lg border border-slate-200" />
        <button type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))} aria-label={`Remove photo ${i + 1}`} className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 text-white text-xs leading-5">×</button>
      </li>)}
      {files.length < MAX_PHOTOS && <li><label className="flex flex-col items-center justify-center h-20 rounded-lg border-2 border-dashed border-slate-300 text-slate-500 text-[11px] cursor-pointer hover:border-blue-400 hover:text-blue-600">
        <span className="text-lg leading-none">+</span>Add photo
        <input type="file" accept="image/jpeg,image/png,image/webp" capture="environment" multiple onChange={add} className="sr-only" />
      </label></li>}
    </ul>
  </div>
}

function WorkForm({ task, onSaved }) {
  const [note, setNote] = useState(task.employee_note || '')
  const [finishing, setFinishing] = useState(false)
  const [files, setFiles] = useState([])
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')

  async function run(kind, request) {
    if (busy) return
    setBusy(kind); setError('')
    try { const result = await request(); onSaved(result.task) }
    catch (err) { setError(err.message) }
    finally { setBusy('') }
  }
  // Keeps the current status (or starts the task) and saves the notes
  const update = (kind, status) => run(kind, () => apiRequest(`/tasks/${task.task_id}/status`, { method: 'PATCH', body: JSON.stringify({ status, employee_note: note }) }))
  function complete() {
    if (!files.length) return setError('Add at least one photo of the finished work.')
    const body = new FormData()
    files.forEach((file) => body.append('photos', file))
    body.append('employee_note', note)
    run('done', () => apiRequest(`/tasks/${task.task_id}/complete`, { method: 'POST', body }))
  }

  if (task.status === 'cancelled') return <p className="text-sm text-slate-500">This task was cancelled by your provider.</p>
  if (task.status === 'completed') return <div className="space-y-4">
    <p className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold">✓ Done{task.completed_at ? ` · ${formatDate(task.completed_at)}` : ''}</p>
    {task.employee_note && <div><p className="text-xs text-slate-400 mb-1">Your notes</p><p className="text-sm text-slate-700 whitespace-pre-wrap">{task.employee_note}</p></div>}
    <div><p className="text-xs text-slate-400 mb-2">Photos sent to your provider</p><IssuePhotos images={task.evidence || []} urlFor={evidenceUrl(task)} alt="Photo of the finished work" /></div>
  </div>

  const started = task.status !== 'todo'
  const current = finishing ? 'done' : started ? 'in_progress' : 'todo'
  function choose(option) {
    setError('')
    if (option === 'in_progress') { setFinishing(false); if (!started) update('start', 'in_progress') }
    if (option === 'done') setFinishing(true)
  }
  const options = [
    { value: 'todo', label: 'Assigned', on: 'bg-slate-700 text-white border-slate-700', disabled: started },
    { value: 'in_progress', label: busy === 'start' ? 'Starting...' : 'In progress', on: 'bg-amber-500 text-white border-amber-500' },
    { value: 'done', label: 'Done', on: 'bg-emerald-600 text-white border-emerald-600', disabled: !started },
  ]
  return <div className="space-y-5">
    <div>
      <p className="text-xs font-semibold text-slate-700 mb-2">Status</p>
      <div role="radiogroup" aria-label="Task status" className="grid grid-cols-3 gap-2">
        {options.map((o) => <button key={o.value} type="button" role="radio" aria-checked={current === o.value}
          disabled={!!busy || o.disabled} onClick={() => choose(o.value)}
          title={o.value === 'done' && !started ? 'Start the task first' : undefined}
          className={`px-3 py-2.5 rounded-lg border text-xs font-semibold transition-colors disabled:cursor-not-allowed ${current === o.value ? o.on : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400 disabled:opacity-40 disabled:hover:border-slate-200'}`}>
          {o.label}
        </button>)}
      </div>
      {!started && <p className="text-[11px] text-slate-400 mt-2">Choose “In progress” when you start working on this task.</p>}
    </div>
    <label className="block text-xs font-semibold text-slate-700">{finishing ? 'What was done? (optional)' : 'Work notes'}<textarea maxLength={4000} rows={4} value={note} onChange={(e) => setNote(e.target.value)} className="w-full border border-slate-200 rounded-lg p-3 mt-2 text-sm font-normal" placeholder="Record the work done or anything your provider needs to know" /></label>
    {finishing && <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-3">
      <EvidencePicker files={files} setFiles={setFiles} setError={setError} />
      <p className="text-[11px] text-slate-500">These photos and your notes are sent to your provider as proof the work is finished.</p>
    </div>}
    {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
    <div className="flex flex-wrap gap-3">
      {finishing
        ? <button disabled={!!busy || !files.length} onClick={complete} className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold disabled:opacity-50">{busy === 'done' ? 'Sending...' : 'Send to provider'}</button>
        : started && <button disabled={!!busy} onClick={() => update('notes', task.status)} className="px-4 py-2 border border-slate-200 rounded-lg text-xs disabled:opacity-50">{busy === 'notes' ? 'Saving...' : 'Save notes'}</button>}
    </div>
  </div>
}

export default function TaskDetail(){
  const {id}=useParams()
  const [loaded,setLoaded]=useState(null)
  const [version,setVersion]=useState(0)
  const key=`${id}:${version}`
  const task=loaded?.key===key?loaded.task:null
  const error=loaded?.key===key?loaded.error:''
  useEffect(()=>{let cancelled=false;apiRequest(`/tasks/${id}`).then((data)=>{if(!cancelled)setLoaded({key,task:data.task})}).catch((err)=>{if(!cancelled)setLoaded({key,error:err.message})});return()=>{cancelled=true}},[id,key])
  return <EmployeeLayout breadcrumb="Workspace / Task details"><div className="space-y-5"><div className="flex justify-between"><Link to="/tasks" className="text-xs text-blue-600">← My tasks</Link><button onClick={()=>setVersion((value)=>value+1)} className="text-xs text-slate-500">Refresh</button></div>{error&&<p role="alert" className="p-4 bg-rose-50 text-rose-700 rounded-lg text-sm">{error}</p>}{!task&&!error&&<p className="text-sm text-slate-500">Loading task...</p>}{task&&<><div><p className="text-xs text-slate-400">TSK-{task.task_id}{task.booking_id?` · Booking BK-${task.booking_id}`:''}{task.issue_id?` · ${issueCode(task.issue_id)}`:''}</p><h1 className="text-2xl font-bold text-slate-900 mt-2">{task.title}</h1><p className="text-xs text-blue-600 mt-2">{STATUSES[task.status]}</p></div><div className="grid grid-cols-1 lg:grid-cols-2 gap-5"><div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"><div><h2 className="text-sm font-semibold text-slate-900">Work details</h2><p className="text-sm text-slate-600 whitespace-pre-wrap mt-2">{task.description||'No additional details.'}</p></div><dl className="text-sm space-y-4">{[...(task.start_at&&task.end_at?[['Scheduled (Cairo)',formatWindow(task.start_at,task.end_at)]]:[['Due (Cairo)',formatDate(task.due_at)]]),['Priority',task.priority],...(task.booking_id?[['Citizen',task.citizen_name],['Service address',task.location],['Appointment (Cairo)',formatDate(task.appointment_time)]]:[]),...(task.issue_id?[['Issue',`${issueCode(task.issue_id)} · ${task.issue_type==='home'?'Home':'City'} issue · ${task.issue_category}`],['Reported by',task.citizen_name],['Location',task.latitude!=null?<a key="map" href={`https://www.openstreetmap.org/?mlat=${task.latitude}&mlon=${task.longitude}#map=17/${task.latitude}/${task.longitude}`} target="_blank" rel="noreferrer" className="text-blue-600 underline">{task.location}</a>:task.location]]:[])].map(([label,value])=><div key={label}><dt className="text-xs text-slate-400 mb-1">{label}</dt><dd className="text-slate-800">{value}</dd></div>)}</dl>{task.issue_id&&<><div className="pt-4 border-t border-slate-100 space-y-2"><h2 className="text-sm font-semibold text-slate-900">Map</h2><IssueLocationMap latitude={task.latitude} longitude={task.longitude}/></div><div className="pt-4 border-t border-slate-100 space-y-2"><h2 className="text-sm font-semibold text-slate-900">Photos from the citizen</h2><IssuePhotos images={task.images||[]} urlFor={(image)=>`${API}/employee/tasks/${task.task_id}/images/${image.image_id}`}/></div></>}</div><div className="bg-white border border-slate-200 rounded-xl p-6"><h2 className="text-sm font-semibold text-slate-900 mb-4">Update your work</h2><WorkForm key={`${task.task_id}:${task.updated_at}`} task={task} onSaved={(saved)=>setLoaded({key,task:saved})}/></div></div></>}</div></EmployeeLayout>
}
