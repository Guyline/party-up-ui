'use client';

import { usePathname, useSearchParams } from "next/navigation";
import { generatePagination } from "../lib/utils";
import { ReactElement } from "react";
import clsx from "clsx";
import { isNull } from "lodash";
import { ArrowLeftIcon, ArrowRightIcon } from "@heroicons/react/24/outline";
import Link from "next/link";

export default function Pagination(
  {
    totalPages
  }: {
    totalPages: number
  }
) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentPage = Number(searchParams.get('page')) || 1;

  const createPageURL = (pageNumber: number | string) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', pageNumber.toString());
    return `${pathname}?${params.toString()}`;
  };

  const allPages = generatePagination(currentPage, totalPages);

  return (
    <div className="inline-flex">
      <PaginationArrowLeft href={currentPage > 1 ? createPageURL(currentPage - 1) : null} />

      <div className="flex -space-x-px">
        {
          allPages.map((page, index) => {
            return (
              <PaginationNumber
                key={`${page}-${index}`}
                href={page && page !== currentPage ? createPageURL(page) : null}
                isFirst={index === 0}
                isLast={index === allPages.length - 1}
                page={page}
              />
            )
          })
        }
      </div>

      <PaginationArrowRight href={currentPage < totalPages ? createPageURL(currentPage + 1) : null} />
    </div>
  )
}

function PaginationNumber(
  {
    href = null,
    isFirst = false,
    isLast = false,
    page = null,
  }: {
    href?: string | null,
    isFirst?: boolean,
    isLast?: boolean,
    page?: number | null
  }
): ReactElement {
  const isActive = isNull(href) && !isNull(page);
  const className = clsx(
    'flex h-10 w-10 items-center justify-center text-sm border',
    {
      'rounded-l-md': isFirst,
      'rounded-r-md': isLast,
      'z-10 bg-blue-600 border-blue-600 text-white': isActive,
      'hover:bg-gray-100': !isNull(href),
      'text-gray-300': isNull(page),
    },
  );
  const content = page ?? '...';

  return isNull(href) ?
    (
      <div className={className}>{content}</div>
    ) :
    (
      <Link className={className} href={href}>{content}</Link>
    );
}

function PaginationArrow(
  {
    direction,
    href = null,
  }: {
    direction: 'left' | 'right',
    href: string | null,
  }
): ReactElement {
  const className = clsx(
    'flex h-10 w-10 items-center justify-center rounded-md border',
    {
      'pointer-events-none text-gray-300': isNull(href),
      'hover:bg-gray-100': !isNull(href),
      'mr-2 md:mr-4': direction === 'left',
      'ml-2 md:ml-4': direction === 'right',
    },
  );

  let content = null;
  switch (direction) {
    case 'left':
      content = (<ArrowLeftIcon className="w-4" />);
      break;
    case 'right':
      content = (<ArrowRightIcon className="w-4" />);
      break;
  }

  return isNull(href) ?
    (
      <div className={className}>{content}</div>
    ) :
    (
      <Link className={className} href={href}>
        {content}
      </Link>
    );
}

function PaginationArrowLeft(
  {
    href = null,
  }: {
    href: string | null
  }
): ReactElement {
  return PaginationArrow({
    direction: 'left',
    href
  });
}

function PaginationArrowRight(
  {
    href = null,
  }: {
    href: string | null
  }
): ReactElement {
  return PaginationArrow({
    direction: 'right',
    href
  });
}