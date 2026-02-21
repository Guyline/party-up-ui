import React from 'react';
import { User } from '../_models/user';
import { redirect } from 'next/navigation';
import { Owner } from '../_models/user/owner';
import Pagination from '../ui/pagination';
import { FilterOperator } from '../../services/clients/api';

export default async function Page(
  props: {
    searchParams?: Promise<{
      page?: string;
    }>
  }
) {
  const searchParams = await props.searchParams;
  const currentPage = Number(searchParams?.page) || 1;

  const currentUser = await User.current();
  if (!currentUser) {
    redirect('/login');
  }

  const association = await currentUser.copies();
  const { results, totalCount } = await association.fetch({
    page: currentPage,
    filter: {
      "ownerships.owner_id": {
        [FilterOperator.Equal]: currentUser.id,
      },
      holder_id: {
        [FilterOperator.NotEqual]: currentUser.id,
      }
    }
  });
  const totalPages = totalCount;

  return (
    <div>
      <h1>Copies Page</h1>
      {
        [...results].map(([_, copy]) => {
          return (
            <li key={copy.id}>{copy.playableName} ({copy.versionName})</li>
          )
        })
      }
      <div className="mt-5 flex w-full justify-center">
        <Pagination totalPages={totalPages} />
      </div>
    </div>

  );
}
