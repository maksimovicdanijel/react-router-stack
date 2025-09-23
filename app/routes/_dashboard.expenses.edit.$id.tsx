import { parseWithZod } from '@conform-to/zod'
import { useTranslation } from 'react-i18next'
import {
  type ActionFunction,
  type LoaderFunctionArgs,
  type MetaArgs,
  type MetaFunction,
  useLoaderData,
  useNavigate,
} from 'react-router'
import { redirectWithSuccess } from 'remix-toast'
import z from 'zod'
import { isAuthenticated } from '~/.server/auth'
import { prisma } from '~/.server/db/client'
import i18next from '~/.server/i18next'
import { ExpenseForm } from '~/components/ExpenseForm/ExpenseForm'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '~/components/ui/sheet'
import { expenseSchema } from '~/schemas/expense'

const paramsSchema = z.object({
  id: z.string(),
})

export const action: ActionFunction = async (args) => {
  const authData = await isAuthenticated(args.request)
  const t = await i18next.getFixedT(args.request, 'pages')

  const params = paramsSchema.parse(args.params)

  const formData = await args.request.formData()
  const submission = parseWithZod(formData, { schema: expenseSchema })

  if (submission.status !== 'success') {
    return submission.reply()
  }

  await prisma.expense.update({
    where: {
      id: params.id,
    },
    data: {
      name: String(submission.value.name),
      date: submission.value.date,
      amount: Number(submission.value.amount),
      organizationId: authData.organizationAccount.organizationId,
      categoryId: String(submission.value.category),
    },
  })

  return redirectWithSuccess('../', {
    message: t('expenses.edit.success-toast.message'),
    description: t('expenses.edit.success-toast.description'),
  })
}

export const meta: MetaFunction = (args: MetaArgs) => {
  return [{ title: `Edit expense ${args.params.id}` }]
}

export async function loader(args: LoaderFunctionArgs) {
  await isAuthenticated(args.request)

  const categories = await prisma.category.findMany()
  const expense = await prisma.expense.findFirst({
    where: { id: args.params.id },
    include: { category: true },
  })

  return { categories, expense }
}

export default function EditExpense() {
  const { t } = useTranslation('pages')
  const { categories, expense } = useLoaderData<typeof loader>()
  const navigate = useNavigate()

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      setTimeout(async () => {
        await navigate('../')
      }, 300)
    }
  }

  if (!expense) {
    return <p>{t('expenses.edit.not-found')}</p>
  }

  return (
    <Sheet defaultOpen onOpenChange={handleOpenChange}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>{t('expenses.edit.title')}</SheetTitle>
        </SheetHeader>
        <ExpenseForm
          categories={categories}
          expense={{
            ...expense,
            date: new Date(expense.date),
          }}
        />
      </SheetContent>
    </Sheet>
  )
}
