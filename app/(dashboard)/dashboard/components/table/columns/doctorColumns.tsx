import {ColumnDef} from "@tanstack/react-table";

import {Avatar, AvatarFallback, AvatarImage} from "@/components/ui/avatar";

import {Doctor} from "@/validation/doctors/schemas/doctor.schema";

import {StatusBadge} from "../badges/StatusBadge";
import {DoctorActions} from "../actions/DoctorActions";
import { Badge } from "@/components/ui/badge";

/** Formats booking reopening timestamps without exposing the API's raw ISO value. */
const formatBookingReopenDate = (value: string) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "مغلق مؤقتًا";

    return `مغلق حتى ${new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Aden",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    }).format(date)}`;
};

/** Renders a centered resource-table heading without changing generic tables. */
const centeredHeader = (label: string) => <div className="text-center">{label}</div>;

/** Resolves a temporary closure locally so an expired API value is never shown as closed. */
const isEffectivelyBookingOpen = (doctor: Doctor) => {
    if (doctor.is_booking_open !== false) return doctor.is_booking_open === true;
    if (!doctor.booking_reopen_at) return false;

    return new Date(doctor.booking_reopen_at).getTime() <= Date.now();
};

export const doctorsColumns: ColumnDef<Doctor>[] = [
    {
        accessorKey: "full_name",
        header: () => centeredHeader("الطبيب"),
        cell: ({row}) => (
            <div className="flex  gap-3 text-right">
                <Avatar className="size-10">
                    <AvatarImage
                        src={
                            row.original.path_image ??
                            (row.original.gender == "ذكر"
                                ? "/male_doctor_img.png"
                                : "/female_doctor_img.png")
                        }
                    />

                    <AvatarFallback>
                        {row.original.full_name.charAt(0)}
                    </AvatarFallback>
                </Avatar>

                <div className="min-w-0">
                    <p className="font-medium">{row.original.full_name}</p>

                    <p className="text-sm text-muted-foreground" dir="ltr">
                        {row.original.phone_number ?? "-"}
                    </p>
                </div>
            </div>
        ),
    },

    {
        accessorKey: "doctor_department",
        header: () => centeredHeader("القسم"),
        cell: ({row}) => {
            const departments = row.original.doctor_department;

            if (!departments.length) {
                return <div className="text-center text-muted-foreground">-</div>;
            }

            return (
                <div className="flex flex-col items-center gap-1">
                    {departments.map((item) => (
                        <span
                            key={item.doctor_deprtment_id}
                            className="rounded-md bg-muted px-2 py-1 text-xs font-medium">
                            {item.department.depart_name}
                        </span>
                    ))}
                </div>
            );
        },
    },

    {
        accessorKey: "gender",
        header: () => centeredHeader("الجنس"),
        cell: ({row}) => <div className="text-center">{row.original.gender}</div>,
    },

    {
        accessorKey: "consultation_fee",
        header: () => centeredHeader("الرسوم (السعر - الخصم)"),
        cell: ({row}) => {
            const discount = row.original.discount_amount ?? 0;
            const finalPrice = row.original.consultation_fee - discount;
            return <div className="space-y-0.5 text-center text-sm tabular-nums" dir="ltr">
                <p>{row.original.consultation_fee.toLocaleString()}</p>
                <p className={discount === 0 ? "text-muted-foreground" : "text-destructive"}>{discount === 0 ? "0" : `-${discount.toLocaleString()}`}</p>
                <p className="font-semibold">{finalPrice.toLocaleString()}</p>
            </div>;
        },
    },

    {
        accessorKey: "status",
        header: () => centeredHeader("حالة الطبيب"),
        cell: ({row}) => <div className="flex justify-center"><StatusBadge status={row.original.status} /></div>,
    },

    {
        id: "booking",
        header: () => centeredHeader("هل يقبل حجوزات؟"),
        cell: ({row}) => {
            if (row.original.is_booking_open === undefined) return <div className="text-center text-muted-foreground">غير متاح</div>;
            const open = isEffectivelyBookingOpen(row.original);
            return <div className="flex flex-col items-center space-y-1 whitespace-nowrap"><Badge variant={open ? "default" : "secondary"}>{open ? "نعم" : "لا"}</Badge>{!open && <p className="text-xs text-muted-foreground">{row.original.booking_reopen_at ? formatBookingReopenDate(row.original.booking_reopen_at) : "مغلق حتى إشعار آخر"}</p>}</div>;
        },
    },

    {
        accessorKey: "is_hidden",
        header: () => centeredHeader("الظهور"),

        cell: ({row}) => (
            <div className="flex justify-center"><Badge
                className={
                    row.original.is_hidden
                        ? "bg-red-100 text-red-700 hover:bg-red-100 text-center"
                        : "bg-green-100 text-green-700 hover:bg-green-100"
                }>
                {row.original.is_hidden ? "مخفي" : "ظاهر"}
            </Badge></div>
        ),
    },

    {
        id: "actions",
        header: () => centeredHeader("الإجراءات"),
        cell: ({row}) => <div className="flex justify-center"><DoctorActions doctor={row.original} /></div>,
        enableSorting: false,
        enableHiding: false,
    },
];
