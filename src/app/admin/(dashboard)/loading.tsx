export default function AdminLoading() {
  return (
    <div className="space-y-8">
      <div>
        <div className="skeleton h-8 w-56" />
        <div className="skeleton mt-2 h-4 w-80 max-w-full" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className="card p-6">
            <div className="skeleton h-11 w-11 rounded-2xl" />
            <div className="skeleton mt-5 h-8 w-16" />
            <div className="skeleton mt-2 h-4 w-24" />
          </div>
        ))}
      </div>
      <div className="card overflow-hidden">
        <div className="skeleton h-14 w-full rounded-none" />
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className="flex items-center gap-4 border-t border-line p-4">
            <div className="skeleton h-12 w-12 rounded-xl" />
            <div className="flex-1 space-y-2">
              <div className="skeleton h-4 w-1/3" />
              <div className="skeleton h-3 w-2/3" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}