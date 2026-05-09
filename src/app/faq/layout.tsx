import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'FAQ - Ko\'p beriladigan savollar | CinemaUZ',
  description: 'CinemaUZ platformasidan foydalanish bo\'yicha barcha savollaringizga javoblar.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
