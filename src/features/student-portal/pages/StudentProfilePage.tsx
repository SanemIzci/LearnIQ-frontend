import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import {
  Award,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  History,
  RefreshCw,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useAppSelector } from '@/store';
import { ApiError } from '@/lib/api/error-parser';
import {
  studentPortalApi,
  useStudentHistoryQuery,
  useStudentHomeQuery,
} from '../api/studentPortalApi';

function formatDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return new Intl.DateTimeFormat('tr-TR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

export function StudentProfilePage() {
  const user = useAppSelector((state) => state.auth.user);
  const {
    data: homeData,
    isLoading: isHomeLoading,
    isError: isHomeError,
    error: homeError,
    refetch: refetchHome,
    isFetching: isHomeFetching,
  } = useStudentHomeQuery();

  const {
    data: historyData,
    isLoading: isHistoryLoading,
    isError: isHistoryError,
    error: historyError,
    refetch: refetchHistory,
  } = useStudentHistoryQuery(user?.id);

  const [lastUpdatedConsent, setLastUpdatedConsent] = useState<boolean | null>(null);
  const [consentMessage, setConsentMessage] = useState<string | null>(null);
  const [consentError, setConsentError] = useState<string | null>(null);

  const consentMutation = useMutation({
    mutationFn: (consent: boolean) => studentPortalApi.updateLeaderboardConsent(consent),
    onSuccess: (_data, consent) => {
      setConsentError(null);
      setLastUpdatedConsent(consent);
      setConsentMessage(
        consent
          ? 'Sınıf ilk 3 sıralamasında adınızın görünmesine izin verildi.'
          : 'Sınıf ilk 3 sıralamasında adınız anonim ("Gizli Öğrenci") olarak ayarlandı.'
      );
    },
    onError: (err) => {
      setConsentMessage(null);
      if (err instanceof ApiError) {
        setConsentError(err.message);
      } else {
        setConsentError('Görünürlük tercihi güncellenirken bir hata oluştu.');
      }
    },
  });

  const homeErrorMessage =
    homeError instanceof ApiError
      ? homeError.message
      : 'Profil bilgileri yüklenirken bir hata oluştu.';

  const historyErrorMessage =
    historyError instanceof ApiError
      ? historyError.message
      : 'Sınav geçmişi yüklenirken bir hata oluştu.';

  const recentBadges = homeData?.recentBadges ?? [];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header — directly on bg-canvas, separated by subtle bottom hairline */}
      <header className="flex flex-col gap-4 border-b border-border-subtle pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-brand">
            <UserCheck className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-[0.04em]">
              Öğrenci Profili &amp; Gizlilik
            </span>
          </div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-text-primary">
            {homeData?.studentName ?? user?.username ?? 'Öğrenci Profili'}
          </h1>
          <p className="max-w-2xl text-sm text-text-secondary">
            Sınıf bilgilerinizi, liderlik tablosu görünürlük izninizi, kazandığınız rozetleri ve
            sınav sonuç geçmişinizi görüntüleyin.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            void refetchHome();
            void refetchHistory();
          }}
          disabled={isHomeFetching}
          className="gap-1.5 self-start shrink-0 sm:self-auto"
        >
          <RefreshCw
            className={`h-4 w-4 ${isHomeFetching ? 'animate-spin' : ''}`}
            strokeWidth={1.75}
            aria-hidden="true"
          />
          Yenile
        </Button>
      </header>

      {isHomeError ? (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-danger-border bg-danger-bg p-4 text-sm text-danger-text sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <p className="font-semibold">Profil verileri alınamadı</p>
            <p className="mt-0.5 text-xs">{homeErrorMessage}</p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={() => void refetchHome()}>
            Tekrar Dene
          </Button>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2 items-start">
        {/* Identity Summary — 2x2 flush grid with hairline dividers */}
        <Card className="overflow-hidden">
          <CardHeader className="border-b border-border-subtle pb-4">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-[18px] w-[18px] text-brand" strokeWidth={1.75} aria-hidden="true" />
              <CardTitle as="h2">Öğrenci Kimlik &amp; Sınıf Bilgileri</CardTitle>
            </div>
            <CardDescription>
              Kurum tarafından tanımlanan öğrenci ve sınıf kaydınız.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {isHomeLoading ? (
              <div className="space-y-2 p-5" aria-busy="true">
                <div className="h-5 w-48 animate-pulse rounded bg-surface-subtle" />
                <div className="h-4 w-64 animate-pulse rounded bg-surface-subtle" />
              </div>
            ) : (
              <dl className="grid grid-cols-1 divide-y divide-border-subtle sm:grid-cols-2 sm:divide-y-0">
                <div className="p-5 sm:border-b sm:border-r sm:border-border-subtle">
                  <dt className="text-xs font-medium uppercase tracking-[0.04em] text-text-secondary">
                    Ad Soyad
                  </dt>
                  <dd className="mt-1.5 text-sm font-semibold text-text-primary">
                    {homeData?.studentName ?? user?.username ?? '—'}
                  </dd>
                </div>
                <div className="p-5 sm:border-b sm:border-border-subtle">
                  <dt className="text-xs font-medium uppercase tracking-[0.04em] text-text-secondary">
                    Sınıf / Şube
                  </dt>
                  <dd className="mt-1.5 text-sm font-semibold text-text-primary">
                    {homeData?.classroomName ?? 'Sınıf Atanmamış'}
                  </dd>
                </div>
                <div className="p-5 sm:border-r sm:border-border-subtle">
                  <dt className="text-xs font-medium uppercase tracking-[0.04em] text-text-secondary">
                    Kullanıcı Hesabı
                  </dt>
                  <dd className="mt-1.5 break-all font-mono text-xs font-medium text-text-primary">
                    {user?.username ?? '—'}
                  </dd>
                </div>
                <div className="p-5">
                  <dt className="text-xs font-medium uppercase tracking-[0.04em] text-text-secondary">
                    Sonuç Girilen Sınav Sayısı
                  </dt>
                  <dd className="mt-1.5 font-mono text-lg font-semibold tabular-nums text-text-primary">
                    {historyData?.totalExamsTaken ?? 0}
                  </dd>
                </div>
              </dl>
            )}
          </CardContent>
        </Card>

        {/* Leaderboard Consent Card */}
        <Card className="overflow-hidden">
          <CardHeader className="border-b border-border-subtle pb-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-[18px] w-[18px] text-brand" strokeWidth={1.75} aria-hidden="true" />
                <CardTitle as="h2">
                  Liderlik Tablosu İsim Görünürlüğü (KVKK Onayı)
                </CardTitle>
              </div>
              <Badge variant={lastUpdatedConsent === true ? 'success' : 'secondary'}>
                {lastUpdatedConsent === true ? 'Açık' : 'Anonim'}
              </Badge>
            </div>
            <CardDescription>
              Sınıf ilk 3 (Top 3) başarı sıralamasına girdiğinizde adınızın diğer öğrencilere ve
              paylaşılan karnelere açık olarak gösterilip gösterilmeyeceğini belirleyin.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 p-5">
            <div className="space-y-2.5">
              <button
                type="button"
                aria-pressed={lastUpdatedConsent === true}
                disabled={consentMutation.isPending}
                onClick={() => consentMutation.mutate(true)}
                className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left text-sm transition-colors disabled:pointer-events-none disabled:opacity-50 ${
                  lastUpdatedConsent === true
                    ? 'border-brand bg-brand-soft/70 font-semibold text-brand'
                    : 'border-border-subtle bg-surface font-medium text-text-secondary hover:bg-surface-subtle hover:text-text-primary'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Eye className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>Sıralamada Görünür Yap (Açık)</span>
                </span>
                {lastUpdatedConsent === true ? (
                  <Check className="h-4 w-4 shrink-0 text-brand" strokeWidth={1.75} aria-hidden="true" />
                ) : null}
              </button>

              <button
                type="button"
                aria-pressed={lastUpdatedConsent === false}
                disabled={consentMutation.isPending}
                onClick={() => consentMutation.mutate(false)}
                className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left text-sm transition-colors disabled:pointer-events-none disabled:opacity-50 ${
                  lastUpdatedConsent === false
                    ? 'border-brand bg-brand-soft/70 font-semibold text-brand'
                    : 'border-border-subtle bg-surface font-medium text-text-secondary hover:bg-surface-subtle hover:text-text-primary'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <EyeOff className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>Sıralamada Anonimleştir (Kapalı)</span>
                </span>
                {lastUpdatedConsent === false ? (
                  <Check className="h-4 w-4 shrink-0 text-brand" strokeWidth={1.75} aria-hidden="true" />
                ) : null}
              </button>
            </div>

            {consentMessage ? (
              <div
                role="status"
                aria-live="polite"
                className="flex items-center gap-2 rounded-lg border border-success-border bg-success-bg px-3 py-2 text-xs text-success-text"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-success-text" strokeWidth={1.75} aria-hidden="true" />
                <span>{consentMessage}</span>
              </div>
            ) : null}

            {consentError ? (
              <div
                role="alert"
                className="rounded-lg border border-danger-border bg-danger-bg px-3 py-2 text-xs text-danger-text"
              >
                {consentError}
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>

      {/* Earned Badges — Compact card without cardception */}
      <Card className="overflow-hidden">
        <CardHeader className="border-b border-border-subtle pb-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Award className="h-[18px] w-[18px] text-brand" strokeWidth={1.75} aria-hidden="true" />
              <CardTitle as="h2">Kazanılan Rozetler</CardTitle>
            </div>
            <Badge variant="outline" className="font-mono tabular-nums">
              {recentBadges.length} Rozet
            </Badge>
          </div>
          <CardDescription>
            Kesinleşmiş sınavlardaki başarılarınıza göre otomatik olarak verilen rozetler.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {isHomeLoading ? (
            <div className="grid gap-3 p-5 sm:grid-cols-3" aria-busy="true">
              <div className="h-14 animate-pulse rounded-lg bg-surface-subtle" />
              <div className="h-14 animate-pulse rounded-lg bg-surface-subtle" />
              <div className="h-14 animate-pulse rounded-lg bg-surface-subtle" />
            </div>
          ) : recentBadges.length === 0 ? (
            <div className="p-5">
              <div className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-border-strong bg-surface-subtle/40 px-6 py-6 text-center">
                <Award className="h-5 w-5 text-text-muted" strokeWidth={1.75} aria-hidden="true" />
                <p className="text-sm font-medium text-text-primary">
                  Henüz kazanılmış rozet bulunmuyor.
                </p>
              </div>
            </div>
          ) : (
            <ul className="divide-y divide-border-subtle">
              {recentBadges.map((badge) => (
                <li
                  key={`${badge.code}-${badge.awardedAt}`}
                  className="flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-surface-subtle/50"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-warning-border bg-warning-bg text-warning-text">
                      <Award className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-text-primary">
                        {badge.title || badge.code}
                      </p>
                      <p className="font-mono text-xs tabular-nums text-text-secondary">
                        Kazanım: {formatDate(badge.awardedAt)}
                      </p>
                    </div>
                  </div>
                  <Badge variant="success" className="shrink-0">
                    Kazanıldı
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Exam History Table — Full-bleed edge-to-edge table inside Card */}
      <Card className="overflow-hidden">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <History className="h-[18px] w-[18px] text-brand" strokeWidth={1.75} aria-hidden="true" />
            <CardTitle as="h2">Sınav Sonuç Geçmişi</CardTitle>
          </div>
          <CardDescription>
            Sonuç girdiğiniz sınavların net özeti ve sıralama/kesinleşme durumu.
          </CardDescription>
        </CardHeader>
        <CardContent className="border-t border-border-subtle p-0">
          {isHistoryLoading ? (
            <div className="space-y-2 p-5" aria-busy="true">
              <div className="h-10 animate-pulse rounded-lg bg-surface-subtle" />
              <div className="h-10 animate-pulse rounded-lg bg-surface-subtle" />
            </div>
          ) : isHistoryError ? (
            <div className="p-5">
              <div
                role="alert"
                className="flex flex-col gap-3 rounded-xl border border-danger-border bg-danger-bg p-4 text-sm text-danger-text sm:flex-row sm:items-center sm:justify-between"
              >
                <span>{historyErrorMessage}</span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void refetchHistory()}
                >
                  Tekrar Dene
                </Button>
              </div>
            </div>
          ) : !historyData?.examHistory || historyData.examHistory.length === 0 ? (
            <div className="p-5">
              <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border-strong bg-surface-subtle/40 px-6 py-8 text-center">
                <History className="h-6 w-6 text-text-muted" strokeWidth={1.75} aria-hidden="true" />
                <p className="text-sm font-medium text-text-primary">
                  Henüz sonuç girilmiş sınav geçmişiniz bulunmuyor.
                </p>
              </div>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sınav Adı</TableHead>
                  <TableHead>Tarih</TableHead>
                  <TableHead>Durum / Sıralama</TableHead>
                  <TableHead className="text-right">Toplam Net</TableHead>
                  <TableHead className="text-right">İşlem</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {historyData.examHistory.map((item) => {
                  const isRankedAndFinalized = item.classRank != null;
                  return (
                    <TableRow key={item.examId}>
                      <TableCell className="font-medium text-text-primary">
                        {item.examTitle}
                      </TableCell>
                      <TableCell className="font-mono text-xs tabular-nums text-text-secondary whitespace-nowrap">
                        {formatDate(item.examDate)}
                      </TableCell>
                      <TableCell>
                        {isRankedAndFinalized ? (
                          <Badge variant="success" className="font-mono tabular-nums">
                            Kesinleşti (Sınıf #{item.classRank})
                          </Badge>
                        ) : (
                          <Badge variant="secondary">Onay / Kesinleşme Bekliyor</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right font-mono font-semibold tabular-nums text-text-primary">
                        {item.totalScore.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right">
                        {isRankedAndFinalized ? (
                          <Link to={`/student/exams/${item.examId}/dashboard`}>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-8 text-xs hover:border-brand/40 hover:text-brand"
                            >
                              Karneyi Aç
                            </Button>
                          </Link>
                        ) : (
                          <Link to="/student/exams">
                            <Button type="button" variant="ghost" size="sm" className="h-8 text-xs">
                              Sınavlara Git
                            </Button>
                          </Link>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
