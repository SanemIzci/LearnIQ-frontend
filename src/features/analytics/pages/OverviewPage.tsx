import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  GraduationCap,
  Loader2,
  RefreshCw,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useAppSelector } from '@/store';
import { cn } from '@/lib/utils';
import {
  useAdminDashboardQuery,
  useAdminSubjectScorecardQuery,
  useAnalyticsClassroomsQuery,
  useAnalyticsExamsQuery,
} from '../api/analyticsApi';
import { ClassroomComparisonCard } from '../components/ClassroomComparisonCard';

export function OverviewPage() {
  const role = useAppSelector((state) => state.auth.user?.role);
  const isAdmin = role === 'ADMIN' || role === 'SUPER_ADMIN';

  const {
    data: adminDashboard,
    isLoading: isLoadingAdmin,
    isError: isAdminError,
    refetch: refetchAdmin,
  } = useAdminDashboardQuery();

  const { data: subjectScorecard } = useAdminSubjectScorecardQuery();
  const { data: classrooms = [] } = useAnalyticsClassroomsQuery();
  const { data: exams = [] } = useAnalyticsExamsQuery();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Page Header — directly on bg-canvas, separated by subtle bottom hairline */}
      <header className="flex flex-col gap-4 border-b border-border-subtle pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-brand">
            <BarChart3 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-[0.04em]">
              {isAdmin ? 'Kurum & Yönetici Analitiği' : 'Öğretmen Analitik Özeti'}
            </span>
          </div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-text-primary">
            Akademik Genel Bakış &amp; Sınıf Karşılaştırması
          </h1>
          <p className="max-w-3xl text-sm text-text-secondary">
            Kurum genelindeki sınıfların başarı ortalamalarını, sınav katılım oranlarını ve ders bazlı
            performanslarını inceleyin.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            void refetchAdmin();
          }}
          className="gap-1.5 self-start shrink-0 sm:self-auto"
        >
          <RefreshCw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          Yenile
        </Button>
      </header>

      {/* Admin KPI Summary Band (When Admin) */}
      {isAdmin && (
        <>
          {isLoadingAdmin ? (
            <div className="flex h-32 items-center justify-center gap-2 text-sm text-text-secondary">
              <Loader2 className="h-5 w-5 animate-spin text-brand" strokeWidth={1.75} aria-hidden="true" />
              <span>Yönetici analitik panosu yükleniyor...</span>
            </div>
          ) : isAdminError || !adminDashboard ? (
            <div className="rounded-xl border border-border-subtle bg-surface p-4 text-sm text-text-secondary">
              Yönetici analitik panosu verisi henüz hazır değil veya veri bulunmuyor.
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-border-subtle bg-surface">
              <div className="grid grid-cols-1 gap-px bg-border-subtle sm:grid-cols-2 lg:grid-cols-4">
                <div className="bg-surface p-5">
                  <p className="text-xs font-medium uppercase tracking-[0.04em] text-text-secondary">
                    Toplam Sınıf Sayısı
                  </p>
                  <p className="mt-2 font-mono text-2xl font-semibold tabular-nums tracking-tight text-brand">
                    {adminDashboard.classroomCount}
                  </p>
                  <p className="mt-1 text-xs text-text-secondary">Aktif şube ve sınıf mevcudu</p>
                </div>

                <div className="bg-surface p-5">
                  <p className="text-xs font-medium uppercase tracking-[0.04em] text-text-secondary">
                    Pozitif Trend Gösterenler
                  </p>
                  <p className="mt-2 flex items-center gap-1.5 font-mono text-2xl font-semibold tabular-nums tracking-tight text-success-text">
                    <TrendingUp className="h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    {adminDashboard.classrooms.reduce((acc, c) => acc + (c.upTrendCount || 0), 0)}
                  </p>
                  <p className="mt-1 text-xs text-text-secondary">Son sınavda net artıran dersler</p>
                </div>

                <div className="bg-surface p-5">
                  <p className="text-xs font-medium uppercase tracking-[0.04em] text-text-secondary">
                    Gelişim İhtiyacı Olanlar
                  </p>
                  <p className="mt-2 flex items-center gap-1.5 font-mono text-2xl font-semibold tabular-nums tracking-tight text-danger-text">
                    <TrendingDown className="h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    {adminDashboard.classrooms.reduce((acc, c) => acc + (c.downTrendCount || 0), 0)}
                  </p>
                  <p className="mt-1 text-xs text-text-secondary">Son sınavda net düşüşü yaşayanlar</p>
                </div>

                <div className="bg-surface p-5">
                  <p className="text-xs font-medium uppercase tracking-[0.04em] text-text-secondary">
                    Kurum Sınav Sayısı
                  </p>
                  <p className="mt-2 font-mono text-2xl font-semibold tabular-nums tracking-tight text-text-primary">
                    {exams.length}
                  </p>
                  <p className="mt-1 text-xs text-text-secondary">Oluşturulan toplam deneme sınavı</p>
                </div>
              </div>
            </div>
          )}

          {/* Admin Classrooms Performance Grid — Adaptive columns with zero empty gray blocks */}
          {adminDashboard && adminDashboard.classrooms.length > 0 ? (() => {
            const count = adminDashboard.classrooms.length;
            const gridColsClass =
              count === 1
                ? 'grid-cols-1'
                : count === 2
                  ? 'grid-cols-1 md:grid-cols-2'
                  : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';

            return (
              <Card className="overflow-hidden">
                <CardHeader className="border-b border-border-subtle pb-4">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="h-[18px] w-[18px] text-brand" strokeWidth={1.75} aria-hidden="true" />
                    <CardTitle as="h2">Sınıf Bazlı Son Durum ve Başarı Özeti</CardTitle>
                  </div>
                  <CardDescription>
                    Her sınıfın en son sınavdaki başarı karnesi ve güçlü/zayıf ders analizi.
                  </CardDescription>
                </CardHeader>
                <CardContent className="overflow-hidden p-0">
                  <div className={cn('-mb-px -mr-px grid bg-surface', gridColsClass)}>
                    {adminDashboard.classrooms.map((cls) => (
                      <div
                        key={cls.classroomId}
                        className="flex flex-col justify-between border-b border-r border-border-subtle bg-surface transition-colors hover:bg-surface-subtle/25"
                      >
                        <div className="space-y-4 p-5">
                          <div className="flex items-start justify-between gap-2 border-b border-border-subtle pb-3">
                            <div className="min-w-0">
                              <h3 className="truncate text-sm font-semibold text-text-primary">
                                {cls.classroomName}
                              </h3>
                              <p className="truncate text-xs text-text-secondary">
                                {cls.latestExamTitle || 'Sınav verisi yok'}
                              </p>
                            </div>
                            <Badge variant="default" className="shrink-0 font-mono font-semibold tabular-nums">
                              {cls.avgNet != null ? `${Number(cls.avgNet).toFixed(2)} Net` : '—'}
                            </Badge>
                          </div>

                          <div className="grid grid-cols-2 gap-3 text-xs">
                            <div className="space-y-0.5">
                              <span className="block text-[11px] font-medium text-text-secondary">
                                En Başarılı Ders
                              </span>
                              <span className="block truncate font-semibold text-success-text">
                                {cls.bestSubjectName || '—'}
                              </span>
                              <span className="block font-mono text-[11px] tabular-nums text-text-secondary">
                                {cls.bestSubjectNet != null ? `${Number(cls.bestSubjectNet).toFixed(2)} Net` : '—'}
                              </span>
                            </div>

                            <div className="space-y-0.5">
                              <span className="block text-[11px] font-medium text-text-secondary">
                                Gelişim Alanı
                              </span>
                              <span className="block truncate font-semibold text-danger-text">
                                {cls.worstSubjectName || '—'}
                              </span>
                              <span className="block font-mono text-[11px] tabular-nums text-text-secondary">
                                {cls.worstSubjectNet != null ? `${Number(cls.worstSubjectNet).toFixed(2)} Net` : '—'}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between border-t border-border-subtle bg-surface-subtle/35 px-5 py-3 text-xs">
                          <span className="font-mono tabular-nums text-text-secondary">
                            Katılım: %{cls.participationRate != null ? Number(cls.participationRate).toFixed(0) : 0}
                          </span>
                          <Link
                            to={`/staff/classrooms/${cls.classroomId}/analytics`}
                            className={cn(
                              buttonVariants({ variant: 'outline', size: 'sm' }),
                              'h-7 gap-1 px-2.5 text-xs hover:border-brand/40 hover:text-brand'
                            )}
                          >
                            Analitiği Gör
                            <ArrowRight className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })() : null}

          {/* Subject Scorecard (Admin only) — Flush full-bleed Table inside Card */}
          {subjectScorecard && subjectScorecard.subjects.length > 0 ? (
            <Card className="overflow-hidden">
              <CardHeader className="border-b border-border-subtle pb-4">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-[18px] w-[18px] text-brand" strokeWidth={1.75} aria-hidden="true" />
                  <CardTitle as="h2">Ders Performans Karnesi (Tüm Kurum)</CardTitle>
                </div>
                <CardDescription>
                  Kurum genelindeki tüm sınıfların ders bazlı en yüksek, en düşük ve ortalama net puanları.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <caption className="sr-only">Kurum geneli ders başarı karnesi</caption>
                  <TableHeader>
                    <TableRow>
                      <TableHead scope="col">Ders</TableHead>
                      <TableHead scope="col" className="text-right">Sınıf Sayısı</TableHead>
                      <TableHead scope="col" className="text-right">En Yüksek Net</TableHead>
                      <TableHead scope="col" className="text-right">En Düşük Net</TableHead>
                      <TableHead scope="col" className="text-right">Ortalama Net</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {subjectScorecard.subjects.map((sub) => (
                      <TableRow key={sub.subjectId}>
                        <TableCell className="font-semibold text-text-primary">{sub.subjectName}</TableCell>
                        <TableCell className="text-right font-mono text-xs tabular-nums text-text-secondary">
                          {sub.classroomCount}
                        </TableCell>
                        <TableCell className="text-right">
                          <span className="font-mono text-xs font-medium tabular-nums text-success-text">
                            {Number(sub.maxNet).toFixed(2)} Net
                          </span>
                          <span className="ml-1.5 font-sans text-xs font-normal text-text-muted">
                            ({sub.bestClassroomName || '—'})
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <span className="font-mono text-xs font-medium tabular-nums text-danger-text">
                            {Number(sub.minNet).toFixed(2)} Net
                          </span>
                          <span className="ml-1.5 font-sans text-xs font-normal text-text-muted">
                            ({sub.worstClassroomName || '—'})
                          </span>
                        </TableCell>
                        <TableCell className="text-right font-mono font-semibold tabular-nums text-brand">
                          {Number(sub.avgNet).toFixed(2)} Net
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          ) : null}
        </>
      )}

      {/* Classroom Comparison Section (Both Admin and Teacher) */}
      <ClassroomComparisonCard
        availableClassrooms={classrooms}
        availableExams={exams}
      />
    </div>
  );
}
