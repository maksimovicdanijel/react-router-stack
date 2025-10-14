import {
  type RouteConfig,
  route,
  layout,
  index,
} from '@react-router/dev/routes'

export default [
  // Auth routes - pathless layout
  layout('routes/_auth.tsx', [
    route('sign-in', 'routes/_auth.sign-in.tsx'),
    route('sign-up', 'routes/_auth.sign-up.tsx'),
    route('sign-out', 'routes/_auth.sign-out.tsx'),
    route('reset-password', 'routes/_auth.reset-password.tsx'),
    route('new-password', 'routes/_auth.new-password.tsx'),
    route('google', 'routes/_auth.google.ts'),
    route('google/callback', 'routes/_auth.google.callback.ts'),
  ]),

  // Dashboard routes - pathless layout
  layout('routes/_dashboard.tsx', [
    route('dashboard', 'routes/_dashboard._index.tsx'),
    layout('routes/_dashboard.settings.tsx', [
      route('settings/general', 'routes/_dashboard.settings.general.tsx'),
      route(
        'settings/delete-account',
        'routes/_dashboard.settings.delete-account.tsx',
      ),
      layout('routes/_dashboard.settings.team.tsx', [
        route(
          'settings/team/invite',
          'routes/_dashboard.settings.team.invite.tsx',
        ),
        route(
          'settings/team/edit-role/:id',
          'routes/_dashboard.settings.team.edit-role.$id.tsx',
        ),
        route(
          'settings/team/delete-invite/:id',
          'routes/_dashboard.settings.team.delete-invite.$id.tsx',
        ),
        route(
          'settings/team/remove-member/:id',
          'routes/_dashboard.settings.team.remove-member.$id.tsx',
        ),
      ]),
    ]),
  ]),

  // Standalone routes
  route('invite', 'routes/invite.tsx'),
  route('invite-accepted', 'routes/invite-accepted.tsx'),
  route('account-deleted', 'routes/account-deleted.tsx'),
] satisfies RouteConfig
