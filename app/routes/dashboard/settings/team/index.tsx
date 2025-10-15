import { InviteStatus } from '@prisma/client'
import { MoreVertical, Plus } from 'lucide-react'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Link,
  Outlet,
  useLoaderData,
  type LoaderFunctionArgs,
  data,
} from 'react-router'
import { getToast } from 'remix-toast'
import { isAuthenticated } from '~/.server/auth'
import { getOrganizationMembers } from '~/.server/db/organization-account'
import { getActiveInvitesForOrganization } from '~/.server/db/organization-invite'
import i18next from '~/.server/i18next'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card, CardContent } from '~/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '~/components/ui/table'
import { useToast } from '~/components/ui/use-toast'

import { Route } from '.react-router/types/app/routes/dashboard/settings/team/+types/index'

export async function loader({ request }: Route.LoaderArgs) {
  const t = await i18next.getFixedT(request, 'pages')

  const authData = await isAuthenticated(request)
  const organizationId = authData.organizationAccount.organizationId
  const currentUserId = authData.user.id

  const [invites, members, { toast, headers }] = await Promise.all([
    getActiveInvitesForOrganization(organizationId),
    getOrganizationMembers(organizationId),
    getToast(request),
  ])

  return data(
    {
      invites,
      members,
      toast,
      currentUserId,
      meta: {
        title: t('settings.share.title'),
        description: t('settings.share.description'),
      },
    },
    { headers },
  )
}

export default function TeamSettings({ loaderData }: Route.ComponentProps) {
  const { t } = useTranslation('pages')
  const { invites, members, toast: toastMessage, currentUserId } = loaderData
  const { toast } = useToast()

  useEffect(() => {
    if (toastMessage?.message) {
      toast({
        description: toastMessage.description,
        title: toastMessage.message,
        variant: toastMessage.type === 'error' ? 'destructive' : 'default',
      })
    }
  }, [toastMessage, toast])

  return (
    <>
      <title>{loaderData.meta.title}</title>
      <meta name="description" content={loaderData.meta.description} />

      <div className="mx-auto w-full md:w-[600px]">
        <section>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold">
                {t('settings.share.title')}
              </h1>
              <p className="text-muted-foreground text-sm">
                {t('settings.share.description')}
              </p>
            </div>

            <Button asChild size="sm">
              <Link to="/settings/team/invite" preventScrollReset>
                {t('settings.share.confirm')}
                <Plus className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>

          {invites.length > 0 && (
            <>
              <h2 className="mt-6 mb-2 text-lg font-medium">
                {t('settings.share.invites-heading')}
              </h2>
              <Card className="mb-4">
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t('settings.share.table.email')}</TableHead>
                        <TableHead>
                          {t('settings.share.table.status')}
                        </TableHead>
                        <TableHead className="w-[60px]">
                          {t('settings.share.table.actions')}
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {invites.map((invite) => (
                        <TableRow key={invite.id}>
                          <TableCell>{invite.email}</TableCell>
                          <TableCell>
                            {invite.status === InviteStatus.pending && (
                              <Badge variant="secondary">
                                {t('settings.share.status.pending')}
                              </Badge>
                            )}
                            {invite.status === InviteStatus.accepted && (
                              <Badge variant="default">
                                {t('settings.share.status.accepted')}
                              </Badge>
                            )}
                            {invite.status === InviteStatus.declined && (
                              <Badge variant="destructive">
                                {t('settings.share.status.declined')}
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                  <MoreVertical className="h-4 w-4" />
                                  <span className="sr-only">
                                    {t('settings.share.table.aria-open-menu')}
                                  </span>
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem>
                                  {t('settings.share.actions.resend')}
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                  <Link
                                    to={`/settings/team/delete-invite/${invite.id}`}
                                    preventScrollReset
                                    replace
                                  >
                                    {t(
                                      'settings.share.actions.delete',
                                      'Delete',
                                    )}
                                  </Link>
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </>
          )}

          {members.length > 0 && (
            <>
              <h2 className="mt-6 mb-2 text-lg font-medium">
                {t('settings.share.members-heading', 'Team Members')}
              </h2>
              <Card className="mb-4">
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t('settings.share.table.email')}</TableHead>
                        <TableHead>
                          {t('settings.share.table.role', 'Role')}
                        </TableHead>
                        <TableHead className="w-[60px]">
                          {t('settings.share.table.actions')}
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {members.map((member) => {
                        const isCurrentUser = member.user.id === currentUserId
                        return (
                          <TableRow key={member.id}>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                {member.user.email}
                                {isCurrentUser && (
                                  <Badge
                                    variant="secondary"
                                    className="text-xs"
                                  >
                                    {t('settings.share.you', 'You')}
                                  </Badge>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">
                                {member.role === 'admin'
                                  ? t('settings.share.role.admin', 'Admin')
                                  : t('settings.share.role.member', 'Member')}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {!isCurrentUser && (
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon">
                                      <MoreVertical className="h-4 w-4" />
                                      <span className="sr-only">
                                        {t(
                                          'settings.share.table.aria-open-menu',
                                        )}
                                      </span>
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuItem asChild>
                                      <Link
                                        to={`/settings/team/edit-role/${member.id}`}
                                        preventScrollReset
                                        replace
                                      >
                                        {t(
                                          'settings.share.actions.change-role',
                                          'Change Role',
                                        )}
                                      </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                      <Link
                                        to={`/settings/team/remove-member/${member.id}`}
                                        preventScrollReset
                                        replace
                                      >
                                        {t(
                                          'settings.share.actions.remove',
                                          'Remove',
                                        )}
                                      </Link>
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              )}
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </>
          )}
        </section>

        <Outlet />
      </div>
    </>
  )
}
