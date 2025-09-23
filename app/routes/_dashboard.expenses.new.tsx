import { parseWithZod } from '@conform-to/zod'
import { useTranslation } from 'react-i18next'
import {
  type ActionFunction,
  type LoaderFunctionArgs,
  type MetaFunction,
  useLoaderData,
  useNavigate,
} from 'react-router'
import { redirectWithSuccess } from 'remix-toast'
import { isAuthenticated } from '~/.server/auth'
import { prisma } from '~/.server/db/client'
import i18next from '~/.server/i18next'
import { ExpenseForm } from '~/components/ExpenseForm/ExpenseForm'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '~/components/ui/sheet'
import { expenseSchema } from '~/schemas/expense'

export const action: ActionFunction = async (args) => {
  const authData = await isAuthenticated(args.request)
  const t = await i18next.getFixedT(args.request, 'pages')

  const formData = await args.request.formData()
  const submission = parseWithZod(formData, { schema: expenseSchema })

  if (submission.status !== 'success') {
    return submission.reply()
  }

  await prisma.expense.create({
    data: {
      name: String(submission.value.name),
      date: submission.value.date,
      amount: Number(submission.value.amount),
      organizationId: authData.organizationAccount.organizationId,
      createdById: authData.organizationAccount.id,
      createdAt: new Date(),
      categoryId: String(submission.value.category),
    },
  })

  return redirectWithSuccess('../', {
    message: t('expenses.new.success-toast.message'),
    description: t('expenses.new.success-toast.description'),
  })
}

export const meta: MetaFunction = () => {
  return [{ title: 'New expense' }]
}

export async function loader(args: LoaderFunctionArgs) {
  await isAuthenticated(args.request)

  const categories = await prisma.category.findMany()

  return { categories }
}

export default function NewExpense() {
  const { t } = useTranslation('pages')
  const { categories } = useLoaderData<typeof loader>()
  const navigate = useNavigate()

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      setTimeout(async () => {
        await navigate('../')
      }, 300)
    }
  }

  return (
    <Sheet defaultOpen onOpenChange={handleOpenChange}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>{t('expenses.new.title')}</SheetTitle>
          <SheetDescription>{t('expenses.new.description')}</SheetDescription>
        </SheetHeader>
        <ExpenseForm categories={categories} />
      </SheetContent>
    </Sheet>
  )
}
