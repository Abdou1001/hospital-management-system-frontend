"use client";

import {useEffect, useMemo, useState} from "react";
import {Check, ChevronDown, Loader2, X} from "lucide-react";
import {User} from "@/validation/users/schemas/user.schema";
import {useAssignReceptionRole, useChangeRoleUsers, useReceptionDepartments, useUpdateReceptionDepartments} from "@/hooks/users/useEditUser";
import {useDepartments} from "@/hooks/departments/useDepartments";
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
    const [departIds, setDepartIds] = useState<number[]>([]);
    const [departmentsOpen, setDepartmentsOpen] = useState(false);
    const isCurrentReception = user.role === "reception";
    const assignments = useReceptionDepartments(user.user_id, open && isCurrentReception);
    const departmentsQuery = useDepartments({limit: 100});
    const changeRole = useChangeRoleUsers();
    const assignReception = useAssignReceptionRole();
    const updateDepartments = useUpdateReceptionDepartments();
    const isPending = changeRole.isPending || assignReception.isPending || updateDepartments.isPending;
    const departments = useMemo(
        () => departmentsQuery.data?.results ?? [],
        [departmentsQuery.data],
    );
    const selectedDepartments = useMemo(() => departments.filter((department) => departIds.includes(department.depart_id)), [departIds, departments]);

    useEffect(() => {
        if (open && isCurrentReception && assignments.data) {
            queueMicrotask(() => {
                setDepartIds([...new Set(assignments.data.results.map((department) => department.depart_id))]);
            });
        }
    }, [open, isCurrentReception, assignments.data]);

    const toggleDepartment = (id: number) => setDepartIds((current) => current.includes(id) ? current.filter((departId) => departId !== id) : [...current, id]);
    const close = () => !isPending && setOpen(false);
    const handleSubmit = () => {
        if (role === "reception") {
            if (departIds.length === 0) return;
            (isCurrentReception ? updateDepartments : assignReception).mutate({id: user.user_id, depart_ids: departIds}, {onSuccess: () => setOpen(false)});
            return;
        }
        if (role !== user.role) changeRole.mutate({id: user.user_id, role}, {onSuccess: () => setOpen(false)});
    };

    const receptionLoading = role === "reception" && isCurrentReception && assignments.isLoading;
    const canSave = !isPending && !receptionLoading && (role === "reception" ? departIds.length > 0 && !assignments.isError && !departmentsQuery.isError : role !== user.role);

    const openDialog = () => {
        setRole(user.role as EditableRole);
        if (!isCurrentReception) setDepartIds([]);
        setOpen(true);
    };

    return <Dialog open={open} onOpenChange={(value) => value ? openDialog() : close()}>
        <DialogTrigger asChild className="justify-center"><DropdownMenuItem onSelect={(event) => { event.preventDefault(); openDialog(); }}>تغيير الصلاحية</DropdownMenuItem></DialogTrigger>
        <DialogContent className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-y-auto sm:max-w-lg" onInteractOutside={(event) => isPending && event.preventDefault()}>
            <DialogHeader><DialogTitle>تغيير صلاحية المستخدم</DialogTitle><DialogDescription>اختر الصلاحية المناسبة لهذا المستخدم.</DialogDescription></DialogHeader>
            <div className="space-y-5 py-2">
                <div className="rounded-lg border bg-muted/40 p-4"><p className="font-medium">{user.full_name}</p><p className="text-sm text-muted-foreground">{user.phone_number}</p></div>
                <div className="space-y-2"><label className="text-sm font-medium">الصلاحية الجديدة</label><Select value={role} onValueChange={(value) => setRole(value as EditableRole)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="admin">مدير النظام</SelectItem><SelectItem value="reception">موظف استقبال</SelectItem><SelectItem value="user">مستخدم</SelectItem></SelectContent></Select></div>
                {role === "reception" && <div className="space-y-3 rounded-lg border p-3 sm:p-4">
                    <div><p className="text-sm font-medium">الأقسام التابعة لموظف الاستقبال</p><p className="mt-1 text-xs text-muted-foreground">اختر قسمًا واحدًا على الأقل لتحديد الحجوزات التي يستطيع موظف الاستقبال إدارتها.</p></div>
                    {receptionLoading || departmentsQuery.isLoading ? <div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" /> جارٍ تحميل الأقسام...</div> : assignments.isError || departmentsQuery.isError ? <p className="text-sm text-destructive">تعذر جلب الأقسام. أعد المحاولة لاحقًا.</p> : <>
                        <Popover open={departmentsOpen} onOpenChange={setDepartmentsOpen}><PopoverTrigger asChild><Button type="button" variant="outline" className="w-full justify-between" disabled={isPending}>اختر الأقسام <ChevronDown className="size-4" /></Button></PopoverTrigger><PopoverContent align="start" className="w-[min(22rem,calc(100vw-4rem))] p-0"><Command><CommandInput placeholder="ابحث عن قسم..." /><CommandList><CommandEmpty>لا توجد أقسام مطابقة.</CommandEmpty><CommandGroup>{departments.map((department) => { const selected = departIds.includes(department.depart_id); return <CommandItem key={department.depart_id} value={department.depart_name} onSelect={() => toggleDepartment(department.depart_id)}><Checkbox checked={selected} aria-label={department.depart_name} /><span>{department.depart_name}</span>{selected && <Check className="mr-auto size-4" />}</CommandItem>; })}</CommandGroup></CommandList></Command></PopoverContent></Popover>
                        {selectedDepartments.length > 0 && <div className="flex flex-wrap gap-2">{selectedDepartments.map((department) => <Badge key={department.depart_id} variant="secondary" className="gap-1 py-1">{department.depart_name}<button type="button" onClick={() => toggleDepartment(department.depart_id)} aria-label={`إزالة ${department.depart_name}`} disabled={isPending}><X className="size-3" /></button></Badge>)}</div>}
                        {departIds.length === 0 && <p className="text-sm text-destructive">يجب اختيار قسم واحد على الأقل لموظف الاستقبال.</p>}
                    </>}
                </div>}
            </div>
            <DialogFooter className="gap-2 sm:gap-0"><Button variant="outline" onClick={close} disabled={isPending}>إلغاء</Button><Button onClick={handleSubmit} disabled={!canSave} className="min-w-32">{isPending && <Loader2 className="ml-2 size-4 animate-spin" />}حفظ التغييرات</Button></DialogFooter>
        </DialogContent>
    </Dialog>;
}
