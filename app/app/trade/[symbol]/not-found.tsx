export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <h1 className="text-4xl font-bold mb-2">404</h1>
      <p className="text-muted-foreground mb-4">
        The asset you're looking for doesn't exist.
      </p>
      <a
        href="/app/markets"
        className="text-primary hover:underline font-medium"
      >
        Browse markets
      </a>
    </div>
  );
}
