import * as React from 'react';
import {
  Calculator,
  CheckCircle2,
  HelpCircle,
  Loader2,
  RefreshCw,
  Settings,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert } from '@/components/ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useExamRulesQuery } from '../api/examRulesApi';
import { ExamRuleEnsureDialog } from '../components/ExamRuleEnsureDialog';
import { useAdministrationSubjectsQuery } from '@/features/administration/api/administrationApi';
import type { SubjectResponse } from '@/types/api';

const EXAM_TYPES = [
  { key: 'TYT', label: 'TYT', subtitle: 'Temel Yeterlilik', defaultDivisor: 4.0 },
  { key: 'AYT', label: 'AYT', subtitle: 'Alan Yeterlilik', defaultDivisor: 4.0 },
  { key: 'YDT', label: 'YDT', subtitle: 'Yabancı Dil', defaultDivisor: 4.0 },
  { key: 'LGS', label: 'LGS', subtitle: 'Liseye Geçiş', defaultDivisor: 3.0 },
  { key: 'YKS', label: 'YKS', subtitle: 'Genel', defaultDivisor: 4.0 },
];

export function ExamRulesPage() {
  const [activeExamType, setActiveExamType] = React.useState<string>('TYT');
  const [selectedSubjectForRule, setSelectedSubjectForRule] = React.useState<SubjectResponse | null>(null);
  const tabRefs = React.useRef<Record<string, HTMLButtonElement | null>>({});

  const subjectsQuery = useAdministrationSubjectsQuery();
  const rulesQuery = useExamRulesQuery(activeExamType);

  const subjects = subjectsQuery.data || [];
  const rules = rulesQuery.data || [];

  const rulesMap = React.useMemo(() => {
    const map = new Map<string, { questionCount: number; penaltyDivisor: number }>();
    rules.forEach((r) => {
      map.set(r.subjectId, {
        questionCount: r.questionCount,
        penaltyDivisor: Number(r.penaltyDivisor),
      });
    });
    return map;
  }, [rules]);

  const activeConfig = EXAM_TYPES.find((t) => t.key === activeExamType) || EXAM_TYPES[0];

  const handleTabKeyDown = (e: React.KeyboardEvent) => {
    const currentIndex = EXAM_TYPES.findIndex((t) => t.key === activeExamType);
    let nextIndex = -1;

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      nextIndex = (currentIndex + 1) % EXAM_TYPES.length;
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      nextIndex = (currentIndex - 1 + EXAM_TYPES.length) % EXAM_TYPES.length;
    } else if (e.key === 'Home') {
      e.preventDefault();
      nextIndex = 0;
    } else if (e.key === 'End') {
      e.preventDefault();
      nextIndex = EXAM_TYPES.length - 1;
    }

    if (nextIndex !== -1) {
      const nextKey = EXAM_TYPES[nextIndex].key;
      setActiveExamType(nextKey);
      tabRefs.current[nextKey]?.focus();
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header — directly on bg-canvas, separated by subtle bottom hairline */}
      <header className="flex flex-col gap-4 border-b border-border-subtle pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-brand">
            <Calculator className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-[0.04em]">
              Ölçme &amp; Değerlendirme Kuralları
            </span>
          </div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-text-primary">
            Sınav Tipi Net Hesaplama Kuralları
          </h1>
          <p className="max-w-2xl text-sm text-text-secondary">
            Öğrenci sınav sonuçlarının net puanlarının doğru hesaplanabilmesi için sınav tipi bazında soru sayısı ve ceza katsayılarını belirleyin.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            void rulesQuery.refetch();
            void subjectsQuery.refetch();
          }}
          disabled={rulesQuery.isFetching}
          className="gap-1.5 self-start shrink-0 sm:self-auto"
          aria-label="Kuralları yenile"
        >
          <RefreshCw
            className={`h-4 w-4 ${rulesQuery.isFetching ? 'animate-spin' : ''}`}
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span>Yenile</span>
        </Button>
      </header>

      {/* Compact Info Alert */}
      <div role="status">
        <Alert variant="default" title="Standart Net Formülü Kuralı" className="px-4 py-3 text-xs leading-relaxed">
          <p className="text-xs leading-relaxed text-text-secondary">
            ÖSYM ve MEB standartları gereğince LGS sınavlarında <strong className="text-text-primary">3 yanlış 1 doğruyu</strong>, YKS / TYT / AYT sınavlarında ise <strong className="text-text-primary">4 yanlış 1 doğruyu</strong> götürmektedir. Sınava ders eklenmeden önce net hesaplama kuralının tanımlı olması zorunludur.
          </p>
        </Alert>
      </div>

      {/* Unified Surface: Underline Tabs + Active Config Subheader + Edge-to-Edge Table */}
      <div className="overflow-hidden rounded-xl border border-border-subtle bg-surface">
        {/* Layer 1: Underline Tabs */}
        <div className="border-b border-border-subtle px-4">
          <div
            role="tablist"
            aria-label="Sınav Tipleri"
            onKeyDown={handleTabKeyDown}
            className="flex max-w-full items-center gap-1 overflow-x-auto"
          >
            {EXAM_TYPES.map((type) => {
              const isActive = activeExamType === type.key;
              return (
                <button
                  key={type.key}
                  ref={(el) => {
                    tabRefs.current[type.key] = el;
                  }}
                  role="tab"
                  id={`exam-tab-${type.key}`}
                  tabIndex={isActive ? 0 : -1}
                  aria-selected={isActive}
                  aria-controls="exam-rules-tabpanel"
                  type="button"
                  onClick={() => setActiveExamType(type.key)}
                  className={`-mb-px inline-flex items-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-3 text-xs transition-colors sm:text-sm ${
                    isActive
                      ? 'border-brand font-semibold text-brand'
                      : 'border-transparent font-medium text-text-secondary hover:border-border-strong hover:text-text-primary'
                  }`}
                >
                  <span>{type.label}</span>
                  <span
                    className={`hidden text-xs sm:inline ${
                      isActive ? 'font-medium text-brand/80' : 'font-normal text-text-muted'
                    }`}
                  >
                    ({type.subtitle})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Layer 2 & 3: Active Tab Panel */}
        <div
          role="tabpanel"
          id="exam-rules-tabpanel"
          aria-labelledby={`exam-tab-${activeExamType}`}
        >
          {/* Subheader */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle px-5 py-3.5">
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-semibold text-text-primary">
                  {activeConfig.key} İçin Ders Net Kuralları
                </h2>
                <Badge variant="default" className="font-mono text-[11px] tabular-nums">
                  {activeConfig.defaultDivisor} Yanlış = 1 Doğru
                </Badge>
              </div>
              <p className="text-xs text-text-secondary">
                {activeConfig.label} ({activeConfig.subtitle}) sınavında geçerli olan ders bazlı katsayılar ve soru sınırları.
              </p>
            </div>

            <Badge variant="outline" className="font-mono text-xs tabular-nums">
              Tanımlı: {rules.length} / {subjects.length} Ders
            </Badge>
          </div>

          {/* Edge-to-Edge Table */}
          {subjectsQuery.isLoading || rulesQuery.isLoading ? (
            <div className="flex h-48 items-center justify-center gap-2 text-sm text-text-secondary">
              <Loader2 className="h-5 w-5 animate-spin text-brand" strokeWidth={1.75} aria-hidden="true" />
              <span>Net kuralları yükleniyor...</span>
            </div>
          ) : subjects.length === 0 ? (
            <div className="p-6">
              <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border-strong bg-surface-subtle/40 px-6 py-10 text-center">
                <Calculator className="h-6 w-6 text-text-muted" strokeWidth={1.75} aria-hidden="true" />
                <p className="text-sm font-medium text-text-primary">
                  Kurumunuzda henüz tanımlanmış bir ders bulunmuyor
                </p>
                <p className="max-w-md text-xs leading-relaxed text-text-secondary">
                  Önce &quot;Ders ve Konu Yönetimi&quot; ekranından ders ekleyiniz.
                </p>
              </div>
            </div>
          ) : (
            <Table className="w-full">
              <caption className="sr-only">{activeConfig.key} sınav kuralları listesi</caption>
              <TableHeader>
                <TableRow>
                  <TableHead scope="col" className="min-w-[140px]">Ders Adı</TableHead>
                  <TableHead scope="col" className="whitespace-nowrap">Soru Sayısı Sınırı</TableHead>
                  <TableHead scope="col" className="whitespace-nowrap">Ceza Böleni (Divisor)</TableHead>
                  <TableHead scope="col" className="whitespace-nowrap">Hesaplama Formülü</TableHead>
                  <TableHead scope="col" className="whitespace-nowrap">Kural Durumu</TableHead>
                  <TableHead scope="col" className="text-right whitespace-nowrap">İşlem</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {subjects.map((subject) => {
                  const rule = rulesMap.get(subject.id);
                  const isConfigured = Boolean(rule);

                  return (
                    <TableRow key={subject.id}>
                      <TableCell>
                        <div className="text-sm font-medium text-text-primary">
                          {subject.name}
                        </div>
                      </TableCell>

                      <TableCell className="whitespace-nowrap">
                        {rule ? (
                          <span className="inline-flex items-baseline gap-1 font-mono text-sm font-semibold tabular-nums text-text-primary">
                            <span>{rule.questionCount}</span>
                            <span className="font-sans text-xs font-normal text-text-secondary">Soru</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-baseline gap-1.5 font-mono text-sm tabular-nums text-text-secondary">
                            <span>40</span>
                            <span className="font-sans text-xs text-text-muted">(Varsayılan)</span>
                          </span>
                        )}
                      </TableCell>

                      <TableCell className="whitespace-nowrap">
                        {rule ? (
                          <span className="font-mono text-sm font-semibold tabular-nums text-text-primary">
                            {rule.penaltyDivisor.toFixed(1)}
                          </span>
                        ) : (
                          <span className="inline-flex items-baseline gap-1.5 font-mono text-sm tabular-nums text-text-secondary">
                            <span>{activeConfig.defaultDivisor.toFixed(1)}</span>
                            <span className="font-sans text-xs text-text-muted">(Otomatik)</span>
                          </span>
                        )}
                      </TableCell>

                      <TableCell className="font-mono text-xs tabular-nums text-text-secondary whitespace-nowrap">
                        {rule ? (
                          <span>
                            Net = D - (Y / {rule.penaltyDivisor.toFixed(0)})
                          </span>
                        ) : (
                          <span>
                            Net = D - (Y / {activeConfig.defaultDivisor.toFixed(0)})
                          </span>
                        )}
                      </TableCell>

                      <TableCell className="whitespace-nowrap">
                        {isConfigured ? (
                          <Badge variant="success" className="gap-1">
                            <CheckCircle2 className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                            Kural Tanımlı
                          </Badge>
                        ) : (
                          <Badge variant="warning" className="gap-1">
                            <HelpCircle className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                            Kural Eksik
                          </Badge>
                        )}
                      </TableCell>

                      <TableCell className="text-right whitespace-nowrap">
                        <Button
                          type="button"
                          variant={isConfigured ? 'ghost' : 'outline'}
                          size="sm"
                          onClick={() => setSelectedSubjectForRule(subject)}
                          className={
                            isConfigured
                              ? 'h-8 gap-1.5 px-2.5 text-xs text-text-secondary hover:bg-surface-subtle hover:text-brand'
                              : 'h-8 gap-1.5 px-2.5 text-xs hover:border-brand/40 hover:text-brand'
                          }
                          aria-label={`${subject.name} dersi için ${activeConfig.key} net kuralını düzenle`}
                        >
                          <Settings className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                          <span>{isConfigured ? 'Kuralı Düzenle' : 'Kural Tanımla'}</span>
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </div>
      </div>

      {/* Rule Dialog */}
      {selectedSubjectForRule ? (
        <ExamRuleEnsureDialog
          open={Boolean(selectedSubjectForRule)}
          onOpenChange={(open) => {
            if (!open) setSelectedSubjectForRule(null);
          }}
          examType={activeExamType}
          subjectId={selectedSubjectForRule.id}
          subjectName={selectedSubjectForRule.name}
          onRuleEnsured={() => {
            void rulesQuery.refetch();
          }}
        />
      ) : null}
    </div>
  );
}
