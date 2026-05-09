import { Metadata, ResolvingMetadata } from 'next';
import { fetchMovieById, getMoviePoster } from '@/lib/api';
import MovieClient from './MovieClient';

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export async function generateMetadata(
  { params }: Props,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const id = (await params).id;
  const movie = await fetchMovieById(id);

  if (!movie) {
    return {
      title: 'Kino topilmadi | CinemaUZ',
    };
  }

  const previousImages = (await parent).openGraph?.images || [];
  const poster = getMoviePoster(movie.id);

  return {
    title: `${movie.title} (${movie.year}) | CinemaUZ`,
    description: movie.description || `${movie.title} kinosini CinemaUZ platformasida yuqori sifatda tomosha qiling.`,
    openGraph: {
      title: movie.title,
      description: movie.description,
      images: [poster, ...previousImages],
      type: 'video.movie',
    },
    twitter: {
      card: 'summary_large_image',
      title: movie.title,
      description: movie.description,
      images: [poster],
    },
  };
}

export default async function Page({ params }: Props) {
  const id = (await params).id;
  const movie = await fetchMovieById(id);

  return <MovieClient initialMovie={movie} id={id} />;
}
