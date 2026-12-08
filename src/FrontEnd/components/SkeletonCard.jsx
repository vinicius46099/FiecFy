function SkeletonCard() {
  return (
    <div className="bg-zinc-800/40 rounded-lg p-4 animate-pulse">
      <div className="aspect-square rounded-md bg-zinc-700 mb-4" />
      <div className="h-4 w-3/4 bg-zinc-700 rounded mb-2" />
      <div className="h-3 w-1/2 bg-zinc-700 rounded" />
    </div>
  )
}

export default SkeletonCard
