"use client";
import {CardData} from "@/types/data";
import dynamic from "next/dynamic";
import StatisticsCards from "./components/StatisticsCards";
import DashboardSkeleton from "./components/DashboardSkeleton";
import HeaderSection from "@/components/shared/headerSection";
import useShowCards from "@/hooks/home/useShowCards";

const AppointmentsChart = dynamic(
    () => import("./components/AppointmentsChart"),
    {
        ssr: false,
        loading: () => <div className="h-[240px] w-full animate-pulse rounded-lg bg-muted sm:h-[320px]" />,
    },
);

export default function Home() {
    const {cardData: data, isLoading, isError} = useShowCards();

    const cardData: CardData[] = data.slice(0,8);
    
    if (isLoading) {
        return <DashboardSkeleton />;
    }
    if (isError) {
        return <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-5 text-center text-sm text-destructive">تعذر جلب إحصاءات لوحة التحكم. يرجى المحاولة لاحقًا.</div>;
    }
    return (
        <div className="home min-w-0">
            <HeaderSection text="أحصائيات" />

            {/* Cards */}
            <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
                {cardData.map((data: CardData) => (
                    <StatisticsCards data={data} key={data.id} />
                ))}
            </div>

            {/* Chart */}
            <div className="w-full h-full mt-5">
                <AppointmentsChart />
            </div>
        </div>
    );
}
