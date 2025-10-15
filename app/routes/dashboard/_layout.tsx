import { type LoaderFunctionArgs, Outlet } from 'react-router'
import  { type Route } from '.react-router/types/app/routes/dashboard/+types/_layout'
import { isAuthenticated } from '~/.server/auth'
import { AppSidebar } from '~/components/ui/app-sidebar'
import { SidebarProvider, SidebarTrigger } from '~/components/ui/sidebar'


export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { user } = await isAuthenticated(request)

  return { user }
}

export default function DashboardLayout({ loaderData }: Route.ComponentProps) {
  const { user } = loaderData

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
