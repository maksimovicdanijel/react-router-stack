import { OrganizationAccountRole } from '@prisma/client'
import { useTranslation } from 'react-i18next'
import {
  useNavigate,
  Form,
  redirect,
  useNavigation,
  useLoaderData,
  data,
  type MetaFunction,
} from 'react-router'
import { redirectWithSuccess } from 'remix-toast'
import { isAuthenticated } from '~/.server/auth'
import {
  getOrganizationMemberById,
  updateOrganizationMemberRole,
} from '~/.server/db/organization-account'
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
import { Label } from '~/components/ui/label'
import { LoadingButton } from '~/components/ui/loading-button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select'
import { Intents } from '~/lib/constants'
import { Route } from '.react-router/types/app/routes/dashboard/settings/team/+types/edit-role'

export async function loader({ params, request }: Route.LoaderArgs) {
  const t = await i18next.getFixedT(request, 'pages')

  const memberId = params.id
  if (!memberId) {
    return redirect('/settings/team')
  }

  await isAuthenticated(request)

  const member = await getOrganizationMemberById(memberId)

  if (!member) {
    return redirect('/settings/team')
  }

  return data({
    member,
    meta: {
      title: t('settings.share.edit-role.meta.title', {
        email: member.user.email,
      }),
      description: t('settings.share.edit-role.meta.description'),
    },
  })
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
  const role = formData.get('role') as OrganizationAccountRole

  if (intent === Intents.UPDATE_TEAM_MEMBER_ROLE && role) {
    await updateOrganizationMemberRole(memberId, role)
    return redirectWithSuccess('/settings/team', {
      message: t('settings.share.edit-role.success', 'Role updated'),
      description: t(
        'settings.share.edit-role.success-description',
        "The team member's role has been successfully updated.",
      ),
    })
  }

  return redirect('/settings/team')
}

export default function EditMemberRoleModal({
  loaderData,
}: Route.ComponentProps) {
  const { t } = useTranslation('pages')
  const navigate = useNavigate()
  const navigation = useNavigation()
  const { member } = loaderData

  const isUpdating =
    navigation.state === 'submitting' &&
    navigation.formData?.get('intent') === Intents.UPDATE_TEAM_MEMBER_ROLE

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
            <DialogTitle>{t('settings.share.edit-role.title')}</DialogTitle>
            <DialogDescription>
              {t('settings.share.edit-role.description', {
                email: member.user.email,
              })}
            </DialogDescription>
          </DialogHeader>
          <Form method="post" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="role">
                {t('settings.share.edit-role.role-label')}
              </Label>
              <Select name="role" defaultValue={member.role} required>
                <SelectTrigger>
                  <SelectValue
                    placeholder={t('settings.share.edit-role.select-role')}
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={OrganizationAccountRole.admin}>
                    {t('settings.share.role.admin')}
                  </SelectItem>
                  <SelectItem value={OrganizationAccountRole.member}>
                    {t('settings.share.role.member')}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter className="gap-2 sm:justify-end">
              <Button variant="outline" onClick={handleClose} type="button">
                {t('settings.share.edit-role.cancel')}
              </Button>
              <input
                type="hidden"
                name="intent"
                value={Intents.UPDATE_TEAM_MEMBER_ROLE}
              />
              <LoadingButton type="submit" loading={isUpdating}>
                {t('settings.share.edit-role.confirm')}
              </LoadingButton>
            </DialogFooter>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  )
}
