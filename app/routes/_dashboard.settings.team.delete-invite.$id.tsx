import { useTranslation } from 'react-i18next'
import {
  useNavigate,
  Form,
  redirect,
  type ActionFunctionArgs,
  useNavigation,
  type MetaFunction,
  type LoaderFunctionArgs,
} from 'react-router'
import { redirectWithSuccess } from 'remix-toast'
import { isAuthenticated } from '~/.server/auth'
import { deleteInvitation } from '~/.server/db/organization-invite'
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

export const meta: MetaFunction<typeof loader> = ({ data }) => {
  return [
    { title: data?.meta.title },
    {
      name: 'description',
      content: data?.meta.description,
    },
  ]
}

export async function action({ params, request }: ActionFunctionArgs) {
  const inviteId = params.id
  if (!inviteId) {
    return redirect('/settings/team')
  }

  await isAuthenticated(request)
  const t = await i18next.getFixedT(request, 'pages')

  const formData = await request.formData()
  const intent = formData.get('intent')

  if (intent === Intents.DELETE_INVITATION) {
    await deleteInvitation(inviteId)
    return redirectWithSuccess('/settings/team', {
      message: t('settings.share.delete.success'),
      description: t('settings.share.delete.success-description'),
    })
  }

  return redirect('/settings/team')
}

export async function loader({ request }: LoaderFunctionArgs) {
  const t = await i18next.getFixedT(request, 'pages')

  return {
    meta: {
      title: t('settings.share.delete.title'),
      description: t('settings.share.delete.description'),
    },
  }
}

export default function DeleteInviteModal() {
  const { t } = useTranslation('pages')
  const navigate = useNavigate()
  const navigation = useNavigation()

  const isDeleting =
    navigation.state === 'submitting' &&
    navigation.formData?.get('intent') === Intents.DELETE_INVITATION

  const handleClose = async () => {
    await navigate('/settings/team', { replace: true })
  }

  return (
    <Dialog open={true} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {t('settings.share.delete.title', 'Delete Invitation')}
          </DialogTitle>
          <DialogDescription>
            {t(
              'settings.share.delete.description',
              'Are you sure you want to delete this invitation? This action cannot be undone.',
            )}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:justify-end">
          <Button variant="outline" onClick={handleClose}>
            {t('settings.share.delete.cancel', 'Cancel')}
          </Button>
          <Form method="post">
            <input
              type="hidden"
              name="intent"
              value={Intents.DELETE_INVITATION}
            />
            <LoadingButton
              type="submit"
              variant="destructive"
              loading={isDeleting}
            >
              {t('settings.share.delete.confirm', 'Delete')}
            </LoadingButton>
          </Form>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
