import {
  QueryClient,
  HydrationBoundary,
  dehydrate,
} from '@tanstack/react-query';
import { fetchNotes } from '../../../../lib/api';

import type { Tag } from '../../../../types/note';

import NotesFilterClient from './NotesFilter.client';

type Props = {
  params: Promise<{ slug: string[] }>;
};

const NotesByCategory = async ({ params }: Props) => {
  const { slug } = await params;
  console.log(slug);

  const query =
    slug[0] === 'All'
      ? { search: '', page: 1 }
      : { search: '', page: 1, tag: slug[0] as Tag };

  const queryClient = new QueryClient();

  await queryClient.prefetchQuery({
    queryKey: ['note', query],
    queryFn: () => fetchNotes(query),
  });

  // const category = slug[0] === 'all' ? undefined : slug[0];
  return (
    <>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <NotesFilterClient filter={slug} />
      </HydrationBoundary>
    </>
  );
};

export default NotesByCategory;
