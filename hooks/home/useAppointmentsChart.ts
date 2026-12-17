import {useQuery} from "@tanstack/react-query";
import {appointmentsChart} from "@/api/dashboard.api";

export const useAppointmentsChart = (year: number, month?: number) => {
    return useQuery({
        queryKey: ["appointments-chart", year, month],
        queryFn: () => appointmentsChart(year, month),
        staleTime: 1000 * 30,
    });
};
