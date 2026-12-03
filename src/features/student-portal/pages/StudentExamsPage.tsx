import * as React from 'react';
import { Link } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  FileEdit,
  Loader2,
  Lock,
  RefreshCw,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useAppSelector } from '@/store';
import { tenantQueryKey } from '@/lib/api/queryClient';
import { formatLocalDate } from '@/lib/utils';
import { ApiError } from '@/lib/api/error-parser';
import {
  useStudentExamsQuery,
  useStudentHistoryQuery,
  useStudentSubjectsQuery,
  type StudentExamStatusFilter,
} from '../api/studentPortalApi';
import { SubmitExamResultDialog } from '../components/SubmitExamResultDialog';
import type { ExamPerformanceDto, ExamResponse } from '@/types/api';

const FILTER_TABS: { key: StudentExamStatusFilter; label: string }[] = [
  { key: 'ALL', label: 'Tüm Sınavlar' },
  { key: 'OPEN', label: 'Açık Sınavlar (Sonuç Girişi)' },
  { key: 'FINALIZED', label: 'Kesinleşenler (Karne & AI Rapor)' },
];

export function StudentExamsPage() {
  const queryClient = useQueryClient();
  const tenantId = useAppSelector((state) => state.auth.tenantId);
  const userId = useAppSelector((state) => state.auth.user?.id);

  const [activeFilter, setActiveFilter] = React.useState<StudentExamStatusFilter>('ALL');
  const [submittingExam, setSubmittingExam] = React.useState<ExamResponse | null>(null);
  const [tabCounts, setTabCounts] = React.useState<Partial<Record<StudentExamStatusFilter, number>>>({});
  const tabRefs = React.useRef<Record<StudentExamStatusFilter, HTMLButtonElement | null>>({
    ALL: null,
    OPEN: null,
    FINALIZED: null,
  });

  const {
    data: exams,
    isLoading: isLoadingExams,
    isFetching: isFetchingExams,
    isError: isExamsError,
    error: examsError,
    refetch: refetchExams,
  } = useStudentExamsQuery(activeFilter);

  const { data: subjects = [] } = useStudentSubjectsQuery();
  const { data: historyReport } = useStudentHistoryQuery(userId);

  React.useEffect(() => {
    if (!exams) return;
    if (activeFilter === 'ALL') {
      const openCount = exams.filter((exam) => exam.status !== 'FINALIZED').length;
      const finalizedCount = exams.filter((exam) => exam.status === 'FINALIZED').length;
      setTabCounts({
        ALL: exams.length,
        OPEN: openCount,
        FINALIZED: finalizedCount,
      });
    } else {
      setTabCounts((prev) => ({
        ...prev,
        [activeFilter]: exams.length,
      }));
    }
  }, [exams, activeFilter]);

  const historyByExamId = React.useMemo(() => {
    const map = new Map<string, ExamPerformanceDto>();
    if (historyReport?.examHistory) {
      for (const item of historyReport.examHistory) {
        map.set(item.examId, item);
      }
    }
    return map;
  }, [historyReport]);

  const handleTabKeyDown = (e: React.KeyboardEvent) => {
    const currentIndex = FILTER_TABS.findIndex((t) => t.key === activeFilter);
    let nextIndex = -1;

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      nextIndex = (currentIndex + 1) % FILTER_TABS.length;
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      nextIndex = (currentIndex - 1 + FILTER_TABS.length) % FILTER_TABS.length;
    } else if (e.key === 'Home') {
      e.preventDefault();
      nextIndex = 0;
    } else if (e.key === 'End') {
      e.preventDefault();
      nextIndex = FILTER_TABS.length - 1;
    }

    if (nextIndex !== -1) {
      const nextKey = FILTER_TABS[nextIndex].key;
      setActiveFilter(nextKey);
      tabRefs.current[nextKey]?.focus();
    }
  };

  const handleSubmissionSuccess = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: tenantQueryKey(tenantId, 'student-exams'),
      }),
      queryClient.invalidateQueries({
        queryKey: tenantQueryKey(tenantId, 'student-history'),
      }),
      queryClient.invalidateQueries({
        queryKey: tenantQueryKey(tenantId, 'student-home'),
      }),
    ]);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Page Header — directly on bg-canvas, separated by subtle bottom hairline */}
      <header className="flex flex-col gap-4 border-b border-border-subtle pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-text-primary">
            Sınavlarım ve Manuel Sonuç Girişi
          </h1>
          <p className="max-w-2xl text-sm text-text-secondary">
            Sınıfınıza atanan açık sınavlara doğru/yanlış sayılarınızı girin; kesinleşen sınavların
            karnesini ve yapay zeka analizini görüntüleyin.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => refetchExams()}
          disabled={isFetchingExams}
          className="gap-1.5 self-start shrink-0 sm:self-auto"
        >
          <RefreshCw
            className={`h-4 w-4 ${isFetchingExams ? 'animate-spin' : ''}`}
            strokeWidth={1.75}
            aria-hidden="true"
          />
          Yenile
        </Button>
      </header>

      {/* Unified Surface: Underline Tabs + Table + Footer Summary Band */}
      <div className="overflow-hidden rounded-xl border border-border-subtle bg-surface">
        {/* Top Layer: Underline Tabs */}
        <div className="border-b border-border-subtle px-4">
          <div
            role="tablist"
            aria-label="Öğrenci sınav durumu filtre sekmeleri"
            onKeyDown={handleTabKeyDown}
            className="flex max-w-full items-center gap-1 overflow-x-auto"
          >
            {FILTER_TABS.map((tab) => {
              const isSelected = activeFilter === tab.key;
              const count = isSelected && exams ? exams.length : tabCounts[tab.key];

              return (
                <button
                  key={tab.key}
                  ref={(el) => {
                    tabRefs.current[tab.key] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`student-exam-tab-${tab.key.toLowerCase()}`}
                  tabIndex={isSelected ? 0 : -1}
                  aria-selected={isSelected}
                  aria-controls="student-exams-panel"
                  onClick={() => setActiveFilter(tab.key)}
                  className={`-mb-px inline-flex items-center gap-2 whitespace-nowrap border-b-2 px-3.5 py-3 text-sm transition-colors ${
                    isSelected
                      ? 'border-brand font-semibold text-brand'
                      : 'border-transparent font-medium text-text-secondary hover:border-border-strong hover:text-text-primary'
                  }`}
                >
                  <span>{tab.label}</span>
                  {count !== undefined ? (
                    <Badge
                      variant={isSelected ? 'default' : 'secondary'}
                      className="px-1.5 py-0 font-mono text-[11px] tabular-nums"
                    >
                      {count}
                    </Badge>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        {/* Middle Layer: Exams Table Panel */}
        <div
          id="student-exams-panel"
          role="tabpanel"
          tabIndex={0}
          aria-labelledby={`student-exam-tab-${activeFilter.toLowerCase()}`}
          className="focus:outline-none"
        >
          {isLoadingExams && !exams ? (
            <div className="flex h-40 items-center justify-center gap-2 text-sm text-text-secondary">
              <Loader2 className="h-5 w-5 animate-spin text-brand" strokeWidth={1.75} aria-hidden="true" />
              <span>Sınavlar yükleniyor...</span>
            </div>
          ) : isExamsError ? (
            <div role="alert" className="flex flex-col items-center justify-center gap-2.5 px-6 py-10 text-center text-danger-text">
              <AlertCircle className="h-6 w-6 text-danger-text" strokeWidth={1.75} aria-hidden="true" />
              <span className="text-sm font-medium">
                {examsError instanceof ApiError
                  ? examsError.message
                  : 'Sınav listesi yüklenirken bir hata oluştu.'}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => refetchExams()}
                className="mt-1 gap-1.5 text-xs"
              >
                <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                Tekrar Dene
              </Button>
            </div>
          ) : !exams || exams.length === 0 ? (
            <div className="p-6">
              <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border-strong bg-surface-subtle/40 px-6 py-10 text-center">
                <BookOpen className="h-6 w-6 text-text-muted" strokeWidth={1.75} aria-hidden="true" />
                <p className="text-sm font-medium text-text-primary">
                  Bu filtreye uygun atanmış sınav bulunmamaktadır.
                </p>
              </div>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sınav Adı</TableHead>
                  <TableHead>Sınav Türü</TableHead>
                  <TableHead>Sınav Tarihi</TableHead>
                  <TableHead>Durum</TableHead>
                  <TableHead>Sonuç / Net Özeti</TableHead>
                  <TableHead className="text-right">İşlemler</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {exams.map((exam) => {
                  const isFinalized = exam.status === 'FINALIZED';
                  const existingPerf = historyByExamId.get(exam.id);

                  return (
                    <TableRow key={exam.id}>
                      <TableCell className="font-medium text-text-primary">
                        {exam.title}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="font-mono tabular-nums">
                          {exam.examType}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-xs tabular-nums text-text-secondary whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-text-muted" strokeWidth={1.75} aria-hidden="true" />
                          <span>{formatLocalDate(exam.examDate)}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {isFinalized ? (
                          <Badge variant="success" className="gap-1">
                            <Lock className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                            Kesinleşti
                          </Badge>
                        ) : (
                          <Badge variant="warning" className="gap-1">
                            <Clock className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                            Açık (Sonuç Girişi)
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {existingPerf ? (
                          <div className="flex items-center gap-2 text-xs">
                            <span className="inline-block min-w-[88px] font-mono font-semibold tabular-nums text-text-primary">
                              {Number(existingPerf.totalScore).toFixed(2)} Net
                            </span>
                            {existingPerf.classRank != null ? (
                              <Badge variant="outline" className="font-mono text-[11px] tabular-nums">
                                Sınıf: {existingPerf.classRank}.
                              </Badge>
                            ) : (
                              <span className="text-[11px] text-text-secondary">
                                (Gönderildi)
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-text-secondary">
                            Henüz sonuç girilmedi
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          {!isFinalized ? (
                            <Button
                              type="button"
                              variant="default"
                              size="sm"
                              onClick={() => setSubmittingExam(exam)}
                              className="h-8 gap-1.5 text-xs"
                              aria-label={`${exam.title} sınavı için sonuç gir`}
                            >
                              <FileEdit className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                              {existingPerf ? 'Sonucu Güncelle' : 'Sonuç Gir'}
                            </Button>
                          ) : null}

                          {isFinalized ? (
                            <Link to={`/student/exams/${exam.id}/dashboard`}>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-8 gap-1.5 text-xs hover:border-brand/40 hover:text-brand"
                              >
                                <BarChart3 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                                Karne &amp; AI Raporu
                              </Button>
                            </Link>
                          ) : existingPerf ? (
                            <Badge variant="secondary" className="gap-1 text-[11px]">
                              <CheckCircle2 className="h-3 w-3 text-success-text" strokeWidth={1.75} aria-hidden="true" />
                              Onay / Kesinleşme Bekliyor
                            </Badge>
                          ) : null}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </div>

        {/* Bottom Layer: Footer Summary Band */}
        {exams ? (
          <div className="flex items-center justify-between gap-2 border-t border-border-subtle bg-surface-subtle/40 px-4 py-2.5 font-mono text-xs tabular-nums text-text-secondary">
            <span>Toplam {exams.length} sınav listeleniyor</span>
            {isFetchingExams ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-brand" strokeWidth={1.75} aria-hidden="true" />
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Manual Result Submission Dialog */}
      <SubmitExamResultDialog
        open={Boolean(submittingExam)}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setSubmittingExam(null);
        }}
        exam={submittingExam}
        availableSubjects={subjects}
        existingSubjectScores={
          submittingExam ? historyByExamId.get(submittingExam.id)?.subjectScores : undefined
        }
        onSuccess={handleSubmissionSuccess}
      />
    </div>
  );
}

