import { Label } from '@radix-ui/react-dropdown-menu'
import { useTranslation } from 'react-i18next'
import { Form, useNavigation } from 'react-router'
import {
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogCancel,
} from '../ui/alert-dialog'
import { Button } from '../ui/button'
import { Card, CardContent } from '../ui/card'
import { LoadingButton } from '../ui/loading-button'
import { Intents } from '~/lib/constants'

export const DeleteAccount = () => {
  const { t } = useTranslation('pages')
  const navigation = useNavigation()

  const intent = navigation.formData?.get('intent')

  return (
    <section>
      <h6 className="mb-2">{t('settings.danger-zone')}</h6>
      <Card>
        <CardContent>
          <ul className="flex flex-col gap-2">
            <li className="flex items-center justify-between gap-4 py-3">
              <div className="md:w-1/2">
                <Label>{t('settings.delete-account')}</Label>
                <p className="text-sm text-muted-foreground">
                  {t('settings.delete-account-description')}
                </p>
              </div>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" size="sm">
                    {t('settings.delete-account-button')}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <Form method="post">
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        {t('settings.delete-account-modal.title')}
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        {t('settings.delete-account-modal.description')}
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel asChild>
                        <Button variant="secondary">
                          {t('settings.delete-account-modal.cancel-button')}
                        </Button>
                      </AlertDialogCancel>

                      <LoadingButton
                        variant="destructive"
                        type="submit"
                        name="intent"
                        value={Intents.DELETE_ACCOUNT}
                        loading={intent === Intents.DELETE_ACCOUNT}
                      >
                        {t('settings.delete-account-modal.confirm-button')}
                      </LoadingButton>
                    </AlertDialogFooter>
                  </Form>
                </AlertDialogContent>
              </AlertDialog>
            </li>
          </ul>
        </CardContent>
      </Card>
    </section>
  )
}
