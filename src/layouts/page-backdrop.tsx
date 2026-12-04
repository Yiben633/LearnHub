export function PageBackdrop({ quiet = false }: { quiet?: boolean }) {
  return (
    <div
      className={quiet ? 'page-backdrop page-backdrop-quiet' : 'page-backdrop'}
      aria-hidden="true"
    >
      <span className="page-shape page-shape-orb" />
      <span className="page-shape page-shape-ring" />
      <span className="page-shape page-shape-square" />
      <span className="page-shape page-shape-pill" />
    </div>
  );
}
