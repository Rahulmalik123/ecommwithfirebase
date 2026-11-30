export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white py-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
        <p>© {new Date().getFullYear()} FireStorefront. Built with React, Firestore &amp; Cloud Functions.</p>
        <p>Google Auth · Firestore Security Rules · Atomic Server Orders</p>
      </div>
    </footer>
  );
}
