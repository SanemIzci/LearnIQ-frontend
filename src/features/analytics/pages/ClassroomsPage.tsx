import * as React from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  GraduationCap,
  Loader2,
  Plus,
  RefreshCw,
  Users,
} from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAppDispatch, useAppSelector } from '@/store';
import { pushToast } from '@/store/uiSlice';
import { tenantQueryKey } from '@/lib/api/queryClient';
import {
  analyticsApi,
  useAnalyticsClassroomsQuery,
  useAnalyticsSubjectsQuery,
} from '../api/analyticsApi';
import { ObservationDialog } from '../components/ObservationDialog';
import {
  ClassroomCreateDialog,
  ClassroomRosterDialog,
  useCreateClassroomMutation,
  type CreateClassroomFormValues,
} from '@/features/administration';
import type { ObservationFormValues } from '../schemas/observationSchemas';
import type { ClassroomResponse } from '@/types/api';

function formatClassroomDate(value: string): string {
  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (dateOnlyMatch) {
    const [, y, m, d] = dateOnlyMatch;
    return `${d}.${m}.${y}`;
  }

  const parsed = new Date(value);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toLocaleDateString('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }

  const isoPrefixMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(value.trim());
  if (isoPrefixMatch) {
    const [, y, m, d] = isoPrefixMatch;
    return `${d}.${m}.${y}`;
  }

  return value;
}

export function ClassroomsPage() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const tenantId = useAppSelector((state) => state.auth.tenantId);
  const role = useAppSelector((state) => state.auth.user?.role);
  const isAdmin = role === 'ADMIN' || role === 'SUPER_ADMIN';

  const {
    data: classrooms = [],
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useAnalyticsClassroomsQuery();
  const { data: subjects = [] } = useAnalyticsSubjectsQuery();

  const [selectedClassroomForObs, setSelectedClassroomForObs] = React.useState<ClassroomResponse | null>(null);
  const [isCreateClassroomOpen, setIsCreateClassroomOpen] = React.useState(false);
  const [rosterClassroom, setRosterClassroom] = React.useState<ClassroomResponse | null>(null);

  const createClassroomMutation = useCreateClassroomMutation();

  const handleCreateClassroomSubmit = async (values: CreateClassroomFormValues) => {
    await createClassroomMutation.mutateAsync(values);
    dispatch(
      pushToast({
        title: 'Sınıf Oluşturuldu',
        description: `"${values.name}" sınıfı başarıyla kaydedildi.`,
      })
    );
  };

  const handleSaveObservation = async (payload: ObservationFormValues) => {
    if (!selectedClassroomForObs) return;
    await analyticsApi.createObservation(selectedClassroomForObs.id, {
      content: payload.content,
      subjectId: payload.subjectId || undefined,
      examId: payload.examId || undefined,
      tags: payload.tags,
    });
    void queryClient.invalidateQueries({
      queryKey: tenantQueryKey(tenantId, 'classroom-observations', selectedClassroomForObs.id),
    });
    void queryClient.invalidateQueries({
      queryKey: tenantQueryKey(tenantId, 'my-teacher-observations'),
    });
    dispatch(
      pushToast({
        title: 'Gözlem Notu Eklendi',
        description: `"${selectedClassroomForObs.name}" sınıfı için gözlem notu kaydedildi.`,
      })
    );
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Page Header — directly on bg-canvas, separated by subtle bottom hairline */}
      <header className="flex flex-col gap-4 border-b border-border-subtle pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-brand">
            <GraduationCap className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-[0.04em]">
              Sınıf Analitik ve Gözlem Merkezi
            </span>
          </div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-text-primary">
            Sınıflar &amp; Performans Yönetimi
          </h1>
          <p className="max-w-2xl text-sm text-text-secondary">
            Kurumdaki şubeleri inceleyin, başarı analizlerine ulaşın ve öğretmen gözlem notları ekleyin.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="gap-1.5"
          >
            <RefreshCw
              className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`}
              strokeWidth={1.75}
              aria-hidden="true"
            />
            Yenile
          </Button>

          {isAdmin ? (
            <Button
              type="button"
              size="sm"
              onClick={() => setIsCreateClassroomOpen(true)}
              className="gap-1.5"
            >
              <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Yeni Sınıf Tanımla</span>
            </Button>
          ) : null}
        </div>
      </header>

      {/* Classroom List Cards */}
      {isLoading ? (
        <div className="flex h-48 items-center justify-center gap-2 text-sm text-text-secondary">
          <Loader2 className="h-5 w-5 animate-spin text-brand" strokeWidth={1.75} aria-hidden="true" />
          <span>Sınıf listesi yükleniyor...</span>
        </div>
      ) : isError ? (
        <div
          role="alert"
          className="rounded-xl border border-danger-border bg-danger-bg p-6 text-center text-sm text-danger-text"
        >
          <p className="font-semibold">Sınıflar yüklenemedi</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
            className="mt-3"
          >
            Tekrar Dene
          </Button>
        </div>
      ) : classrooms.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border-strong bg-surface-subtle/40 px-6 py-10 text-center">
          <GraduationCap className="h-6 w-6 text-text-muted" strokeWidth={1.75} aria-hidden="true" />
          <p className="text-sm font-medium text-text-primary">Kayıtlı sınıf bulunamadı</p>
          <p className="max-w-md text-xs leading-relaxed text-text-secondary">
            Sınıf kayıtları oluşturulduğunda burada listelenecektir.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {classrooms.map((cls) => (
            <article
              key={cls.id}
              className="flex flex-col justify-between overflow-hidden rounded-xl border border-border-subtle bg-surface transition-colors hover:border-border-strong"
            >
              <div className="p-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                      <GraduationCap className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    </div>
                    <h2 className="truncate font-mono text-lg font-semibold tracking-tight text-text-primary">
                      {cls.name}
                    </h2>
                  </div>
                  <Badge variant="success" className="shrink-0">
                    Aktif Şube
                  </Badge>
                </div>

                {cls.created_at || isAdmin ? (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                    {cls.created_at ? (
                      <span className="font-mono tabular-nums text-text-secondary">
                        Oluşturma: {formatClassroomDate(cls.created_at)}
                      </span>
                    ) : (
                      <span />
                    )}

                    {isAdmin ? (
                      <button
                        type="button"
                        onClick={() => setRosterClassroom(cls)}
                        className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-xs font-medium text-text-secondary transition-colors hover:bg-surface-subtle hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/35"
                      >
                        <Users className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                        <span>Kadro &amp; Öğrenci</span>
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </div>

              {/* Figma Preline Split-Footer Action Band */}
              <div className="grid grid-cols-2 divide-x divide-border-subtle border-t border-border-subtle">
                <button
                  type="button"
                  onClick={() => setSelectedClassroomForObs(cls)}
                  className="inline-flex h-11 w-full items-center justify-center gap-1.5 px-3 text-xs font-medium text-text-secondary transition-colors hover:bg-surface-subtle hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/35"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  <span>Gözlem Ekle</span>
                </button>
                <Link
                  to={`/staff/classrooms/${cls.id}/analytics`}
                  className="inline-flex h-11 w-full items-center justify-center gap-1.5 px-3 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft/60 hover:text-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/35"
                >
                  <BarChart3 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  <span>Analitiği Aç</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Observation Modal */}
      {selectedClassroomForObs ? (
        <ObservationDialog
          open={Boolean(selectedClassroomForObs)}
          onOpenChange={(open) => {
            if (!open) setSelectedClassroomForObs(null);
          }}
          classroomId={selectedClassroomForObs.id}
          classroomName={selectedClassroomForObs.name}
          subjects={subjects}
          onSave={handleSaveObservation}
        />
      ) : null}

      {/* Classroom Creation Modal */}
      <ClassroomCreateDialog
        open={isCreateClassroomOpen}
        onOpenChange={setIsCreateClassroomOpen}
        onSubmit={handleCreateClassroomSubmit}
      />

      {/* Classroom Roster Management Modal */}
      <ClassroomRosterDialog
        open={Boolean(rosterClassroom)}
        onOpenChange={(open) => {
          if (!open) setRosterClassroom(null);
        }}
        classroom={rosterClassroom}
      />
    </div>
  );
}
