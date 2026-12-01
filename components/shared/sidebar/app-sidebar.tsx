import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarHeader,
	SidebarTrigger,
} from "@/components/ui/sidebar";
import Image from "next/image";
import NavMain from "./navMain";
import { NavUser } from "./nav-user";


export function AppSidebar() {
	return (
        <Sidebar collapsible="icon" className="border-l bg-background p-1 shadow-sm" side="right">
            <div className="flex justify-start border-b bg-background p-1">
                <SidebarTrigger className="size-8 p-1 text-xl" />
            </div>
            <SidebarHeader className="overflow-hidden border-b bg-background px-2 py-2 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-1">
                <div className="flex h-16 w-full min-w-0 items-center gap-3 overflow-hidden group-data-[collapsible=icon]:h-8 group-data-[collapsible=icon]:justify-center">
                    <Image
                        src="/hospital_logo.png"
                        alt="شعار المستشفى"
                        width={64}
                        height={64}
                        className="size-14 shrink-0 object-contain transition-[width,height] duration-200 group-data-[collapsible=icon]:size-7"
                    />
                    <div className="min-w-0 text-sm font-bold leading-5 text-foreground group-data-[collapsible=icon]:hidden">
                        لوحة تحكم التطبيق
                    </div>
                </div>
            </SidebarHeader>

            <SidebarContent className="bg-background">
                <NavMain />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}

export default AppSidebar
