import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-mesh flex items-center justify-center px-6">
      <div className="text-center max-w-md">
        <p className="eyebrow justify-center">404</p>
        <h1 className="heading-lg mt-3">We can't find that page.</h1>
        <p className="text-ink-600 mt-3">
          Looks like this page took a wrong turn. Let's head back to the home page.
        </p>
        <Link to="/" className="btn-primary mt-8 inline-flex">
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </Link>
      </div>
    </div>
  );
}
