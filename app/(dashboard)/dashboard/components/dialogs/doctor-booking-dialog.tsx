"use client";

import {useState} from "react";
import {toast} from "sonner";
import {Doctor} from "@/validation/doctors/schemas/doctor.schema";
import {useToggleDoctorBooking} from "@/hooks/doctors/useToggleDoctorBooking";
import {Button} from "@/components/ui/button";
import {Checkbox} from "@/components/ui/checkbox";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import {Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle} from "@/components/ui/dialog";
import {DropdownMenuItem} from "@/components/ui/dropdown-menu";

const adenToday = () => new Intl.DateTimeFormat("en-CA", {timeZone: "Asia/Aden", year: "numeric", month: "2-digit", day: "2-digit"}).format(new Date());
const isOpen = (doctor: Doctor) => doctor.is_booking_open !== false || Boolean(doctor.booking_reopen_at && new Date(doctor.booking_reopen_at).getTime() <= Date.now());

/** Admin booking action with server-confirmed suspension/reopening messaging. */
export function DoctorBookingDialog({doctor}: {doctor: Doctor}) {
    const [open, setOpen] = useState(false);
    const [success, setSuccess] = useState<any>(null);
    const [indefinite, setIndefinite] = useState(false);
    const [date, setDate] = useState("");
    const mutation = useToggleDoctorBooking();
    const bookingOpen = isOpen(doctor);
    const confirm = async () => {
        if (bookingOpen && !indefinite && (!date || date < adenToday())) return;
        try {
            const response = await mutation.mutateAsync({id: doctor.doctor_id, reopenDate: bookingOpen && !indefinite ? date : undefined});
            setOpen(false);
            if (bookingOpen) setSuccess(response.data ?? {});
            else toast.success("تم فتح استقبال الحجوزات لهذا الطبيب بنجاح.");
        } catch (error: any) {
            toast.error(error.response?.data?.message ?? "تعذر تغيير حالة الحجوزات.");
        }
    };
    const cancelled = success?.cancelled_appointments_count;
    return <><DropdownMenuItem onSelect={(event) => {event.preventDefault(); setOpen(true);}} className={bookingOpen ? "text-red-600" : "text-green-600"}>{bookingOpen ? "إيقاف استقبال الحجوزات" : "فتح استقبال الحجوزات"}</DropdownMenuItem>
        <Dialog open={open} onOpenChange={setOpen}><DialogContent dir="rtl"><DialogHeader><DialogTitle>{bookingOpen ? "إيقاف استقبال حجوزات الطبيب" : "فتح استقبال حجوزات الطبيب"}</DialogTitle><DialogDescription>{bookingOpen ? `حدد تاريخ انتهاء الإيقاف للطبيب ${doctor.full_name}، أو اختر إيقافًا مفتوحًا.` : "هل تريد السماح باستقبال حجوزات جديدة لهذا الطبيب مجددًا؟"}</DialogDescription></DialogHeader>
            {bookingOpen && <div className="space-y-4"><div className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900"><p className="font-semibold">تنبيه مهم</p><p>عند تأكيد إيقاف استقبال الحجوزات، سيتم إلغاء الحجوزات المتأثرة بفترة الإيقاف، وإرسال إشعارات إلى المرضى المعنيين.</p></div><div className="space-y-2"><Label>تاريخ انتهاء الإيقاف</Label><Input type="date" min={adenToday()} value={date} disabled={indefinite} onChange={(event) => setDate(event.target.value)} dir="ltr" /></div><Label className="flex items-center gap-2"><Checkbox checked={indefinite} onCheckedChange={(checked) => setIndefinite(checked === true)} />إيقاف مفتوح (لأجل غير محدد)</Label></div>}
            <DialogFooter><Button variant="outline" onClick={() => setOpen(false)}>إلغاء</Button><Button disabled={mutation.isPending || (bookingOpen && !indefinite && (!date || date < adenToday()))} onClick={confirm}>{mutation.isPending ? "جارٍ التنفيذ..." : bookingOpen ? "تأكيد الإيقاف" : "تأكيد الفتح"}</Button></DialogFooter></DialogContent></Dialog>
        <Dialog open={Boolean(success)} onOpenChange={() => setSuccess(null)}><DialogContent dir="rtl"><DialogHeader><DialogTitle>تم إيقاف استقبال الحجوزات بنجاح</DialogTitle><DialogDescription>{cancelled === 0 ? "تم إيقاف استقبال الحجوزات بنجاح، ولم توجد حجوزات تستدعي الإلغاء." : typeof cancelled === "number" ? `تم إلغاء ${cancelled} حجوزات متأثرة بفترة الإيقاف.` : "تم إيقاف استقبال الحجوزات لهذا الطبيب. تمت جدولة إشعارات المرضى المتأثرين للإرسال عند توفرها."}</DialogDescription></DialogHeader><DialogFooter><Button onClick={() => setSuccess(null)}>حسنًا</Button></DialogFooter></DialogContent></Dialog></>;
}
