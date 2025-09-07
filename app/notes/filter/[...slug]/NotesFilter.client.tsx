// 'use client';

// import css from './NoteDetailsClient.module.css';

// import { useQuery } from '@tanstack/react-query';
// import { useParams } from 'next/navigation';
// import { fetchNotes } from '../../../../lib/api';
// import type { Tag } from '../../../../types/note';

// // import NoteError from './error';
// // import Loading from '../../loading';

// interface NotesFilterProps {
//   filter?: string[] | undefined;
// }

// export default function NotesFilter({ filter }: NotesFilterProps) {
//   const {
//     data: note,
//     isLoading,
//     error,
//   } = useQuery({
//     queryKey: ['note', slug],
//     queryFn: () => fetchNotes(slug),
//     refetchOnMount: false,
//   });

//   //   if (isLoading) return <Loading />;
//   //   if (error) return <NoteError error={error} />;

//   return (
//     <div className={css.container}>
//       {note && (
//         <div className={css.item}>
//           <div className={css.header}>
//             <h2>{note?.title}</h2>
//           </div>
//           <p className={css.content}>{note?.content}</p>
//           <p className={css.date}>{note?.createdAt}</p>
//         </div>
//       )}
//     </div>
//   );
// }

'use client';

import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { useState } from 'react';
import { useDebouncedCallback } from 'use-debounce';

import SearchBox from '../../../../components/SearchBox/SearchBox';
import Modal from '../../../../components/Modal/Modal';
import NoteForm from '../../../../components/NoteForm/NoteForm';
import Pagination from '../../../../components/Pagination/Pagination';
import css from './NotesClient.module.css';

import { fetchNotes } from '../../../../lib/api';
import NoteList from '../../../../components/NoteList/NoteList';
import type { NoteResponse } from '../../../../lib/api';
import type { Tag } from '../../../../types/note';
// import Error from './error';
// import Loading from '../loading';

interface NotesFilterProps {
  filter?: string[] | undefined;
}

export default function NotesFilterClient({ filter }: NotesFilterProps) {
  const [search, setSearch] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const [modalOpen, setModalOpen] = useState(false);

  const tag: Tag | undefined =
    !filter || filter[0] === 'All' ? undefined : (filter[0] as Tag);

  const perPage = 12;

  const handleSearch = useDebouncedCallback((value: string) => {
    setPage(1);
    setSearch(value);
  }, 500);

  function handleClick() {
    setModalOpen(true);
  }

  function handleClose() {
    setModalOpen(false);
  }

  const query = filter?.includes('All')
    ? { search, page, perPage }
    : { search, page, perPage, tag: tag };

  const { data, isLoading, error } = useQuery<NoteResponse>({
    queryKey: ['notes', search, page, perPage, tag],
    queryFn: () => fetchNotes(query),
    refetchOnWindowFocus: false,
    placeholderData: keepPreviousData,
    refetchOnMount: false,
  });

  //   if (isLoading) return <Loading />;
  //   if (error) return <Error error={error} />;

  return (
    <div className={css.app}>
      <header className={css.toolbar}>
        <SearchBox onSearch={handleSearch} />

        {data && data?.totalPages > 1 && (
          <Pagination
            totalPages={data.totalPages}
            onPageChange={selected => setPage(selected + 1)}
            currentPage={page}
          />
        )}

        <button className={css.button} onClick={handleClick}>
          Create note +
        </button>
      </header>

      {data?.notes && <NoteList notes={data.notes} />}
      {modalOpen && (
        <Modal onClose={handleClose}>
          <NoteForm onClose={handleClose} />
        </Modal>
      )}
    </div>
  );
}
