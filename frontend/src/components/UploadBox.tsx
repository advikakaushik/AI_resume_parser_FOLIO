import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSession } from '../context/SessionContext'
import { ApiError, uploadResume } from '../services/api'

export default function UploadBox() {
  const [isDragging, setIsDragging] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const { setSession } = useSession()
  const navigate = useNavigate()

  const handleFile = async (file: File | undefined) => {
    if (!file) return
    if (file.type !== 'application/pdf') {
      setError('That file isn’t a PDF. Please choose a PDF résumé.')
      return
    }
    setError(null)
    setIsProcessing(true)
    try {
      const { session_id, profile } = await uploadResume(file)
      setSession(session_id, profile)
      navigate('/portfolio')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong while reading the résumé.')
    } finally {
      setIsProcessing(false)
    }
  }

  const open = () => !isProcessing && inputRef.current?.click()

  return (
    <div className="w-full">
      <div
        role="button"
        tabIndex={0}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && open()}
        onDragOver={(e) => {
          e.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setIsDragging(false)
          handleFile(e.dataTransfer.files[0])
        }}
        onClick={open}
        className={`group relative flex aspect-[4/3] cursor-pointer flex-col justify-between border bg-white/60 p-8 transition-colors duration-300 ${
          isDragging ? 'border-ink bg-white' : 'border-rule hover:border-ink-2/40 hover:bg-white'
        } ${isProcessing ? 'cursor-wait' : ''}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />

        <div className="flex items-start justify-between">
          <span className="eyebrow">{isProcessing ? 'Reading' : 'Your résumé'}</span>
          <span className="font-serif text-sm italic text-muted">.pdf</span>
        </div>

        {isProcessing ? (
          <div>
            <p className="font-serif text-2xl text-ink">Reading your résumé…</p>
            <p className="mt-2 text-sm text-muted">Pulling out sections and building the profile.</p>
            <div className="mt-6 h-px w-full overflow-hidden bg-rule">
              <div className="h-full w-1/3 animate-[progress_1.6s_ease-in-out_infinite] bg-ink" />
            </div>
          </div>
        ) : (
          <div>
            <p className="font-serif text-2xl text-ink">
              {isDragging ? 'Release to upload' : 'Drop a PDF here'}
            </p>
            <p className="mt-2 text-sm text-muted">
              or{' '}
              <span className="text-ink underline decoration-rule underline-offset-4 transition-colors group-hover:decoration-ink">
                browse your files
              </span>
            </p>
          </div>
        )}
      </div>

      {error && <p className="mt-4 text-sm text-accent">{error}</p>}

      <style>{`@keyframes progress { 0% { transform: translateX(-100%) } 100% { transform: translateX(300%) } }`}</style>
    </div>
  )
}
