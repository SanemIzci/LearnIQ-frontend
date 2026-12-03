import * as React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  Loader2,
  Medal,
  Printer,
  RefreshCw,
  Share2,
  TrendingUp,
  Trophy,
  Users,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert } from '@/components/ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useAppDispatch, useAppSelector } from '@/store';
import { pushToast } from '@/store/uiSlice';
import { formatLocalDate } from '@/lib/utils';
import { ApiError } from '@/lib/api/error-parser';
import {
  studentPortalApi,
  useStudentExamDashboardQuery,
  useStudentHistoryQuery,
} from '../api/studentPortalApi';
import { AiReportCard } from '../components/AiReportCard';

export function StudentExamDashboardPage() {
  const { examId } = useParams<{ examId: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const userId = useAppSelector((state) => state.auth.user?.id);

  const [shareToken, setShareToken] = React.useState<string | null>(null);
  const [isGeneratingShare, setIsGeneratingShare] = React.useState(false);
  const [shareError, setShareError] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    setShareToken(null);
    setShareError(null);
    setIsGeneratingShare(false);
    setCopied(false);
  }, [examId]);

  const {
    data: dashboard,
    isLoading: isLoadingDashboard,
    isError: isDashboardError,
    error: dashboardError,
    refetch: refetchDashboard,
  } = useStudentExamDashboardQuery(examId);

  const { data: historyReport } = useStudentHistoryQuery(userId);

  const examPerf = React.useMemo(() => {
    if (!examId || !historyReport?.examHistory) return null;
    return historyReport.examHistory.find((item) => item.examId === examId) ?? null;
  }, [examId, historyReport]);

  const handleGenerateShareLink = async () => {
    if (!examId) return;
    setIsGeneratingShare(true);
    setShareError(null);

    try {
      const res = await studentPortalApi.generateShareLink(examId);
      setShareToken(res.token);
      dispatch(
        pushToast({
          title: 'Paylaşım Linki Oluşturuldu',
          description: '30 gün geçerli sınav karne paylaşım bağlantınız hazır.',
        })
      );
    } catch (err) {
      if (err instanceof ApiError) {
        setShareError(err.message || 'Paylaşım linki oluşturulurken bir hata oluştu.');
      } else {
        setShareError('Sunucuya bağlanılamadı. Lütfen ağ bağlantınızı kontrol edin.');
      }
    } finally {
      setIsGeneratingShare(false);
    }
  };

  const shareUrl = React.useMemo(() => {
    if (!shareToken) return '';
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return `${origin}/share/${shareToken}`;
  }, [shareToken]);

  const handleCopyShareUrl = async () => {
    if (!shareUrl) return;
    if (!navigator.clipboard?.writeText) {
      setCopied(false);
      setShareError(
        'Tarayıcınız otomatik kopyalamayı desteklemiyor. Lütfen bağlantıyı kutudan manuel olarak kopyalayın.'
      );
      return;
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareError(null);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      dispatch(
        pushToast({
          title: 'Bağlantı Kopyalandı',
          description: 'Paylaşım bağlantısı panoya kopyalandı.',
        })
      );
    } catch {
      setCopied(false);
      setShareError('Bağlantı panoya kopyalanamadı. Lütfen manuel olarak kopyalayın.');
    }
  };

  if (isLoadingDashboard) {
    return (
      <div className="mx-auto flex h-64 max-w-6xl items-center justify-center gap-2 text-sm text-text-secondary">
        <Loader2 className="h-5 w-5 animate-spin text-brand" strokeWidth={1.75} aria-hidden="true" />
        <span>Sınav karnesi ve sıralama istatistikleri yükleniyor...</span>
      </div>
    );
  }

  if (isDashboardError || !dashboard) {
    return (
      <div className="mx-auto max-w-6xl space-y-4">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => navigate('/student/exams')}
            className="gap-1.5"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            Sınavlarıma Dön
          </Button>
        </div>

        <div role="alert">
          <Alert variant="destructive" title="Sınav Karnesi Görüntülenemiyor">
            {dashboardError instanceof ApiError
              ? dashboardError.message
              : 'Bu sınav henüz kesinleştirilmemiş veya onaylanmış bir sonucunuz bulunmamaktadır.'}
          </Alert>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => refetchDashboard()}
          className="gap-1.5"
        >
          <RefreshCw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          Tekrar Dene
        </Button>
      </div>
    );
  }

  const netScoreVal = Number(dashboard.netScore) || 0;
  const classAvgVal = dashboard.classAverage != null ? Number(dashboard.classAverage) : null;
  const diffFromClassAvg = classAvgVal != null ? netScoreVal - classAvgVal : null;

  return (
    <div className="mx-auto max-w-6xl space-y-6 print:max-w-none print:space-y-4">
      {/* Resmi Baskı Başlığı */}
      <div className="print-only border-b border-border-strong pb-3">
        <div className="flex items-center justify-between gap-4">
          <span className="text-sm font-bold tracking-tight text-brand">LearnIQ</span>
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-text-secondary">
            RESMİ SINAV SONUÇ KARNESİ
          </span>
        </div>
        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold text-text-primary">
            {examPerf?.examTitle || 'Öğrenci Sınav Sonuç Karnesi'}
          </h2>
          <div className="flex items-center gap-3 text-xs text-text-secondary">
            {examPerf?.examType ? (
              <span className="font-mono font-semibold text-text-primary">{examPerf.examType}</span>
            ) : null}
            {examPerf?.examDate ? (
              <span className="font-mono tabular-nums">{formatLocalDate(examPerf.examDate)}</span>
            ) : null}
          </div>
        </div>
      </div>

      {/* Ekran Başlığı & Aksiyonlar */}
      <div className="no-print print:hidden flex flex-col gap-4 border-b border-border-subtle pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-text-secondary">
            <Link to="/student/exams" className="transition-colors hover:text-text-primary">
              Sınavlarım
            </Link>
            <span>/</span>
            <span className="max-w-xs truncate font-medium text-text-primary">
              {examPerf?.examTitle || 'Sınav Karnesi'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => navigate('/student/exams')}
              className="h-8 w-8 shrink-0 p-0"
              aria-label="Sınav listesine geri dön"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </Button>
            <h1 className="text-2xl font-semibold tracking-[-0.02em] text-text-primary">
              {examPerf?.examTitle || 'Öğrenci Sınav Sonuç Karnesi'}
            </h1>
            {examPerf?.examType ? (
              <Badge variant="secondary" className="font-mono">
                {examPerf.examType}
              </Badge>
            ) : null}
            <Badge variant="success">Kesinleşmiş Sonuç</Badge>
          </div>

          {examPerf?.examDate ? (
            <p className="pl-10 text-xs text-text-secondary">
              Sınav Tarihi:{' '}
              <strong className="font-mono font-semibold tabular-nums text-text-primary">
                {formatLocalDate(examPerf.examDate)}
              </strong>
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2 pl-10 lg:pl-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleGenerateShareLink}
            disabled={isGeneratingShare}
            className="gap-1.5 text-xs"
          >
            {isGeneratingShare ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Share2 className="h-3.5 w-3.5 text-brand" strokeWidth={1.75} aria-hidden="true" />
            )}
            Paylaşım Linki Oluştur
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            className="gap-1.5 text-xs"
          >
            <Printer className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            Karnemi Yazdır / PDF
          </Button>
        </div>
      </div>

      {/* Paylaşım Hata veya Link Kutusu */}
      {shareError ? (
        <div role="alert" aria-live="polite" className="no-print print:hidden">
          <Alert variant="destructive" title="Paylaşım Hatası">
            {shareError}
          </Alert>
        </div>
      ) : null}

      {shareToken ? (
        <div className="no-print print:hidden space-y-2.5 rounded-xl border border-brand/25 bg-brand-soft/40 p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-text-primary">
              <Share2 className="h-4 w-4 text-brand" strokeWidth={1.75} aria-hidden="true" />
              <span>Herkese Açık Karne Paylaşım Bağlantınız (30 Gün Geçerli)</span>
            </div>
            <Link
              to={`/share/${shareToken}`}
              className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline"
            >
              <span>Önizle</span>
              <ExternalLink className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              type="text"
              readOnly
              aria-label="Paylaşım bağlantısı"
              value={shareUrl}
              className="flex-1 rounded-lg border border-border-subtle bg-surface px-3 py-1.5 font-mono text-xs text-text-primary focus:outline-none focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/20"
            />
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={handleCopyShareUrl}
              className="shrink-0 gap-1.5 text-xs"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-success-text" strokeWidth={1.75} aria-hidden="true" />
                  Kopyalandı
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  Bağlantıyı Kopyala
                </>
              )}
            </Button>
          </div>
        </div>
      ) : null}

      {/* 5 Karne Metriği Özet Bandı */}
      <div className="print-break-avoid overflow-hidden rounded-xl border border-border-subtle bg-surface print:rounded-lg print:border-border-strong">
        <div className="-mb-px -mr-px grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 print:grid-cols-5">
          <div className="border-b border-r border-border-subtle p-4 print:border-border-strong print:p-3">
            <div className="flex items-center justify-between text-xs font-medium text-text-secondary">
              <span>Toplam Net</span>
              <Trophy className="h-4 w-4 text-brand" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-2xl font-semibold tabular-nums tracking-tight text-brand print:text-lg">
              {netScoreVal.toFixed(2)}
            </p>
            <p className="mt-1 text-[11px] text-text-muted">Onaylanmış toplam net puanı</p>
          </div>

          <div className="border-b border-r border-border-subtle p-4 print:border-border-strong print:p-3">
            <div className="flex items-center justify-between text-xs font-medium text-text-secondary">
              <span>Sınıf Derecesi</span>
              <Medal className="h-4 w-4 text-warning-text" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-2xl font-semibold tabular-nums tracking-tight text-text-primary print:text-lg">
              {dashboard.classRank != null ? `${dashboard.classRank}.` : '—'}
            </p>
            <p className="mt-1 text-[11px] text-text-muted">Sınıf içi başarı sırası</p>
          </div>

          <div className="border-b border-r border-border-subtle p-4 print:border-border-strong print:p-3">
            <div className="flex items-center justify-between text-xs font-medium text-text-secondary">
              <span>Okul Derecesi</span>
              <Award className="h-4 w-4 text-brand" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-2xl font-semibold tabular-nums tracking-tight text-text-primary print:text-lg">
              {dashboard.schoolRank != null ? `${dashboard.schoolRank}.` : '—'}
            </p>
            <p className="mt-1 text-[11px] text-text-muted">Kurum geneli başarı sırası</p>
          </div>

          <div className="border-b border-r border-border-subtle p-4 print:border-border-strong print:p-3">
            <div className="flex items-center justify-between text-xs font-medium text-text-secondary">
              <span>Yüzdelik Dilim</span>
              <TrendingUp className="h-4 w-4 text-success-text" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-2xl font-semibold tabular-nums tracking-tight text-success-text print:text-lg">
              {dashboard.percentile != null ? `%${Number(dashboard.percentile).toFixed(2)}` : '—'}
            </p>
            <p className="mt-1 text-[11px] text-text-muted">Sınıf içi yüzdelik dilim</p>
          </div>

          <div className="border-b border-r border-border-subtle p-4 print:border-border-strong print:p-3">
            <div className="flex items-center justify-between text-xs font-medium text-text-secondary">
              <span>Sınıf Ortalaması</span>
              <Users className="h-4 w-4 text-brand" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-2xl font-semibold tabular-nums tracking-tight text-text-primary print:text-lg">
              {classAvgVal != null ? classAvgVal.toFixed(2) : '—'}
            </p>
            <p className="mt-1 text-[11px] text-text-muted">
              {diffFromClassAvg != null ? (
                diffFromClassAvg >= 0 ? (
                  <span className="font-mono font-medium tabular-nums text-success-text">
                    +{diffFromClassAvg.toFixed(2)} ortalamanın üzerinde
                  </span>
                ) : (
                  <span className="font-mono font-medium tabular-nums text-warning-text">
                    {diffFromClassAvg.toFixed(2)} ortalamanın altında
                  </span>
                )
              ) : (
                'Sınıf genel net ortalaması'
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Orta Bölüm: Ders Tablosu & İlk 3 Sıralaması */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 print:grid-cols-1 print:gap-4">
        {/* Top 3 Leaderboard */}
        <Card className="lg:col-span-5 print:col-span-1 print-break-avoid print:rounded-lg print:border-border-strong">
          <CardHeader className="border-b border-border-subtle pb-4">
            <div className="flex items-center gap-2">
              <Trophy className="h-[18px] w-[18px] text-warning-text" strokeWidth={1.75} aria-hidden="true" />
              <CardTitle as="h2">Sınıfta İlk 3 Başarı Sıralaması</CardTitle>
            </div>
            <CardDescription>
              Liderlik tablosu paylaşım iznine (KVKK) göre sınıfınızdaki en yüksek 3 sonuç.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-0">
            {dashboard.top3Students && dashboard.top3Students.length > 0 ? (
              <ul className="divide-y divide-border-subtle">
                {dashboard.top3Students.map((student, idx) => {
                  const name =
                    student.displayName || student.maskedName || 'Anonim Öğrenci';
                  return (
                    <li
                      key={`${student.rank}-${idx}`}
                      className="flex items-center justify-between px-5 py-3.5"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-warning-border bg-warning-bg font-mono text-xs font-semibold tabular-nums text-warning-text">
                          {student.rank}.
                        </span>
                        <span className="text-sm font-medium text-text-primary">{name}</span>
                      </div>
                      <Badge variant="secondary" className="font-mono tabular-nums">
                        {Number(student.netScore).toFixed(2)} Net
                      </Badge>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="py-6 text-center text-xs text-text-secondary">
                Sıralama verisi bulunmuyor.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Subject Breakdown Table */}
        <Card className="lg:col-span-7 print:col-span-1 print-break-avoid print:rounded-lg print:border-border-strong">
          <CardHeader className="border-b border-border-subtle pb-4">
            <div className="flex items-center gap-2">
              <BookOpen className="h-[18px] w-[18px] text-brand" strokeWidth={1.75} aria-hidden="true" />
              <CardTitle as="h2">Ders Bazlı Doğru / Yanlış ve Net Dökümü</CardTitle>
            </div>
            <CardDescription>
              Bu sınavda girdiğiniz ve öğretmeniniz tarafından onaylanan ders sonuçlarınız.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-0">
            {examPerf?.subjectScores && examPerf.subjectScores.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Ders</TableHead>
                    <TableHead className="text-right">Doğru</TableHead>
                    <TableHead className="text-right">Yanlış</TableHead>
                    <TableHead className="text-right">Net Puan</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {examPerf.subjectScores.map((sr) => (
                    <TableRow key={sr.subjectId}>
                      <TableCell className="font-medium text-text-primary">
                        {sr.subjectName}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs tabular-nums text-success-text">
                        {sr.correctCount}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs tabular-nums text-danger-text">
                        {sr.wrongCount}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-semibold tabular-nums text-text-primary">
                        {Number(sr.netScore).toFixed(2)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="flex flex-col items-center justify-center gap-1.5 px-6 py-8 text-center text-text-secondary">
                <BookOpen className="h-6 w-6 text-text-muted" strokeWidth={1.75} aria-hidden="true" />
                <p className="text-xs">
                  Toplam Net:{' '}
                  <strong className="font-mono font-semibold tabular-nums text-text-primary">
                    {netScoreVal.toFixed(2)}
                  </strong>
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* AI Performans Analizi */}
      {examId ? <AiReportCard examId={examId} /> : null}
    </div>
  );
}
