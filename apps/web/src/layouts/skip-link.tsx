const CLASS =
  'sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-2 focus:rounded-md focus:bg-card focus:p-3';

export function SkipLink() {
  return (
    <a href="#contenu" className={CLASS}>
      Aller au contenu
    </a>
  );
}
