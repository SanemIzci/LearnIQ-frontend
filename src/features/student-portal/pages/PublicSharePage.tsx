import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  Award,
  BarChart3,
  GraduationCap,
  Printer,
  ShieldCheck,
  Trophy,
  Users,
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
import { ApiError } from '@/lib/api/error-parser';
import { usePublicShareQuery } from '../api/studentPortalApi';

export function PublicSharePage() {
  const { token } = useParams<{ token: string }>();
  const {
    data: snapshot,
    isLoading,
    isError,
    error,
    refetch,
  } = usePublicShareQuery(token);

  const errorMessage =
    error instanceof ApiError
      ? error.message
      : 'Paylaşım bağlantısı geçersiz, süresi dolmuş veya iptal edilmiş olabilir.';

  return (
    <div className="min-h-screen bg-canvas px-4 py-8 sm:px-6 lg:px-8 print:min-h-0 print:bg-surface print:p-0">
      <div className="mx-auto max-w-4xl space-y-6 print:max-w-none print:space-y-4">
        {/* Resmi Baskı Başlığı */}
        <div className="print-only border-b border-border-strong pb-3">
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm font-bold tracking-tight text-brand">LearnIQ</span>
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-text-secondary">
              PAYLAŞILAN ÖĞRENCİ SINAV KARNESİ
            </span>
          </div>
          <p className="mt-1.5 text-xs text-text-secondary">
            LearnIQ kriptografik imzalı salt okunur sınav sonuç özeti
          </p>
        </div>

        {/* Ekran Üst Başlığı */}
        <div className="no-print print:hidden flex flex-col gap-4 border-b border-border-subtle pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-brand/20 bg-brand-soft text-brand">
              <GraduationCap className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-semibold tracking-[-0.02em] text-text-primary">
                  Paylaşılan Öğrenci Sınav Karnesi
                </h1>
                <Badge variant="secondary">Salt Okunur Anlık Görüntü</Badge>
              </div>
              <p className="mt-0.5 text-xs text-text-secondary">
                LearnIQ kriptografik imzalı sınav sonuç özeti
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {snapshot ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => window.print()}
              >
                <Printer className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                Yazdır / PDF
              </Button>
            ) : null}
            <Link to="/login">
              <Button type="button" variant="ghost" size="sm">
                Giriş Ekranı
              </Button>
            </Link>
          </div>
        </div>

        {/* Loading State */}
        {isLoading ? (
          <Card aria-busy="true">
            <CardContent className="space-y-3 py-12 text-center">
              <div className="mx-auto h-8 w-48 animate-pulse rounded bg-surface-subtle" />
              <p className="text-sm text-text-secondary">
                Paylaşılan karne doğrulanıyor ve yükleniyor...
              </p>
            </CardContent>
          </Card>
        ) : isError || !snapshot ? (
          <Card className="border-danger-border">
            <CardHeader>
              <div className="flex items-center gap-2 text-danger-text">
                <AlertTriangle className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                <CardTitle as="h2">Karne Görüntülenemedi</CardTitle>
              </div>
              <CardDescription>
                Paylaşım bağlantısı doğrulanamadı veya geçerlilik süresi sona erdi.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div
                role="alert"
                className="rounded-lg border border-danger-border bg-danger-bg p-3 text-sm text-danger-text"
              >
                {errorMessage}
              </div>
              <div className="flex items-center gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => void refetch()}>
                  Tekrar Dene
                </Button>
                <Link to="/login">
                  <Button type="button" variant="default" size="sm">
                    Öğrenci Girişine Git
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* 5 Karne Metriği Özet Bandı */}
            <div className="print-break-avoid overflow-hidden rounded-xl border border-border-subtle bg-surface print:rounded-lg print:border-border-strong">
              <div className="-mb-px -mr-px grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 print:grid-cols-5">
                <div className="border-b border-r border-border-subtle p-4 print:border-border-strong print:p-3">
                  <p className="text-xs font-medium text-text-secondary">Toplam Net</p>
                  <p className="mt-2 font-mono text-2xl font-semibold tabular-nums tracking-tight text-brand print:text-lg">
                    {snapshot.netScore.toFixed(2)}
                  </p>
                  <p className="mt-1 text-[11px] text-text-muted">Kesinleşmiş net skoru</p>
                </div>

                <div className="border-b border-r border-border-subtle p-4 print:border-border-strong print:p-3">
                  <p className="text-xs font-medium text-text-secondary">Sınıf Sıralaması</p>
                  <p className="mt-2 font-mono text-2xl font-semibold tabular-nums tracking-tight text-text-primary print:text-lg">
                    {snapshot.classRank != null && snapshot.classRank > 0
                      ? `#${snapshot.classRank}`
                      : '—'}
                  </p>
                  <p className="mt-1 text-[11px] text-text-muted">Sınıf içi derece</p>
                </div>

                <div className="border-b border-r border-border-subtle p-4 print:border-border-strong print:p-3">
                  <p className="text-xs font-medium text-text-secondary">Okul Sıralaması</p>
                  <p className="mt-2 font-mono text-2xl font-semibold tabular-nums tracking-tight text-text-primary print:text-lg">
                    {snapshot.schoolRank != null && snapshot.schoolRank > 0
                      ? `#${snapshot.schoolRank}`
                      : '—'}
                  </p>
                  <p className="mt-1 text-[11px] text-text-muted">Kurum geneli derece</p>
                </div>

                <div className="border-b border-r border-border-subtle p-4 print:border-border-strong print:p-3">
                  <p className="text-xs font-medium text-text-secondary">Yüzdelik Dilim</p>
                  <p className="mt-2 font-mono text-2xl font-semibold tabular-nums tracking-tight text-success-text print:text-lg">
                    {snapshot.percentile != null ? `%${snapshot.percentile.toFixed(1)}` : '—'}
                  </p>
                  <p className="mt-1 text-[11px] text-text-muted">Başarı yüzdeliği</p>
                </div>

                <div className="border-b border-r border-border-subtle p-4 print:border-border-strong print:p-3">
                  <p className="text-xs font-medium text-text-secondary">Sınıf Ortalaması</p>
                  <p className="mt-2 font-mono text-2xl font-semibold tabular-nums tracking-tight text-text-primary print:text-lg">
                    {snapshot.classAverage != null ? snapshot.classAverage.toFixed(2) : '—'}
                  </p>
                  <p className="mt-1 text-[11px] text-text-muted">Sınıf net ortalaması</p>
                </div>
              </div>
            </div>

            {/* Sınıf İlk 3 Başarı Sıralaması */}
            <Card className="print-break-avoid print:rounded-lg print:border-border-strong">
              <CardHeader className="border-b border-border-subtle pb-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Trophy
                      className="h-[18px] w-[18px] text-warning-text"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <CardTitle as="h2">Sınıf İlk 3 Başarı Sıralaması</CardTitle>
                  </div>
                  <Badge variant="outline">
                    <ShieldCheck
                      className="h-3.5 w-3.5 text-success-text"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    KVKK Uyumlu Görünüm
                  </Badge>
                </div>
                <CardDescription>
                  Liderlik tablosu görünürlük izni vermeyen öğrenciler &ldquo;Gizli Öğrenci&rdquo;
                  olarak listelenir.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                {!snapshot.top3Students || snapshot.top3Students.length === 0 ? (
                  <div className="m-5 flex flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-border-strong bg-surface-subtle/40 px-6 py-8 text-center text-sm text-text-secondary">
                    <Users className="h-6 w-6 text-text-muted" strokeWidth={1.75} aria-hidden="true" />
                    <span>Sınıf sıralama verisi bulunmuyor.</span>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-24">Derece</TableHead>
                        <TableHead>Öğrenci</TableHead>
                        <TableHead className="text-right">Net Skoru</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {snapshot.top3Students.map((student) => (
                        <TableRow key={`${student.rank}-${student.displayName ?? 'anon'}`}>
                          <TableCell className="font-mono font-semibold tabular-nums">
                            <span className="inline-flex items-center gap-1.5">
                              <Award
                                className="h-3.5 w-3.5 text-warning-text"
                                strokeWidth={1.75}
                                aria-hidden="true"
                              />
                              #{student.rank}
                            </span>
                          </TableCell>
                          <TableCell className="font-medium text-text-primary">
                            {student.displayName ?? student.maskedName ?? 'Gizli Öğrenci'}
                          </TableCell>
                          <TableCell className="text-right font-mono font-semibold tabular-nums text-brand">
                            {student.netScore.toFixed(2)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>

            {/* Footer Note */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3 text-xs text-text-secondary">
              <span className="inline-flex items-center gap-1.5">
                <BarChart3 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                Bu karne paylaşım anındaki kesinleşmiş sınav verilerini yansıtır.
              </span>
              <span>LearnIQ Akademik Analitik Platformu</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
