import * as React from 'react';
import { CheckCircle2, Database, Loader2, RefreshCw } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Label } from '@/components/ui/input';
import { Alert } from '@/components/ui/alert';
import { ApiError } from '@/lib/api/error-parser';
import { useRagBackfillMutation } from '../api/aiRagApi';
import type { RagBackfillResponse } from '@/types/api';

export function RagBackfillCard() {
  const [batchSize, setBatchSize] = React.useState<number>(50);
  const [lastResult, setLastResult] = React.useState<RagBackfillResponse | null>(null);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const backfillMutation = useRagBackfillMutation();

  const handleTriggerBackfill = async () => {
    setErrorMessage(null);
    try {
      const res = await backfillMutation.mutateAsync(batchSize);
      setLastResult(res);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Veri senkronizasyonu başlatılırken bir hata oluştu.');
      }
    }
  };

  return (
    <Card>
      <CardHeader className="border-b border-border-subtle pb-4">
        <div className="flex items-center gap-2">
          <Database className="h-[18px] w-[18px] text-brand" strokeWidth={1.75} aria-hidden="true" />
          <CardTitle as="h2">Bilgi Bankası Güncelleme</CardTitle>
        </div>
        <CardDescription>
          Öğrenci sınav sonuçları, ders kuralları ve öğretmen gözlemlerinin bilgi bankası
          kayıtlarını güncelleyin.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 pt-4">
        {errorMessage ? (
          <div role="alert">
            <Alert variant="destructive" title="Güncelleme Hatası">
              {errorMessage}
            </Alert>
          </div>
        ) : null}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="w-full space-y-1.5 sm:w-52">
            <Label htmlFor="backfill-batch-size" className="text-xs">
              Kayıt Paketi Boyutu
            </Label>
            <Select
              id="backfill-batch-size"
              value={String(batchSize)}
              onChange={(e) => setBatchSize(Number(e.target.value) || 50)}
              disabled={backfillMutation.isPending}
            >
              <option value="25">25 Doküman</option>
              <option value="50">50 Doküman (Önerilen)</option>
              <option value="100">100 Doküman</option>
            </Select>
          </div>

          <Button
            type="button"
            onClick={handleTriggerBackfill}
            disabled={backfillMutation.isPending}
            className="gap-1.5"
          >
            {backfillMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <RefreshCw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            )}
            Verileri Güncelle
          </Button>
        </div>

        {lastResult ? (
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-text-primary">
              <CheckCircle2
                className="h-4 w-4 text-success-text"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>Son Güncelleme Özeti:</span>
            </div>
            <dl className="grid grid-cols-3 divide-x divide-border-subtle overflow-hidden rounded-lg border border-border-subtle bg-surface-subtle/40">
              <div className="px-4 py-3">
                <dt className="text-[11px] font-medium text-text-secondary">Aday Doküman</dt>
                <dd className="mt-0.5 font-mono text-base font-semibold tabular-nums text-text-primary">
                  {lastResult.candidates}
                </dd>
              </div>
              <div className="px-4 py-3">
                <dt className="text-[11px] font-medium text-text-secondary">Güncellenen</dt>
                <dd className="mt-0.5 font-mono text-base font-semibold tabular-nums text-success-text">
                  {lastResult.updated}
                </dd>
              </div>
              <div className="px-4 py-3">
                <dt className="text-[11px] font-medium text-text-secondary">Başarısız</dt>
                <dd className="mt-0.5 font-mono text-base font-semibold tabular-nums text-danger-text">
                  {lastResult.failed}
                </dd>
              </div>
            </dl>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
