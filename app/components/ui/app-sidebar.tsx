import {
  BanknotesIcon,
  ArrowTrendingUpIcon,
  Cog6ToothIcon,
} from '@heroicons/react/24/outline'
import { type TFunction } from 'i18next'
import {
  HomeIcon,
  CreditCardIcon,
  ChartPieIcon,
  ShellIcon,
  ChevronDown,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { NavLink } from 'react-router'
import { NavUser } from '~/components/nav-user'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '~/components/ui/collapsible'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
} from '~/components/ui/sidebar'
import { cn } from '~/lib/utils'

type MenuItem = {
  path: string
  label: string
  icon?: React.ReactNode
  items?: MenuItem[]
}

const getLinks: (t: TFunction<'components'>) => MenuItem[] = (t) => [
  {
    path: '/',
    label: t('app-sidebar.dashboard-label'),
    icon: <HomeIcon className="size-5" />,
  },
  {
    path: '/expenses',
    label: t('app-sidebar.expenses-label'),
    icon: <BanknotesIcon className="size-5" />,
  },
  {
    path: '/accounts',
    label: t('app-sidebar.accounts-label'),
    icon: <CreditCardIcon className="size-5" />,
  },
  {
    path: '/budgets',
    label: t('app-sidebar.budgets-label'),
    icon: <ChartPieIcon className="size-5" />,
  },
  {
    path: '/reports',
    label: t('app-sidebar.reports-label'),
    icon: <ArrowTrendingUpIcon className="size-5" />,
  },
  {
    path: '/settings',
    label: t('app-sidebar.settings-label'),
    icon: <Cog6ToothIcon className="size-5" />,
    items: [
      {
        path: '/settings/general',
        label: t('app-sidebar.settings-general-label'),
      },
      {
        path: '/settings/team',
        label: t('app-sidebar.settings-team-label'),
      },
    ],
  },
]

type Props = {
  user: {
    name: string
    email: string
    avatar: string
  }
}

export function AppSidebar({ user }: Props) {
  const { t } = useTranslation('components')
  const links = getLinks(t)

  return (
    <Sidebar>
      <SidebarHeader>
        <SidebarGroup>
          <h1 className="flex h-[60px] items-center gap-4 text-xl font-bold">
            <ShellIcon className="size-8 text-primary" />
            {
              // eslint-disable-next-line i18next/no-literal-string
            }
            Finances
          </h1>
        </SidebarGroup>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            {links.map((link) => (
              <Collapsible
                defaultOpen
                key={link.path}
                className="group/collapsible w-full"
              >
                <SidebarMenuItem>
                  {link.items ? (
                    <>
                      <CollapsibleTrigger className="w-full" asChild>
                        <SidebarMenuButton>
                          <span className="text-muted-foreground">
                            {link.icon}
                          </span>
                          {link.label}
                          <ChevronDown className="ml-auto h-4 w-4" />
                        </SidebarMenuButton>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <SidebarMenuSub>
                          {link.items.map((subItem) => (
                            <SidebarMenuSubItem key={subItem.path}>
                              <NavLink
                                to={subItem.path}
                                prefetch="intent"
                                className={({ isPending }) =>
                                  cn(isPending && 'opacity-90')
                                }
                              >
                                {({ isActive }) => (
                                  <SidebarMenuSubButton isActive={isActive}>
                                    <span>{subItem.label}</span>
                                  </SidebarMenuSubButton>
                                )}
                              </NavLink>
                            </SidebarMenuSubItem>
                          ))}
                        </SidebarMenuSub>
                      </CollapsibleContent>
                    </>
                  ) : (
                    <NavLink
                      to={link.path}
                      prefetch="intent"
                      className={({ isPending }) =>
                        cn('flex gap-5', isPending && 'opacity-90')
                      }
                    >
                      {({ isActive }) => (
                        <SidebarMenuButton
                          isActive={isActive}
                          asChild
                          className="py-4"
                        >
                          <span>
                            <span
                              className={cn(
                                'text-muted-foreground',
                                isActive && 'text-primary',
                              )}
                            >
                              {link.icon}
                            </span>
                            {link.label}
                          </span>
                        </SidebarMenuButton>
                      )}
                    </NavLink>
                  )}
                </SidebarMenuItem>
              </Collapsible>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  )
}
