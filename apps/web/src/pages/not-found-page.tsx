import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <main className="grid min-h-screen place-items-center px-4 text-center">
      <div>
        <h1 className="text-2xl">Page introuvable</h1>
        <p className="text-muted-foreground mt-1">Cette adresse ne correspond à aucun écran.</p>
        <Link to="/" className="text-primary mt-4 inline-block underline underline-offset-4">
          Retour au tableau de bord
        </Link>
      </div>
    </main>
  );
}
