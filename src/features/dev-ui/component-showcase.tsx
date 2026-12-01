import { zodResolver } from '@hookform/resolvers/zod';
import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { EmptyState, ErrorState } from '@/components/common/feedback-state';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Toast, ToastProvider, ToastViewport } from '@/components/ui/toast';

const previewSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Nhập ít nhất 2 ký tự.')
    .max(80, 'Nhập tối đa 80 ký tự.'),
  experience: z.string().min(1, 'Chọn một cấp độ.'),
});
type PreviewForm = z.infer<typeof previewSchema>;

function FormPreview() {
  const [saved, setSaved] = useState<PreviewForm | null>(null);
  const [toast, setToast] = useState('');
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PreviewForm>({
    resolver: zodResolver(previewSchema),
    defaultValues: { name: '', experience: '' },
  });

  return (
    <ToastProvider duration={6500}>
      <div className="grid gap-5 rounded-xl border border-border bg-background p-4 sm:p-5">
        <form
          className="grid max-w-xl gap-4"
          noValidate
          onSubmit={handleSubmit((data) => {
            setSaved(data);
            setToast('Đã lưu thông tin xem trước');
          })}
        >
          <Field
            label="Tên hiển thị"
            hint="Dùng tên hư cấu cho bản xem trước."
            error={errors.name?.message}
          >
            {(control) => (
              <Input
                {...control}
                {...register('name')}
                autoComplete="off"
                required
              />
            )}
          </Field>
          <Field label="Cấp độ học tập" error={errors.experience?.message}>
            {(control) => (
              <Select {...control} {...register('experience')} required>
                <option value="">Chọn cấp độ</option>
                <option value="Cơ bản">Cơ bản</option>
                <option value="Trung cấp">Trung cấp</option>
                <option value="Nâng cao">Nâng cao</option>
              </Select>
            )}
          </Field>
          <div className="flex flex-wrap gap-2">
            <Button type="submit">Lưu bản xem trước</Button>
            <ConfirmDialog
              trigger={<Button variant="outline">Đặt lại biểu mẫu</Button>}
              title="Đặt lại thông tin mẫu?"
              description="Thao tác này xóa thông tin bản xem trước trên trang."
              confirmLabel="Đặt lại"
              onConfirm={() => {
                reset();
                setSaved(null);
                setToast('Đã đặt lại biểu mẫu');
              }}
            />
          </div>
        </form>
        {saved && (
          <p className="text-sm wrap-anywhere text-success">
            Bản xem trước đã lưu · {saved.name} · {saved.experience}
          </p>
        )}
      </div>
      <Toast
        title={toast}
        open={Boolean(toast)}
        onOpenChange={(open) => {
          if (!open) setToast('');
        }}
      />
      <ToastViewport />
    </ToastProvider>
  );
}

function StatePreview() {
  const [recovered, setRecovered] = useState(false);
  const recoveryRegion = useRef<HTMLElement>(null);

  function changeRecoveryState(next: boolean) {
    recoveryRegion.current?.focus();
    setRecovered(next);
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <section
        className="grid content-start gap-3 rounded-xl border border-border bg-background p-5"
        aria-busy="true"
        aria-label="Mẫu trạng thái đang tải"
      >
        <p className="font-semibold">Đang tải khóa học</p>
        <Skeleton className="h-24" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-4 w-1/2" />
      </section>
      <EmptyState
        title="Chưa có khóa học"
        description="Danh sách trống sẽ hiển thị tại đây."
      />
      <section
        ref={recoveryRegion}
        aria-label="Khôi phục dữ liệu mẫu"
        tabIndex={-1}
        className="focus-ring rounded-xl md:col-span-2"
      >
        {recovered ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background p-4 text-sm">
            <p role="status" className="font-semibold text-success">
              Đã khôi phục dữ liệu mẫu.
            </p>
            <Button
              variant="outline"
              onClick={() => changeRecoveryState(false)}
            >
              Xem lại trạng thái lỗi
            </Button>
          </div>
        ) : (
          <ErrorState
            title="Không tải được danh sách"
            description="Thử lại để khôi phục trạng thái mẫu."
            onRetry={() => changeRecoveryState(true)}
          />
        )}
      </section>
    </div>
  );
}

export function ComponentShowcase() {
  return (
    <Tabs defaultValue="forms">
      <TabsList aria-label="Ví dụ thành phần">
        <TabsTrigger value="forms">Biểu mẫu</TabsTrigger>
        <TabsTrigger value="states">Trạng thái</TabsTrigger>
        <TabsTrigger value="guides">Accordion</TabsTrigger>
      </TabsList>
      <TabsContent value="forms">
        <FormPreview />
      </TabsContent>
      <TabsContent value="states">
        <StatePreview />
      </TabsContent>
      <TabsContent value="guides">
        <div className="grid gap-4 rounded-xl border border-border bg-background p-4 sm:p-5">
          <div className="flex flex-wrap gap-2">
            <Badge tone="neutral">Bản nháp</Badge>
            <Badge tone="primary">Đang học</Badge>
            <Badge tone="success">Hoàn thành</Badge>
            <Badge tone="warning">Chờ duyệt</Badge>
            <Badge tone="danger">Bị từ chối</Badge>
          </div>
          <Accordion type="single" collapsible defaultValue="layout">
            <AccordionItem value="layout">
              <AccordionTrigger>
                Bố cục thay đổi theo màn hình ra sao?
              </AccordionTrigger>
              <AccordionContent>
                Sidebar mở từ nút menu trên màn hình nhỏ và hiển thị cố định từ
                1024 px.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="keyboard">
              <AccordionTrigger>
                Mở và đóng một mục bằng bàn phím
              </AccordionTrigger>
              <AccordionContent>
                Dùng phím mũi tên để chuyển giữa các mục. Nhấn Enter hoặc Space
                để mở mục đang chọn.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </TabsContent>
    </Tabs>
  );
}
