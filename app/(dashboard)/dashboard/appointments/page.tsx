"use client";
import HeaderSection from "@/components/shared/headerSection";
import {CardData} from "@/types/data";
import StatisticsCards from "../components/StatisticsCards";
import useShowCards from "@/hooks/home/useShowCards";
import {AppointmentToolbar} from "./_components/appointmentsToolbar";
import {useTableFilters} from "@/hooks/shared/useTableFilters";
import {APPOINTMENT_FILTERS} from "@/types/filter";
import {useAppointments} from "@/hooks/appointments/useAppointments";
import { DataTable } from "../components/table/DataTable";
import { appointmentsColumns } from "../components/table/columns/appointmentsColumns";

const AppointmentsPage = () => {
    const {cardData, isLoading: loading, isError: statisticsError} = useShowCards();
    const {filters, setFilters, searchKeyword, setSearchKeyword} = useTableFilters(APPOINTMENT_FILTERS);
    const {data, isLoading} = useAppointments(filters);

    const cardDataAppointments: CardData[] = cardData.slice(8, 13);

    return (
        <div className="min-w-0">
            <HeaderSection text="إدارة الحجوزات" />

            {/* Cards */}
            {loading ? <div className="mb-5 grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">{Array.from({length: 4}).map((_, index) => <div key={index} className="h-24 animate-pulse rounded-lg bg-muted sm:h-28" />)}</div> : statisticsError ? <div className="mb-5 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-center text-sm text-destructive">تعذر جلب إحصاءات الحجوزات.</div> : <div className="mb-5 grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
                {cardDataAppointments.map((data: CardData) => (
                    <StatisticsCards data={data} key={data.id} />
                ))}
            </div>}

            <AppointmentToolbar
                filters={filters}
                searchKeyword={searchKeyword}
                onSearchKeywordChange={setSearchKeyword}
                onFiltersChange={setFilters}
            />

            <DataTable
                columns={appointmentsColumns}
                data={data?.results ?? []}
                isLoading={isLoading}
                pagination={data?.pagination}
                onPageChange={(page) =>
                    setFilters({
                        page,
                    })
                }
            />
        </div>
    );
};

export default AppointmentsPage;
