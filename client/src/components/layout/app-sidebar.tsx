import { Link, useLocation } from "wouter";
import {
  LayoutDashboard,
  CreditCard,
  Users,
  TrendingUp,
  Settings,
  Building2,
  Zap,
  ChevronDown,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

const menuItems = [
  {
    title: "Insights",
    icon: LayoutDashboard,
    url: "/",
    items: [],
  },
  {
    title: "Meu Linkko",
    icon: CreditCard,
    items: [
      { title: "Cartões Digitais", url: "/cards" },
      { title: "Minha Rede", url: "/network" },
    ],
  },
  {
    title: "Marketing",
    icon: Zap,
    items: [
      { title: "Integrações", url: "/marketing/integrations" },
      { title: "QR Codes", url: "/marketing/qr-codes" },
    ],
  },
  {
    title: "Meu Negócio",
    icon: Building2,
    items: [
      { title: "Empresa", url: "/business/company" },
      { title: "Workspaces", url: "/business/workspaces" },
      { title: "Usuários", url: "/business/users" },
    ],
  },
  {
    title: "Analytics",
    icon: TrendingUp,
    url: "/analytics",
    items: [],
  },
  {
    title: "Configurações",
    icon: Settings,
    url: "/settings",
    items: [],
  },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar>
      <SidebarHeader className="border-b px-6 py-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <span className="text-lg font-bold text-primary-foreground">L</span>
          </div>
          <span className="text-xl font-bold">Linkko</span>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => {
                const isActive = item.url ? location === item.url : item.items?.some((sub) => location === sub.url);
                
                if (item.items && item.items.length > 0) {
                  return (
                    <Collapsible key={item.title} defaultOpen={isActive} className="group/collapsible">
                      <SidebarMenuItem>
                        <CollapsibleTrigger asChild>
                          <SidebarMenuButton
                            data-testid={`sidebar-${item.title.toLowerCase().replace(/\s+/g, '-')}`}
                            className="w-full"
                          >
                            <item.icon className="h-4 w-4" />
                            <span>{item.title}</span>
                            <ChevronDown className="ml-auto h-4 w-4 transition-transform group-data-[state=open]/collapsible:rotate-180" />
                          </SidebarMenuButton>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                          <SidebarMenuSub>
                            {item.items.map((subItem) => (
                              <SidebarMenuSubItem key={subItem.url}>
                                <SidebarMenuSubButton
                                  asChild
                                  isActive={location === subItem.url}
                                  data-testid={`sidebar-${subItem.title.toLowerCase().replace(/\s+/g, '-')}`}
                                >
                                  <Link href={subItem.url}>
                                    <span>{subItem.title}</span>
                                  </Link>
                                </SidebarMenuSubButton>
                              </SidebarMenuSubItem>
                            ))}
                          </SidebarMenuSub>
                        </CollapsibleContent>
                      </SidebarMenuItem>
                    </Collapsible>
                  );
                }

                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={location === item.url}
                      data-testid={`sidebar-${item.title.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      <Link href={item.url!}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t p-4">
        <div className="text-xs text-muted-foreground">
          Linkko Platform v1.0
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
