import { useTranslation } from 'react-i18next'
import { useNavigate, Form, redirect, useNavigation } from 'react-router'
import { redirectWithSuccess } from 'remix-toast'
import { type Route } from '.react-router/types/app/routes/dashboard/settings/team/+types/remove-member'
import { isAuthenticated } from '~/.server/auth'
import { removeOrganizationMember } from '~/.server/db/organization-account'
import i18next from '~/.server/i18next'
import { Button } from '~/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '~/components/ui/dialog'
import { LoadingButton } from '~/components/ui/loading-button'
import { Intents } from '~/lib/constants'

export async function loader({ request }: Route.LoaderArgs) {
  const t = await i18next.getFixedT(request, 'pages')

  return {
    meta: {
      title: t('settings.share.remove.title'),
      description: t('settings.share.remove.description'),
    },
  }
}

export async function action({ params, request }: Route.ActionArgs) {
  const memberId = params.id
  if (!memberId) {
    return redirect('/settings/team')
  }

  await isAuthenticated(request)
  const t = await i18next.getFixedT(request, 'pages')

  const formData = await request.formData()
  const intent = formData.get('intent')

  if (intent === Intents.REMOVE_TEAM_MEMBER) {
    await removeOrganizationMember(memberId)
    return redirectWithSuccess('/settings/team', {
      message: t('settings.share.remove.success'),
      description: t('settings.share.remove.success-description'),
    })
  }

  return redirect('/settings/team')
}

export default function RemoveMemberModal({
  loaderData,
}: Route.ComponentProps) {
  const { t } = useTranslation('pages')
  const navigate = useNavigate()
  const navigation = useNavigation()

  const isRemoving =
    navigation.state === 'submitting' &&
    navigation.formData?.get('intent') === Intents.REMOVE_TEAM_MEMBER

  const handleClose = async () => {
    await navigate('/settings/team', { replace: true })
  }

  return (
    <>
      <title>{loaderData.meta.title}</title>
      <meta name="description" content={loaderData.meta.description} />

      <Dialog open={true} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{t('settings.share.remove.title')}</DialogTitle>
            <DialogDescription>
              {t('settings.share.remove.description')}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:justify-end">
            <Button variant="outline" onClick={handleClose}>
              {t('settings.share.remove.cancel')}
            </Button>
            <Form method="post">
              <input
                type="hidden"
                name="intent"
                value={Intents.REMOVE_TEAM_MEMBER}
              />
              <LoadingButton
                type="submit"
                variant="destructive"
                loading={isRemoving}
              >
                {t('settings.share.remove.confirm')}
              </LoadingButton>
            </Form>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
