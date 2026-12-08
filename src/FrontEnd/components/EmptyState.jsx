import { MusicIcon } from './Icons'

function EmptyState({ title, description, children }) {
  return (
    <div className="flex flex-col items-center text-center gap-3 py-16">
      <MusicIcon className="w-14 h-14 text-zinc-600" />
      <h3 className="text-xl font-bold">{title}</h3>
      {description && <p className="text-zinc-400 max-w-md">{description}</p>}
      {children && <div className="mt-2">{children}</div>}
    </div>
  )
}

export default EmptyState
