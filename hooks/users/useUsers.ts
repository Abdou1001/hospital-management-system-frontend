import {useQuery} from "@tanstack/react-query";

import { getUsers, GetUsersParams} from "@/api/user.api";

export function useUsers(params: GetUsersParams) {
    return useQuery({
        queryKey: ["users", params],
        queryFn: ({signal}) => getUsers(params, signal),
        staleTime: 1000 * 60 * 2,
    });
}
