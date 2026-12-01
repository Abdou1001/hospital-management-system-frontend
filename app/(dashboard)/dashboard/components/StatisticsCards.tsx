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
        <Card key={data.id} className="min-w-0 gap-2 sm:gap-3">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 p-2.5 pb-1 sm:p-6 sm:pb-1">
                <CardTitle className="min-w-0 text-[10px] font-bold leading-4 sm:text-sm">{data.name}</CardTitle>
                {/* Icon */}
                <data.icon className="size-8 shrink-0 rounded-full border-2 border-gray-300 p-1.5 text-muted-foreground sm:size-10 sm:p-2" />
            </CardHeader>

            {/* Content */}
            <CardContent className="p-2.5 pt-1 sm:p-6 sm:pt-1">
                <div className="mb-1 truncate text-center text-lg font-bold sm:mb-2 sm:text-2xl">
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
