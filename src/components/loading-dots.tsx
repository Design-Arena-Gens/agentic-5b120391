export function LoadingDots() {
  return (
    <span className="inline-flex items-center gap-1 text-sm font-medium text-blue-500">
      <span className="h-2 w-2 animate-bounce rounded-full bg-current [animation-delay:-0.2s]" />
      <span className="h-2 w-2 animate-bounce rounded-full bg-current [animation-delay:-0.1s]" />
      <span className="h-2 w-2 animate-bounce rounded-full bg-current" />
    </span>
  );
}
