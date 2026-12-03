"use client";

import {useEffect, useMemo, useState} from "react";
import {ChevronDown, Loader2, X} from "lucide-react";
import {User} from "@/validation/users/schemas/user.schema";
import {useAssignReceptionRole, useChangeRoleUsers, useReceptionPermissions, useUpdateReceptionPermissions} from "@/hooks/users/useEditUser";
import {useDoctors} from "@/hooks/doctors/useDoctors";
import {DOCTOR_FILTERS} from "@/types/filter";
import {Badge} from "@/components/ui/badge";
import {Button} from "@/components/ui/button";
import {Checkbox} from "@/components/ui/checkbox";
import {Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList} from "@/components/ui/command";
import {Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger} from "@/components/ui/dialog";
import {DropdownMenuItem} from "@/components/ui/dropdown-menu";
import {Popover, PopoverContent, PopoverTrigger} from "@/components/ui/popover";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";

type EditableRole = "admin" | "reception" | "user";
interface ChangeRoleDialogProps { user: User; }

export function ChangeRoleDialog({user}: ChangeRoleDialogProps) {
    const [open, setOpen] = useState(false);
    const [role, setRole] = useState<EditableRole>(user.role as EditableRole);
    const [doctorIds, setDoctorIds] = useState<number[]>([]);
    const [canAccessAllAppointments, setCanAccessAllAppointments] = useState(false);
    const [doctorsOpen, setDoctorsOpen] = useState(false);
    const [dialogContentElement, setDialogContentElement] = useState<HTMLDivElement | null>(null);
    const isCurrentReception = user.role === "reception";
    const assignments = useReceptionPermissions(user.user_id, open && isCurrentReception);
    const doctorsQuery = useDoctors({...DOCTOR_FILTERS, limit: 100});
    const changeRole = useChangeRoleUsers();
    const assignReception = useAssignReceptionRole();
    const updatePermissions = useUpdateReceptionPermissions();
    const isPending = changeRole.isPending || assignReception.isPending || updatePermissions.isPending;
    const doctors = useMemo(
        () => doctorsQuery.data?.results ?? [],
        [doctorsQuery.data],
    );
    const selectedDoctors = useMemo(() => doctors.filter((doctor) => doctorIds.includes(doctor.doctor_id)), [doctorIds, doctors]);

    useEffect(() => {
        if (open && isCurrentReception && assignments.data) {
            queueMicrotask(() => {
                setDoctorIds([...new Set(assignments.data.results.doctor_ids)]);
                setCanAccessAllAppointments(assignments.data.results.can_access_all_appointments);
            });
        }
    }, [open, isCurrentReception, assignments.data]);

    const toggleDoctor = (id: number) => setDoctorIds((current) => current.includes(id) ? current.filter((doctorId) => doctorId !== id) : [...current, id]);
    const toggleAllAppointments = (checked: boolean) => {
        setCanAccessAllAppointments(checked);
        if (checked) setDoctorIds([]);
    };
    const close = () => !isPending && setOpen(false);
    const handleSubmit = () => {
        if (role === "reception") {
            if (!canAccessAllAppointments && doctorIds.length === 0) return;
            const permissions = {id: user.user_id, doctor_ids: doctorIds, can_access_all_appointments: canAccessAllAppointments};
            (isCurrentReception ? updatePermissions : assignReception).mutate(permissions, {onSuccess: () => setOpen(false)});
            return;
        }
        if (role !== user.role) changeRole.mutate({id: user.user_id, role}, {onSuccess: () => setOpen(false)});
    };

    const receptionLoading = role === "reception" && isCurrentReception && assignments.isLoading;
    const canSave = !isPending && !receptionLoading && (role === "reception" ? (canAccessAllAppointments || doctorIds.length > 0) && !assignments.isError && (canAccessAllAppointments || !doctorsQuery.isError) : role !== user.role);

    const openDialog = () => {
        setRole(user.role as EditableRole);
        setDoctorIds([]);
        setCanAccessAllAppointments(false);
        setOpen(true);
    };

    return <Dialog open={open} onOpenChange={(value) => value ? openDialog() : close()}>
        <DialogTrigger asChild className="justify-center"><DropdownMenuItem onSelect={(event) => { event.preventDefault(); openDialog(); }}>تغيير الصلاحية</DropdownMenuItem></DialogTrigger>
        <DialogContent ref={setDialogContentElement} className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-y-auto sm:max-w-lg" onInteractOutside={(event) => isPending && event.preventDefault()}>
            <DialogHeader><DialogTitle>تغيير صلاحية المستخدم</DialogTitle><DialogDescription>اختر الصلاحية المناسبة لهذا المستخدم.</DialogDescription></DialogHeader>
            <div className="space-y-5 py-2">
                <div className="rounded-lg border bg-muted/40 p-4"><p className="font-medium">{user.full_name}</p><p className="text-sm text-muted-foreground">{user.phone_number}</p></div>
                <div className="space-y-2"><label className="text-sm font-medium">الصلاحية الجديدة</label><Select value={role} onValueChange={(value) => setRole(value as EditableRole)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="admin">مدير النظام</SelectItem><SelectItem value="reception">موظف استقبال</SelectItem><SelectItem value="user">مستخدم</SelectItem></SelectContent></Select></div>
                {role === "reception" && <div className="space-y-3 rounded-lg border p-3 sm:p-4">
                    <div><p className="text-sm font-medium">صلاحيات حجوزات موظف الاستقبال</p><p className="mt-1 text-xs text-muted-foreground">اختر الأطباء الذين يستطيع موظف الاستقبال إدارة حجوزاتهم، أو امنحه وصولًا شاملًا.</p></div>
                    {receptionLoading || (!canAccessAllAppointments && doctorsQuery.isLoading) ? <div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" /> جارٍ تحميل الأطباء...</div> : assignments.isError || (!canAccessAllAppointments && doctorsQuery.isError) ? <p className="text-sm text-destructive">تعذر جلب صلاحيات الاستقبال أو الأطباء. أعد المحاولة لاحقًا.</p> : <>
                        <label className="flex cursor-pointer items-center gap-2 text-sm font-medium"><Checkbox checked={canAccessAllAppointments} onCheckedChange={(checked) => toggleAllAppointments(checked === true)} disabled={isPending} />الوصول إلى جميع الحجوزات</label>
                        {!canAccessAllAppointments && <>
                            <Popover open={doctorsOpen} onOpenChange={setDoctorsOpen}><PopoverTrigger asChild><Button type="button" variant="outline" className="w-full justify-between" disabled={isPending}>اختر الأطباء <ChevronDown className="size-4" /></Button></PopoverTrigger><PopoverContent container={dialogContentElement ?? undefined} align="start" className="w-[min(22rem,calc(100vw-4rem))] p-0"><Command><CommandInput placeholder="ابحث عن طبيب..." /><CommandList className="max-h-72 overflow-y-auto" onWheelCapture={(event) => event.stopPropagation()}><CommandEmpty>لا يوجد أطباء مطابقون.</CommandEmpty><CommandGroup>{doctors.map((doctor) => { const selected = doctorIds.includes(doctor.doctor_id); const departmentNames = doctor.doctor_department.map(({department}) => department.depart_name).join("، "); return <CommandItem key={doctor.doctor_id} value={`${doctor.full_name} ${departmentNames}`} onSelect={() => toggleDoctor(doctor.doctor_id)}><Checkbox checked={selected} aria-label={doctor.full_name} /><span className="flex min-w-0 flex-col"><span>{doctor.full_name}</span><span className="text-xs text-muted-foreground">{departmentNames || "دون قسم"}</span></span></CommandItem>; })}</CommandGroup></CommandList></Command></PopoverContent></Popover>
                            {selectedDoctors.length > 0 && <div className="flex flex-wrap gap-2">{selectedDoctors.map((doctor) => <Badge key={doctor.doctor_id} variant="secondary" className="gap-1 py-1">{doctor.full_name}<button type="button" onClick={() => toggleDoctor(doctor.doctor_id)} aria-label={`إزالة ${doctor.full_name}`} disabled={isPending}><X className="size-3" /></button></Badge>)}</div>}
                            {doctorIds.length === 0 && <p className="text-sm text-destructive">يجب اختيار طبيب واحد على الأقل لموظف الاستقبال.</p>}
                        </>}
                    </>}
                </div>}
            </div>
            <DialogFooter className="gap-2 sm:gap-0"><Button variant="outline" onClick={close} disabled={isPending}>إلغاء</Button><Button onClick={handleSubmit} disabled={!canSave} className="min-w-32">{isPending && <Loader2 className="ml-2 size-4 animate-spin" />}حفظ التغييرات</Button></DialogFooter>
        </DialogContent>
    </Dialog>;
}
