import {
  type RouteConfig,
  route,
  layout,
  index,
} from '@react-router/dev/routes'

export default [
  layout('routes/auth/_layout.tsx', [
    route('sign-in', 'routes/auth/sign-in.tsx'),
    route('sign-up', 'routes/auth/sign-up.tsx'),
    route('sign-out', 'routes/auth/sign-out.tsx'),
    route('reset-password', 'routes/auth/reset-password.tsx'),
    route('new-password', 'routes/auth/new-password.tsx'),
    route('google', 'routes/auth/google/index.ts'),
    route('google/callback', 'routes/auth/google/callback.ts'),
  ]),
  route('account-deleted', 'routes/auth/account-deleted.tsx'),

  layout('routes/dashboard/_layout.tsx', [
    route('dashboard', 'routes/dashboard/index.tsx'),
    layout('routes/dashboard/settings/_layout.tsx', [
      route('settings/general', 'routes/dashboard/settings/general.tsx'),
      route(
        'settings/delete-account',
        'routes/dashboard/settings/delete-account.tsx',
      ),
      route('settings/team', 'routes/dashboard/settings/team/index.tsx'),
      route(
        'settings/team/invite',
        'routes/dashboard/settings/team/invite.tsx',
      ),
      route(
        'settings/team/edit-role/:id',
        'routes//dashboard/settings/team/edit-role.tsx',
      ),
      route(
        'settings/team/delete-invite/:id',
        'routes/dashboard/settings/team/delete-invite.tsx',
      ),
      route(
        'settings/team/remove-member/:id',
        'routes/dashboard/settings/team/remove-member.tsx',
      ),
    ]),
  ]),

  // Standalone routes
  route('invite', 'routes/invite/index.tsx'),
  route('invite-accepted', 'routes/invite/invite-accepted.tsx'),
] satisfies RouteConfig
