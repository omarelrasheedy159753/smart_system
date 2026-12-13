import { useEffect, useRef, useState } from 'react'
import { FileText, X, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react'

// Thumbnails of an issue's files; photos open full size, PDFs open in a new tab.
// `urlFor(image)` returns the logged-in URL of one file.
export default function IssuePhotos({ images = [], urlFor, alt = 'Photo from the citizen' }) {
  const [open, setOpen] = useState(null) // index into photos
  const dialog = useRef(null)
  const photos = images.filter((i) => i.kind === 'image')

  useEffect(() => {
    const el = dialog.current
    if (!el) return
    if (open !== null && !el.open) el.showModal()
    if (open === null && el.open) el.close()
  }, [open])

  if (!images.length) return <p className="text-xs text-slate-400">No photos were attached.</p>
  const step = (d) => setOpen((i) => (i + d + photos.length) % photos.length)

  return (
    <>
      <ul className="grid grid-cols-3 sm:grid-cols-5 gap-2">
        {images.map((image) => (
          <li key={image.image_id}>
            {image.kind === 'image' ? (
              <button type="button" onClick={() => setOpen(photos.indexOf(image))} className="block w-full rounded-lg overflow-hidden border border-slate-200 hover:ring-2 hover:ring-blue-400">
                <img src={urlFor(image)} alt={alt} loading="lazy" className="w-full h-20 object-cover bg-slate-100" />
              </button>
            ) : (
              <a href={urlFor(image)} target="_blank" rel="noreferrer" className="flex flex-col items-center justify-center h-20 rounded-lg border border-slate-200 text-slate-500 hover:border-blue-400 hover:text-blue-600">
                <FileText size={22} /><span className="text-[10px] mt-1 flex items-center gap-1">PDF <ExternalLink size={10} /></span>
              </a>
            )}
          </li>
        ))}
      </ul>
      <dialog ref={dialog} onClose={() => setOpen(null)} onClick={(e) => { if (e.target === dialog.current) setOpen(null) }}
        className="m-auto p-0 bg-transparent backdrop:bg-slate-900/80 max-w-[92vw] max-h-[92vh]">
        {open !== null && photos[open] && (
          <div className="relative">
            <img src={urlFor(photos[open])} alt={`Photo ${open + 1} of ${photos.length}`} className="max-w-[92vw] max-h-[88vh] object-contain rounded-lg" />
            <button type="button" onClick={() => setOpen(null)} aria-label="Close" className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center"><X size={16} /></button>
            {photos.length > 1 && <>
              <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/60 text-white flex items-center justify-center"><ChevronLeft size={18} /></button>
              <button type="button" onClick={() => step(1)} aria-label="Next photo" className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/60 text-white flex items-center justify-center"><ChevronRight size={18} /></button>
              <p className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[11px] text-white bg-black/60 rounded-full px-2.5 py-0.5">{open + 1} / {photos.length}</p>
            </>}
          </div>
        )}
      </dialog>
    </>
  )
}
