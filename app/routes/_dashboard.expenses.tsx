import { useForm, useInputControl } from '@conform-to/react'
import { parseWithZod } from '@conform-to/zod'
import { PlusIcon, EllipsisHorizontalIcon } from '@heroicons/react/24/outline'

import { type Prisma } from '@prisma/client'
import { format } from 'date-fns'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Link,
  Outlet,
  useLoaderData,
  useNavigation,
  useSubmit,
  type LoaderFunctionArgs,
  type MetaFunction,
  data,
  Form,
} from 'react-router'

import { getToast } from 'remix-toast'
import { z } from 'zod'
import { isAuthenticated } from '~/.server/auth'
import { prisma } from '~/.server/db/client'
import { Button } from '~/components/ui/button'

import { DatePickerWithRange } from '~/components/ui/date-range-picker'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu'
import { Input } from '~/components/ui/input'
import { LoadingSpinner } from '~/components/ui/loading-spinner'
import { MultiSelect } from '~/components/ui/multi-select'
import { PageTitle } from '~/components/ui/page-title'
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '~/components/ui/pagination'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '~/components/ui/table'
import { useToast } from '~/components/ui/use-toast'
import { getPagination } from '~/lib/utils'

const PER_PAGE = 20

const filtersSchema = z.object({
  q: z.string().optional(),
  categoryId: z.string().optional(),
  from: z.date().optional(),
  to: z.date().optional(),
})

type Filters = z.infer<typeof filtersSchema>

export const meta: MetaFunction = () => {
  return [{ title: 'Expenses' }]
}

export async function loader(args: LoaderFunctionArgs) {
  const authData = await isAuthenticated(args.request)
  const { toast, headers } = await getToast(args.request)
  const { searchParams } = new URL(args.request.url)

  const page = Math.max(
    searchParams.get('page') ? Number(searchParams.get('page')) : 1,
    1,
  )

  const q = searchParams.get('q') || ''
  const categoryId = searchParams.get('categoryId')
  const from = searchParams.get('from')
  const to = searchParams.get('to')

  const categoryIds = categoryId ? categoryId.split(',') : undefined

  const where: Prisma.ExpenseWhereInput = {
    organizationId: authData.organizationAccount.organizationId,
    ...(q
      ? {
          name: {
            contains: q,
            mode: 'insensitive',
          },
        }
      : null),
    ...(categoryIds?.length ? { categoryId: { in: categoryIds } } : null),
    ...(from && to
      ? { date: { gte: new Date(from), lte: new Date(to) } }
      : from
        ? { date: { gte: new Date(from) } }
        : to
          ? { date: { lte: new Date(to) } }
          : null),
  }

  const skip = PER_PAGE * (page === 1 ? 0 : page - 1)

  const [expenses, total, categories] = await Promise.all([
    prisma.expense.findMany({
      take: PER_PAGE,
      skip,
      where,
      include: { category: true },
      orderBy: { date: 'desc' },
    }),
    prisma.expense.count({ where }),
    prisma.category.findMany({}),
  ])

  const pagination = getPagination({
    perPage: PER_PAGE,
    total,
    currentPage: page,
  })

  const filters = {
    q,
    categoryId,
    from,
    to,
    categoryIds,
  }

  return data(
    {
      expenses,
      pagination,
      toast,
      filters,
      categories,
    },
    { headers },
  )
}

export default function Expenses() {
  const { t } = useTranslation('pages')
  const {
    expenses,
    pagination,
    filters,
    categories,
    toast: toastMessage,
  } = useLoaderData<typeof loader>()
  const { toast } = useToast()
  const submit = useSubmit()
  const { state } = useNavigation()

  const [form, fields] = useForm<Filters>({
    defaultValue: {
      q: filters.q || '',
      categoryId: filters.categoryId || '',
    },
    onValidate: ({ formData }) =>
      parseWithZod(formData, { schema: filtersSchema }),
  })

  const categoryControl = useInputControl(fields.categoryId)
  const fromControl = useInputControl(fields.from)
  const toControl = useInputControl(fields.to)

  useEffect(() => {
    if (toastMessage?.message) {
      toast({
        description: toastMessage.description,
        title: toastMessage.message,
      })
    }
  }, [toast, toastMessage])

  useEffect(() => {
    async function filter() {
      // if (form.dirty) {
      await submit({
        ...(form.value?.q ? { q: form.value.q } : null),
        ...(form.value?.categoryId
          ? { categoryId: form.value.categoryId }
          : null),
        ...(form.value?.from ? { from: form.value.from } : null),
        ...(form.value?.to ? { to: form.value.to } : null),
      })
      // }
    }

    void filter()
  }, [form.value, submit, form.dirty])

  return (
    <>
      <div>
        <div className="mb-8 flex justify-between">
          <div>
            <PageTitle>{t('expenses.title')}</PageTitle>
            <h4 className="text-muted-foreground">{t('expenses.subtitle')}</h4>
          </div>
          <div className="flex items-center gap-4">
            {state === 'loading' ? <LoadingSpinner /> : null}
            <Button asChild>
              <Link to="new">
                <PlusIcon className="mr-2 h-4 w-4" />
                {t('expenses.add-expense')}
              </Link>
            </Button>
          </div>
        </div>

        <Form id={form.id} className="flex items-center gap-4 py-4" noValidate>
          <Input
            placeholder={t('expenses.search-placeholder')}
            className="w-[300px]"
            {...fields.q}
            name={fields.q.name}
          />

          <div className="w-[300px]">
            <MultiSelect
              maxCount={1}
              options={categories.map((category) => ({
                label: category.name,
                value: category.id,
              }))}
              {...categoryControl}
              onValueChange={(value) => categoryControl.change(value.join(','))}
              defaultValue={filters.categoryIds ?? undefined}
            />
          </div>

          <DatePickerWithRange
            onChange={(range) => {
              toControl.change(range?.to ? range.to.toISOString() : '')
              fromControl.change(range?.from ? range.from.toISOString() : '')
            }}
            defaultValue={{
              from: filters.from ? new Date(filters.from) : undefined,
              to: filters.to ? new Date(filters.to) : undefined,
            }}
          />
        </Form>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('expenses.table-headers.name')}</TableHead>
              <TableHead>{t('expenses.table-headers.date')}</TableHead>
              <TableHead>{t('expenses.table-headers.amount')}</TableHead>
              <TableHead>{t('expenses.table-headers.category')}</TableHead>
              <TableHead>{t('expenses.table-headers.actions')}</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {expenses.map((expense) => (
              <TableRow key={expense.id}>
                <TableCell>{expense.name}</TableCell>
                <TableCell>{format(expense.date, 'PPP')}</TableCell>
                <TableCell>{expense.amount}</TableCell>
                <TableCell>{expense.category.name}</TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger>
                      <EllipsisHorizontalIcon className="h-6 w-6" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem asChild>
                        <Link to={`/expenses/edit/${expense.id}`}>
                          {t('expenses.actions.edit')}
                        </Link>
                      </DropdownMenuItem>

                      <DropdownMenuItem asChild>
                        <Link to={`./delete/${expense.id}`} replace>
                          {t('expenses.actions.delete')}
                        </Link>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {pagination.pages > 1 ? (
          <Pagination className="mt-10 justify-end text-muted-foreground">
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  to={{ search: `?page=${pagination.currentPage - 1}` }}
                />
              </PaginationItem>
              {Array(pagination.pages)
                .fill(undefined)
                .map((_, i) => (
                  <PaginationItem key={i}>
                    <PaginationLink
                      to={{ search: `?page=${i + 1}` }}
                      isActive={i + 1 === pagination.currentPage}
                    >
                      {i + 1}
                    </PaginationLink>
                  </PaginationItem>
                ))}

              <PaginationItem>
                <PaginationNext
                  to={{ search: `?page=${pagination.currentPage + 1}` }}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        ) : null}
      </div>
      <Outlet />
    </>
  )
}
