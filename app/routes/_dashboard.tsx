import { type LoaderFunctionArgs, Outlet, useLoaderData } from 'react-router'
import { isAuthenticated } from '~/.server/auth'
import { AppSidebar } from '~/components/ui/app-sidebar'
import { SidebarProvider, SidebarTrigger } from '~/components/ui/sidebar'

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { user } = await isAuthenticated(request)

  return { user }
}

export default function DashboardLayout() {
  const { user } = useLoaderData<typeof loader>()

  return (
    <div className="flex gap-2">
      <SidebarProvider>
        <AppSidebar
          user={{
            name: user.firstName,
            email: user.email,
            avatar: user.avatar ?? '',
          }}
        />
        <div className="flex-1">
          <div className="p-8">
            <SidebarTrigger className="mb-4 text-sm" />
            <Outlet />
          </div>
        </div>
      </SidebarProvider>
    </div>
  )
}
