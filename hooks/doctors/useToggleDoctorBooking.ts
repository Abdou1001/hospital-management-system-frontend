import {useMutation, useQueryClient} from "@tanstack/react-query";
import {toggleDoctorBooking} from "@/api/doctor.api";

/** Updates a Doctor's booking state and refreshes list/detail query data. */
export function useToggleDoctorBooking() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({id, reopenDate}: {id: number; reopenDate?: string}) => toggleDoctorBooking(id, reopenDate),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({queryKey: ["doctors"]});
            queryClient.invalidateQueries({queryKey: ["doctor", variables.id]});
            queryClient.invalidateQueries({queryKey: ["appointments"]});
            queryClient.invalidateQueries({queryKey: ["dashboard-statistics"]});
            queryClient.invalidateQueries({queryKey: ["appointments-chart"]});
        },
    });
}
