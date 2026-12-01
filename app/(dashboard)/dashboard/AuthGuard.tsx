"use client";

import {useEffect} from "react";
import {useRouter} from "next/navigation";

import {Spinner} from "@/components/ui/spinner";
import {useAuth} from "@/hooks/auth/useAuth";

type AuthGuardProps = {
    children: React.ReactNode;
    allowedRoles: string[];
};

export default function AuthGuard({children, allowedRoles}: AuthGuardProps) {
    const router = useRouter();
    const {user} = useAuth();

    useEffect(() => {
        if (user && !allowedRoles.includes(user.role)) router.replace("/login");
    }, [allowedRoles, router, user]);

    if (!user) return <Spinner className="m-auto size-8" />;

    if (!allowedRoles.includes(user.role)) {
        return <Spinner className="m-auto size-8" />;
    }

    return <>{children}</>;
}
