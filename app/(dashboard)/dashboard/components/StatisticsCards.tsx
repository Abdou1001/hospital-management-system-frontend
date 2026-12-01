"use client";

import CountUp from "react-countup";
import {formatNumber} from "@/lib/formatNumber";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {CardData} from "@/types/data";

const StatisticsCards = ({data}: {data: CardData}) => {
    return (
        <Card
            key={data.id}
            className="min-w-0 gap-0 overflow-hidden border-border/80 py-0 shadow-sm transition-shadow hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 pb-2 sm:p-5 sm:pb-2">
                <CardTitle className="min-w-0 text-xs font-bold leading-5 sm:text-sm">{data.name}</CardTitle>
                {/* Icon */}
                <data.icon className="size-9 shrink-0 rounded-full border border-primary/20 bg-primary/5 p-2 text-primary sm:size-10" />
            </CardHeader>

            {/* Content */}
            <CardContent className="p-4 pt-0 sm:p-5 sm:pt-0">
                <div className="mb-1 truncate text-center text-2xl font-bold tracking-tight sm:mb-2 sm:text-3xl">
                    <CountUp
                        start={0}
                        end={+data.value}
                        duration={2}
                        separator=","
                        formattingFn={formatNumber}
                    />
                </div>

                {/* Footer */}
                {data.footer && (
                    <CardDescription>{data.footer}</CardDescription>
                )}
            </CardContent>
        </Card>
    );
};

export default StatisticsCards;
