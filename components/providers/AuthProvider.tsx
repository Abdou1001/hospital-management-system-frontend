"use client";

import {useEffect} from "react";
import {useRouter} from "next/navigation";
import {useQueryClient} from "@tanstack/react-query";
import {useCurrentUser} from "@/hooks/auth/useCurrentUser";
import {useAuth} from "@/hooks/auth/useAuth";
import {Button} from "../ui/button";
import {Spinner} from "../ui/spinner";
import {isSessionInvalid} from "@/lib/api-error";

export default function AuthProvider({children}: {children: React.ReactNode}) {
    const {data, isLoading, isError, error, refetch} = useCurrentUser();
    const {setUser, clearUser} = useAuth();
    const router = useRouter();
    const queryClient = useQueryClient();


    useEffect(() => {
        if (isLoading) return;

        if (data) {
            setUser(data);
        } else if (isError && isSessionInvalid(error)) {
            queryClient.cancelQueries();
            queryClient.clear();
            clearUser();
            router.replace("/login");
        }
    }, [data, isLoading, isError, error, setUser, clearUser, queryClient, router]);

    if (isLoading) {
        return (
            <div className="w-full h-[100dvh] flex justify-center items-center">
                <Spinner className="size-8" />
            </div>
        );
    }

    if (isError) {
        if (isSessionInvalid(error)) {
            return <div className="flex h-[100dvh] items-center justify-center"><Spinner className="size-8" /></div>;
        }

        return <div className="flex h-[100dvh] flex-col items-center justify-center gap-3 p-4 text-center"><p className="text-sm text-muted-foreground">تعذر التحقق من الجلسة بسبب مشكلة في الاتصال. حاول مرة أخرى.</p><Button type="button" onClick={() => refetch()}>إعادة المحاولة</Button></div>;
    }

    return <>{children}</>;
}
