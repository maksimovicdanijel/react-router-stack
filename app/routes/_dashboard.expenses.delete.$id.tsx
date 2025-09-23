import { useTranslation } from 'react-i18next'
import { type ActionFunctionArgs, Form, useNavigate } from 'react-router'
import { redirectWithSuccess } from 'remix-toast'
import invariant from 'tiny-invariant'
import { isAuthenticated } from '~/.server/auth'
import { prisma } from '~/.server/db/client'
import i18next from '~/.server/i18next'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '~/components/ui/alert-dialog'
import { Button } from '~/components/ui/button'

export async function action(args: ActionFunctionArgs) {
  const authData = await isAuthenticated(args.request)
  const t = await i18next.getFixedT(args.request, 'pages')

  invariant(args.params.id, 'Expense ID is needed')

  await prisma.expense.delete({
    where: {
      id: args.params.id,
      organizationId: authData.organizationAccount.organizationId,
    },
  })

  return redirectWithSuccess('/expenses', {
    message: t('expenses.delete.success-toast.message'),
    description: t('expenses.delete.success-toast.description'),
  })
}

export default function Index() {
  const { t } = useTranslation('pages')
  const navigate = useNavigate()

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      setTimeout(async () => {
        await navigate('../')
      }, 300)
    }
  }

  return (
    <AlertDialog defaultOpen onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <Form method="delete">
          <AlertDialogHeader>
            <AlertDialogTitle>{t('expenses.delete.title')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('expenses.delete.description')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel asChild>
              <Button variant="secondary">{t('expenses.delete.cancel')}</Button>
            </AlertDialogCancel>

            <Button variant="destructive" type="submit">
              {t('expenses.delete.confirm')}
            </Button>
          </AlertDialogFooter>
        </Form>
      </AlertDialogContent>
    </AlertDialog>
  )
}
