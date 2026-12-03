import * as React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Check, Columns, Loader2, Users } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Label } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useClassroomComparisonQuery } from '../api/analyticsApi';
import type { ClassroomResponse, ExamResponse } from '@/types/api';

export interface ClassroomComparisonCardProps {
  availableClassrooms: ClassroomResponse[];
  availableExams: ExamResponse[];
  initialSelectedIds?: string[];
}

interface ComparisonTooltipProps {
  active?: boolean;
  payload?: Array<{
    name?: string;
    value?: number | string;
    color?: string;
    dataKey?: string;
  }>;
  label?: string;
}

function ComparisonTooltip({ active, payload, label }: ComparisonTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  return (
    <div className="rounded-lg border border-border-subtle bg-surface px-3 py-2 text-xs shadow-floating">
      <p className="mb-1.5 font-semibold text-text-primary">{label}</p>
      <div className="space-y-1">
        {payload.map((entry, idx) => {
          const val = Number(entry.value) || 0;
          const formatted =
            entry.dataKey === 'participationRate'
              ? `%${val.toFixed(1)}`
              : `${val.toFixed(2)} Net`;
          return (
            <div key={`${entry.dataKey || idx}`} className="flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-1.5 text-text-secondary">
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: entry.color || '#0F5257' }}
                />
                <span>{entry.name}</span>
              </span>
              <span className="font-mono font-semibold tabular-nums text-text-primary">
                {formatted}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ClassroomComparisonCard({
  availableClassrooms,
  availableExams,
  initialSelectedIds = [],
}: ClassroomComparisonCardProps) {
  const [selectedClassroomIds, setSelectedClassroomIds] = React.useState<string[]>(() => {
    if (initialSelectedIds.length > 0) return initialSelectedIds;
    return availableClassrooms.slice(0, 2).map((c) => c.id);
  });
  const [selectedExamId, setSelectedExamId] = React.useState<string>('');

  React.useEffect(() => {
    if (selectedClassroomIds.length === 0 && availableClassrooms.length >= 2) {
      setSelectedClassroomIds(availableClassrooms.slice(0, 2).map((c) => c.id));
    }
  }, [availableClassrooms, selectedClassroomIds.length]);

  const {
    data: comparison,
    isLoading,
    isError,
    refetch,
  } = useClassroomComparisonQuery(selectedClassroomIds, selectedExamId || undefined);

  const toggleClassroom = (id: string) => {
    setSelectedClassroomIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((cId) => cId !== id);
      }
      return [...prev, id];
    });
  };

  const chartData = (comparison?.classrooms ?? []).map((c) => {
    const total = c.totalStudents || c.studentCount || 0;
    const entered = c.participationCount || c.participantCount || 0;
    const participationRate = total > 0 ? Number(((entered / total) * 100).toFixed(1)) : 0;

    return {
      name: c.classroomName,
      avgScore: Number(c.avgScore) || 0,
      participationRate,
      katilim: entered,
      toplam: total,
    };
  });

  return (
    <Card className="overflow-hidden">
      <CardHeader className="space-y-4 border-b border-border-subtle pb-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Columns className="h-[18px] w-[18px] text-brand" strokeWidth={1.75} aria-hidden="true" />
              <CardTitle as="h2">Sınıflar Arası Başarı ve Katılım Karşılaştırması</CardTitle>
            </div>
            <CardDescription>
              Seçilen sınıfların kesinleşmiş sınav net ortalamalarını ve katılım oranlarını kıyaslayın.
            </CardDescription>
          </div>

          {/* Exam Filter */}
          <div className="w-full space-y-1.5 sm:w-64">
            <Label htmlFor="comparison-exam-filter" className="text-xs text-text-secondary">
              Karşılaştırılacak Sınav
            </Label>
            <Select
              id="comparison-exam-filter"
              value={selectedExamId}
              onChange={(e) => setSelectedExamId(e.target.value)}
            >
              <option value="">En Son Sınav (Otomatik)</option>
              {availableExams.map((exam) => (
                <option key={exam.id} value={exam.id}>
                  {exam.title} ({exam.examType})
                </option>
              ))}
            </Select>
          </div>
        </div>

        {/* Classroom selector chips */}
        <div className="space-y-2">
          <p className="text-xs font-medium text-text-secondary">Karşılaştırılacak Sınıfları Seçiniz:</p>
          <div className="flex flex-wrap gap-2">
            {availableClassrooms.map((cls) => {
              const isSelected = selectedClassroomIds.includes(cls.id);
              return (
                <button
                  key={cls.id}
                  type="button"
                  onClick={() => toggleClassroom(cls.id)}
                  aria-pressed={isSelected}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition-colors ${
                    isSelected
                      ? 'border-brand bg-brand font-semibold text-white'
                      : 'border-border-subtle bg-surface font-medium text-text-secondary hover:bg-surface-subtle hover:text-text-primary'
                  }`}
                >
                  {isSelected ? (
                    <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  ) : (
                    <Users className="h-3.5 w-3.5 shrink-0 text-text-muted" strokeWidth={1.75} aria-hidden="true" />
                  )}
                  <span>{cls.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {availableClassrooms.length < 2 ? (
          <div className="p-5">
            <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border-strong bg-surface-subtle/40 px-6 py-10 text-center">
              <Columns className="h-6 w-6 text-text-muted" strokeWidth={1.75} aria-hidden="true" />
              <p className="text-sm font-medium text-text-primary">
                Karşılaştırma için en az 2 sınıf gereklidir
              </p>
              <p className="max-w-md text-xs leading-relaxed text-text-secondary">
                Kurumunuzda şu anda yalnızca 1 sınıf kayıtlıdır. Yeni bir sınıf eklediğinizde sınıflar
                arası karşılaştırma grafiğini görüntüleyebilirsiniz.
              </p>
            </div>
          </div>
        ) : selectedClassroomIds.length < 2 ? (
          <div className="p-5">
            <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border-strong bg-surface-subtle/40 px-6 py-10 text-center">
              <Columns className="h-6 w-6 text-text-muted" strokeWidth={1.75} aria-hidden="true" />
              <p className="text-sm font-medium text-text-primary">Lütfen en az 2 sınıf seçiniz</p>
              <p className="max-w-md text-xs leading-relaxed text-text-secondary">
                Sınıflar arası başarı ve katılımı kıyaslamak için yukarıdan en az iki sınıf seçmelisiniz.
              </p>
            </div>
          </div>
        ) : isLoading ? (
          <div className="flex h-48 items-center justify-center gap-2 p-5 text-sm text-text-secondary">
            <Loader2 className="h-5 w-5 animate-spin text-brand" strokeWidth={1.75} aria-hidden="true" />
            <span>Sınıf karşılaştırma verileri hesaplanıyor...</span>
          </div>
        ) : isError || !comparison ? (
          <div className="p-5">
            <div className="flex flex-col items-center justify-center gap-2.5 rounded-xl border border-danger-border bg-danger-bg p-6 text-center text-sm text-danger-text">
              <p className="font-semibold">Karşılaştırma verileri yüklenemedi</p>
              <Button type="button" variant="outline" size="sm" onClick={() => void refetch()}>
                Tekrar Dene
              </Button>
            </div>
          </div>
        ) : comparison.classrooms.length === 0 ? (
          <div className="p-5">
            <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border-strong bg-surface-subtle/40 px-6 py-10 text-center">
              <Columns className="h-6 w-6 text-text-muted" strokeWidth={1.75} aria-hidden="true" />
              <p className="text-sm font-medium text-text-primary">
                Seçilen kriterlere uygun veri bulunamadı
              </p>
              <p className="max-w-md text-xs leading-relaxed text-text-secondary">
                Bu sınıflar için henüz kesinleşmiş sınav sonucu veya katılım bulunmuyor.
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Visual Two-Bar Comparison Chart (Figma Preline Geometry) */}
            <div className="space-y-4 p-5">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-semibold text-text-primary">
                    {comparison.examTitle
                      ? `"${comparison.examTitle}" — Net Ortalamaları`
                      : 'Net Ortalaması Kıyaslaması'}
                  </span>
                  <span className="font-mono tabular-nums text-text-secondary">
                    · Tarih: {comparison.examDate || '—'}
                  </span>
                </div>

                {/* Compact 8px Dot Legend aligned top-right */}
                <div className="flex flex-wrap items-center gap-4 text-xs text-text-secondary">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#0F5257]" aria-hidden="true" />
                    <span>Net Ortalaması</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#D4D1C7]" aria-hidden="true" />
                    <span>Katılım Oranı (%)</span>
                  </span>
                </div>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    barGap={6}
                    margin={{ top: 8, right: 12, left: 0, bottom: 4 }}
                  >
                    <CartesianGrid vertical={false} stroke="#EBE9E2" />
                    <XAxis
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: '#8A8F94' }}
                      dy={6}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{
                        fontSize: 12,
                        fill: '#8A8F94',
                        fontFamily: 'IBM Plex Mono, monospace',
                      }}
                      domain={[0, 'auto']}
                      width={40}
                    />
                    <Tooltip
                      cursor={{ fill: '#F1EFEA', fillOpacity: 0.6 }}
                      content={<ComparisonTooltip />}
                    />
                    <Bar
                      dataKey="avgScore"
                      name="Net Ortalaması"
                      fill="#0F5257"
                      barSize={16}
                      radius={[3, 3, 0, 0]}
                    />
                    <Bar
                      dataKey="participationRate"
                      name="Katılım Oranı (%)"
                      fill="#D4D1C7"
                      barSize={16}
                      radius={[3, 3, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Flush Comparison Metrics Table — Zero Cardception */}
            <div className="border-t border-border-subtle">
              <div className="border-b border-border-subtle bg-surface-subtle/30 px-5 py-3">
                <h3 className="text-xs font-semibold uppercase tracking-[0.04em] text-text-secondary">
                  Karşılaştırmalı Detay Tablosu
                </h3>
              </div>
              <Table>
                <caption className="sr-only">Seçili sınıfların başarı ve katılım karşılaştırması</caption>
                <TableHeader>
                  <TableRow>
                    <TableHead scope="col">Sınıf Adı</TableHead>
                    <TableHead scope="col" className="text-right">Kayıtlı Öğrenci</TableHead>
                    <TableHead scope="col" className="text-right">Sınava Giren</TableHead>
                    <TableHead scope="col" className="text-right">Katılım Oranı</TableHead>
                    <TableHead scope="col" className="text-right">Sınıf Net Ortalaması</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {comparison.classrooms.map((row) => {
                    const total = row.totalStudents || row.studentCount || 0;
                    const entered = row.participationCount || row.participantCount || 0;
                    const rate = total > 0 ? (entered / total) * 100 : 0;

                    return (
                      <TableRow key={row.classroomId}>
                        <TableCell className="font-semibold text-text-primary">
                          {row.classroomName}
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs tabular-nums text-text-secondary">
                          {total}
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs tabular-nums text-text-secondary">
                          {entered}
                        </TableCell>
                        <TableCell className="text-right">
                          <Badge
                            variant={rate >= 75 ? 'success' : 'secondary'}
                            className="font-mono tabular-nums"
                          >
                            %{rate.toFixed(0)}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-mono font-semibold tabular-nums text-brand">
                          {(Number(row.avgScore) || 0).toFixed(2)} Net
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

