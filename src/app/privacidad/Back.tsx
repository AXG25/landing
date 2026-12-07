"use client";

/** Goes back to where the visitor was on the page; someone who arrived straight here goes to the home page. */
export default function Back({ className }: { className?: string }) {
  return (
    <a
      href="/"
      className={className}
      onClick={(e) => {
        if (history.length > 1 && document.referrer.startsWith(location.origin)) {
          e.preventDefault();
          history.back();
        }
      }}
    >
      ← Volver
    </a>
  );
}
