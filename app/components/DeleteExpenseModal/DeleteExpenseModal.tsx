import { type PropsWithChildren } from 'react'
import { useTranslation } from 'react-i18next'
import { useFetcher } from 'react-router'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '~/components/ui/alert-dialog'
import { Button } from '~/components/ui/button'

export const DeleteExpenseDialog: React.FC<
  PropsWithChildren<{ expenseId: string }>
> = ({ children, expenseId }) => {
  const fetcher = useFetcher()
  const { t } = useTranslation('components')

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent>
        <fetcher.Form method="post" action="/expenses/delete">
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t('delete-expense-modal.title')}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t('delete-expense-modal.description')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              {t('delete-expense-modal.cancel-button')}
            </AlertDialogCancel>

            <Button
              variant="destructive"
              value={expenseId}
              type="submit"
              name="id"
            >
              {t('delete-expense-modal.confirm-button')}
            </Button>
          </AlertDialogFooter>
        </fetcher.Form>
      </AlertDialogContent>
    </AlertDialog>
  )
}
