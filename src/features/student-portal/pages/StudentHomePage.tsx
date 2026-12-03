import * as React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  GraduationCap,
  Loader2,
  RefreshCw,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Label } from '@/components/ui/input';
import { Alert } from '@/components/ui/alert';
import { formatLocalDate } from '@/lib/utils';
import { ApiError } from '@/lib/api/error-parser';
import {
  useStudentHomeQuery,
  useStudentSubjectsQuery,
  useStudentTrendsQuery,
} from '../api/studentPortalApi';

export function StudentHomePage() {
  const [selectedSubjectId, setSelectedSubjectId] = React.useState<string>('');

  const {
    data: homeData,
    isLoading: isLoadingHome,
    isError: isHomeError,
    error: homeError,
    refetch: refetchHome,
  } = useStudentHomeQuery();

  const { data: subjects = [] } = useStudentSubjectsQuery();

  const {
    data: trends = [],
    isLoading: isLoadingTrends,
    isError: isTrendsError,
    error: trendsError,
    refetch: refetchTrends,
  } = useStudentTrendsQuery(selectedSubjectId || undefined);

  if (isLoadingHome && !homeData) {
    return (
      <div className="mx-auto flex h-64 max-w-6xl items-center justify-center gap-2 text-text-secondary">
        <Loader2 className="h-5 w-5 animate-spin text-brand" strokeWidth={1.75} aria-hidden="true" />
        <span className="text-sm">Öğrenci ana sayfası yükleniyor...</span>
      </div>
    );
  }

  if (isHomeError) {
    return (
      <div className="mx-auto max-w-6xl space-y-4">
        <div role="alert">
          <Alert variant="destructive" title="Ana Sayfa Verileri Yüklenemedi">
            {homeError instanceof ApiError
              ? homeError.message
              : 'Öğrenci özet bilgileri alınırken bir hata oluştu.'}
          </Alert>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => refetchHome()}
          className="gap-1.5"
        >
          <RefreshCw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          Tekrar Dene
        </Button>
      </div>
    );
  }

  const latestExam = homeData?.latestExam ?? null;
  const recentBadges = homeData?.recentBadges ?? [];
  const maxTrendNet = Math.max(
    1,
    ...trends.map((pt) => Number(pt.netScore) || 0)
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Page Header — directly on bg-canvas, separated by subtle bottom hairline */}
      <header className="flex flex-col gap-4 border-b border-border-subtle pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-[-0.02em] text-text-primary">
              Hoş Geldin, {homeData?.studentName || 'Öğrenci'}
            </h1>
            <Badge variant="secondary" className="gap-1.5">
              <GraduationCap className="h-3.5 w-3.5 text-brand" strokeWidth={1.75} aria-hidden="true" />
              {homeData?.classroomName || 'Sınıf Atanmamış'}
            </Badge>
          </div>
          <p className="max-w-2xl text-sm text-text-secondary">
            Sınav sonuçlarını girebilir, öğretmen onay durumunu takip edebilir ve yapay zeka destekli
            karnelerini inceleyebilirsin.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link to="/student/exams">
            <Button size="sm" className="gap-1.5">
              <BookOpen className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              Sınavlarım ve Sonuç Girişi
            </Button>
          </Link>
          <Link to="/student/profile">
            <Button variant="outline" size="sm">
              Profilim
            </Button>
          </Link>
        </div>
      </header>

      {/* Asymmetric 12-Column Grid: Primary Focus (8) & Compact Badges Sidebar (4) */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Latest Finalized Exam Card — Single flat Card with 3 clean bands */}
        <Card className="overflow-hidden lg:col-span-8">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Trophy className="h-[18px] w-[18px] text-brand" strokeWidth={1.75} aria-hidden="true" />
                <CardTitle as="h2">Son Kesinleşen Sınav Performansı</CardTitle>
              </div>
              {latestExam ? (
                <Badge variant="success">Kesinleşti</Badge>
              ) : (
                <Badge variant="secondary">Veri Yok</Badge>
              )}
            </div>
            <CardDescription>
              Öğretmen onayından geçmiş ve sıralaması hesaplanmış en güncel sınav sonucunuz.
            </CardDescription>
          </CardHeader>

          {latestExam ? (
            <>
              <div className="grid grid-cols-1 divide-y divide-border-subtle border-y border-border-subtle bg-surface-subtle/40 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                <div className="flex flex-col justify-center gap-1.5 p-5">
                  <span className="text-[11px] font-medium uppercase tracking-[0.04em] text-text-secondary">
                    Sınav
                  </span>
                  <h3 className="text-sm font-semibold leading-snug text-text-primary">
                    {latestExam.title}
                  </h3>
                  <div className="flex items-center gap-1.5 font-mono text-xs tabular-nums text-text-secondary">
                    <Calendar className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    <span>{formatLocalDate(latestExam.examDate)}</span>
                  </div>
                </div>

                <div className="flex flex-col justify-center gap-1 p-5">
                  <span className="text-[11px] font-medium uppercase tracking-[0.04em] text-text-secondary">
                    Toplam Net
                  </span>
                  <span className="font-mono text-2xl font-semibold tabular-nums tracking-tight text-brand">
                    {Number(latestExam.netScore).toFixed(2)}
                  </span>
                </div>

                <div className="flex flex-col justify-center gap-1 p-5">
                  <span className="text-[11px] font-medium uppercase tracking-[0.04em] text-text-secondary">
                    Yüzdelik Dilim
                  </span>
                  <span className="font-mono text-2xl font-semibold tabular-nums tracking-tight text-success-text">
                    {latestExam.percentile != null
                      ? `%${Number(latestExam.percentile).toFixed(2)}`
                      : '—'}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end px-5 py-3.5">
                <Link to={`/student/exams/${latestExam.examId}/dashboard`}>
                  <Button variant="outline" size="sm" className="gap-1.5 text-xs">
                    Detaylı Karne ve AI Raporunu Gör
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  </Button>
                </Link>
              </div>
            </>
          ) : (
            <CardContent>
              <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border-strong bg-surface-subtle/40 px-6 py-8 text-center">
                <Trophy className="h-6 w-6 text-text-muted" strokeWidth={1.75} aria-hidden="true" />
                <p className="text-sm font-medium text-text-primary">
                  Henüz kesinleşmiş sınav sonucunuz bulunmuyor
                </p>
                <p className="max-w-sm text-xs leading-relaxed text-text-secondary">
                  Açık sınavlara doğru/yanlış sonuçlarınızı girdikten ve öğretmeniniz onayladıktan sonra
                  sınav karneniz burada yer alacaktır.
                </p>
              </div>
            </CardContent>
          )}
        </Card>

        {/* Recent Badges Compact Sidebar */}
        <Card className="overflow-hidden lg:col-span-4">
          <CardHeader className="border-b border-border-subtle pb-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Award className="h-[18px] w-[18px] text-brand" strokeWidth={1.75} aria-hidden="true" />
                <CardTitle as="h2">Kazanılan Son Rozetler</CardTitle>
              </div>
              <Badge variant="outline" className="font-mono tabular-nums">
                {recentBadges.length} Rozet
              </Badge>
            </div>
            <CardDescription>
              Sınav başarılarınıza göre kazandığınız motivasyon rozetleri.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-0">
            {recentBadges.length > 0 ? (
              <ul className="divide-y divide-border-subtle">
                {recentBadges.map((badge, idx) => (
                  <li
                    key={`${badge.code || badge.title}-${idx}`}
                    className="flex items-start gap-3 px-5 py-3.5 transition-colors hover:bg-surface-subtle/50"
                  >
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-warning-border bg-warning-bg text-warning-text">
                      <Award className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p className="truncate text-xs font-semibold text-text-primary">
                        {badge.title}
                      </p>
                      {badge.examTitle ? (
                        <p className="truncate text-[11px] font-medium text-text-secondary">
                          {badge.examTitle}
                        </p>
                      ) : null}
                      {badge.description ? (
                        <p className="line-clamp-2 text-xs leading-relaxed text-text-secondary">
                          {badge.description}
                        </p>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex flex-col items-center justify-center gap-1.5 px-5 py-6 text-center">
                <Award className="h-5 w-5 text-text-muted" strokeWidth={1.75} aria-hidden="true" />
                <p className="text-xs text-text-secondary">Henüz kazanılmış rozet bulunmuyor.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Net Score & Percentile Trend Section — Structured Columnar List */}
      <Card className="overflow-hidden">
        <CardHeader className="flex flex-col gap-3 border-b border-border-subtle pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-[18px] w-[18px] text-brand" strokeWidth={1.75} aria-hidden="true" />
              <CardTitle as="h2">Net ve Yüzdelik Dilim Gelişim Grafiği</CardTitle>
            </div>
            <CardDescription>
              Kesinleşen sınavlardaki genel veya ders bazlı net gelişiminiz.
            </CardDescription>
          </div>

          <div className="w-full space-y-1.5 sm:w-64">
            <Label htmlFor="trend-subject-filter" className="text-xs text-text-secondary">
              Ders Filtresi
            </Label>
            <Select
              id="trend-subject-filter"
              value={selectedSubjectId}
              onChange={(e) => setSelectedSubjectId(e.target.value)}
            >
              <option value="">Genel Toplam Net (Tüm Dersler)</option>
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.name}
                </option>
              ))}
            </Select>
          </div>
        </CardHeader>

        {isLoadingTrends ? (
          <CardContent className="p-5">
            <div className="flex h-36 items-center justify-center gap-2 text-sm text-text-secondary">
              <Loader2 className="h-5 w-5 animate-spin text-brand" strokeWidth={1.75} aria-hidden="true" />
              <span>Gelişim verileri yükleniyor...</span>
            </div>
          </CardContent>
        ) : isTrendsError ? (
          <CardContent className="space-y-3 p-5">
            <div role="alert">
              <Alert variant="destructive" title="Trend Verileri Alınamadı">
                {trendsError instanceof ApiError
                  ? trendsError.message
                  : 'Gelişim grafiği verileri yüklenirken hata oluştu.'}
              </Alert>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => refetchTrends()}
              className="gap-1.5 text-xs"
            >
              <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              Tekrar Dene
            </Button>
          </CardContent>
        ) : trends.length === 0 ? (
          <CardContent className="p-5">
            <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border-strong bg-surface-subtle/40 px-6 py-10 text-center">
              <TrendingUp className="h-6 w-6 text-text-muted" strokeWidth={1.75} aria-hidden="true" />
              <p className="text-sm font-medium text-text-primary">
                Seçilen filtre için henüz trend verisi bulunmuyor
              </p>
              <p className="max-w-md text-xs leading-relaxed text-text-secondary">
                Onaylanmış ve kesinleştirilmiş sınav sonuçlarınız oluştuğunda gelişim grafiğiniz burada
                görüntülenecektir.
              </p>
            </div>
          </CardContent>
        ) : (
          <CardContent className="p-0">
            <div className="hidden grid-cols-12 items-center gap-4 border-b border-border-subtle bg-surface-subtle px-5 py-2.5 text-xs font-medium uppercase tracking-[0.04em] text-text-secondary sm:grid">
              <span className="col-span-4">Sınav</span>
              <span className="col-span-5">Net Gelişimi</span>
              <span className="col-span-3 text-right">Net / Dilim</span>
            </div>
            <div className="divide-y divide-border-subtle">
              {trends.map((point) => {
                const netVal = Number(point.netScore) || 0;
                const widthPercent = Math.min(
                  100,
                  Math.max(8, Math.round((netVal / maxTrendNet) * 100))
                );

                return (
                  <div
                    key={`${point.examId}-${point.examDate}`}
                    className="grid grid-cols-1 gap-2.5 px-5 py-3.5 transition-colors hover:bg-surface-subtle/50 sm:grid-cols-12 sm:items-center sm:gap-4"
                  >
                    <div className="min-w-0 sm:col-span-4">
                      <p className="truncate text-sm font-medium text-text-primary">
                        {point.examName}
                      </p>
                      <p className="font-mono text-xs tabular-nums text-text-secondary">
                        {formatLocalDate(point.examDate)}
                      </p>
                    </div>

                    <div className="sm:col-span-5">
                      <div className="h-2 w-full overflow-hidden rounded-full bg-surface-subtle">
                        <div
                          className="h-full rounded-full bg-brand transition-all"
                          style={{ width: `${widthPercent}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2.5 font-mono tabular-nums sm:col-span-3 sm:justify-end">
                      <span className="text-sm font-semibold text-text-primary">
                        {netVal.toFixed(2)} Net
                      </span>
                      {point.percentile != null ? (
                        <Badge variant="outline" className="text-[11px] font-mono tabular-nums">
                          Dilim: %{Number(point.percentile).toFixed(2)}
                        </Badge>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        )}
      </Card>
    </div>
  );
}

