import * as React from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  BookPlus,
  Calculator,
  ListOrdered,
  Loader2,
  Pencil,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { Alert } from '@/components/ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { useAppDispatch } from '@/store';
import { pushToast } from '@/store/uiSlice';
import {
  useAdministrationSubjectsQuery,
  useCreateSubjectMutation,
  useDeleteSubjectMutation,
  useUpdateSubjectMutation,
} from '../api/administrationApi';
import { SubjectCreateDialog } from '../components/SubjectCreateDialog';
import { SubjectEditDialog } from '../components/SubjectEditDialog';
import { SubjectDeleteDialog } from '../components/SubjectDeleteDialog';
import { TopicManageDialog } from '../components/TopicManageDialog';
import type { SubjectResponse } from '@/types/api';
import type { SubjectFormValues } from '../schemas/subjectSchemas';

export function SubjectsPage() {
  const dispatch = useAppDispatch();
  const [searchTerm, setSearchTerm] = React.useState('');
  const [isCreateOpen, setIsCreateOpen] = React.useState(false);
  const [selectedSubjectForEdit, setSelectedSubjectForEdit] = React.useState<SubjectResponse | null>(null);
  const [selectedSubjectForDelete, setSelectedSubjectForDelete] = React.useState<SubjectResponse | null>(null);
  const [selectedSubjectForTopics, setSelectedSubjectForTopics] = React.useState<SubjectResponse | null>(null);

  const {
    data: subjects = [],
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useAdministrationSubjectsQuery();

  const createSubjectMutation = useCreateSubjectMutation();
  const updateSubjectMutation = useUpdateSubjectMutation();
  const deleteSubjectMutation = useDeleteSubjectMutation();

  const filteredSubjects = React.useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return subjects;
    return subjects.filter((s) => s.name.toLowerCase().includes(term));
  }, [subjects, searchTerm]);

  const handleCreateSubmit = async (values: SubjectFormValues) => {
    await createSubjectMutation.mutateAsync(values);
    dispatch(
      pushToast({
        title: 'Ders Eklendi',
        description: `"${values.name}" dersi başarıyla tanımlandı.`,
      })
    );
  };

  const handleUpdateSubmit = async (values: SubjectFormValues) => {
    if (!selectedSubjectForEdit) return;
    await updateSubjectMutation.mutateAsync({
      subjectId: selectedSubjectForEdit.id,
      payload: values,
    });
    dispatch(
      pushToast({
        title: 'Ders Güncellendi',
        description: `"${values.name}" dersi başarıyla güncellendi.`,
      })
    );
  };

  const handleDeleteConfirm = async (subjectId: string) => {
    const subjectName = selectedSubjectForDelete?.name ?? 'Ders';
    await deleteSubjectMutation.mutateAsync(subjectId);
    dispatch(
      pushToast({
        title: 'Ders Silindi',
        description: `"${subjectName}" başarıyla silindi.`,
      })
    );
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header — directly on bg-canvas, separated by subtle bottom hairline */}
      <header className="flex flex-col gap-4 border-b border-border-subtle pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-brand">
            <BookOpen className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-[0.04em]">
              Müfredat ve Akademik Yapı
            </span>
          </div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-text-primary">
            Ders ve Konu Yönetimi
          </h1>
          <p className="max-w-2xl text-sm text-text-secondary">
            Sınavlarda değerlendirilecek dersleri ve alt kazanım/konu başlıklarını tanımlayın.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            to="/staff/exam-rules"
            className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'gap-1.5')}
          >
            <Calculator className="h-4 w-4 text-brand" strokeWidth={1.75} aria-hidden="true" />
            <span>Net Kuralları Merkezi</span>
          </Link>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="gap-1.5"
            aria-label="Ders listesini yenile"
          >
            <RefreshCw
              className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`}
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span className="hidden sm:inline">Yenile</span>
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={() => setIsCreateOpen(true)}
            className="gap-1.5"
          >
            <BookPlus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Yeni Ders Ekle</span>
          </Button>
        </div>
      </header>

      {/* Unified Surface: Search Toolbar + Table + Footer Summary Band */}
      <div className="overflow-hidden rounded-xl border border-border-subtle bg-surface">
        {/* Top Layer: Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle px-4 py-3">
          <div className="relative w-full sm:w-72">
            <Label htmlFor="subject-search-input" className="sr-only">
              Ders Ara
            </Label>
            <Search
              className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-text-muted"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <Input
              id="subject-search-input"
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Ders adına göre filtreleyin..."
              className="pl-9 pr-8"
            />
            {searchTerm ? (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-2.5 text-text-muted transition-colors hover:text-text-primary"
                aria-label="Aramayı temizle"
              >
                <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <span className="font-mono text-xs font-medium tabular-nums text-text-secondary">
            Tanımlı Dersler ({filteredSubjects.length})
          </span>
        </div>

        {/* Middle Layer: Edge-to-Edge Table / Loading / Error / Empty State */}
        {isLoading ? (
          <div className="flex h-48 items-center justify-center gap-2 text-sm text-text-secondary">
            <Loader2 className="h-5 w-5 animate-spin text-brand" strokeWidth={1.75} aria-hidden="true" />
            <span>Ders listesi yükleniyor...</span>
          </div>
        ) : isError ? (
          <div role="alert" className="space-y-3 p-5">
            <Alert variant="destructive" title="Dersler Yüklenemedi">
              {error instanceof Error ? error.message : 'Ders listesi alınırken bir hata oluştu.'}
            </Alert>
            <Button type="button" variant="outline" size="sm" onClick={() => void refetch()}>
              Tekrar Dene
            </Button>
          </div>
        ) : filteredSubjects.length === 0 ? (
          <div className="p-6">
            <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border-strong bg-surface-subtle/40 px-6 py-10 text-center">
              <BookOpen className="h-6 w-6 text-text-muted" strokeWidth={1.75} aria-hidden="true" />
              <p className="text-sm font-medium text-text-primary">
                {searchTerm
                  ? 'Arama kriterine uygun ders bulunamadı.'
                  : 'Henüz tanımlı ders bulunmuyor'}
              </p>
              {!searchTerm ? (
                <p className="max-w-md text-xs leading-relaxed text-text-secondary">
                  Kurumunuzda henüz bir ders tanımlanmamış. &quot;Yeni Ders Ekle&quot; butonunu kullanarak ilk dersinizi oluşturun.
                </p>
              ) : null}
            </div>
          </div>
        ) : (
          <Table>
            <caption className="sr-only">Tanımlı dersler listesi</caption>
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Ders Adı</TableHead>
                <TableHead scope="col">Durum</TableHead>
                <TableHead scope="col" className="text-right">İşlemler</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSubjects.map((subject) => (
                <TableRow key={subject.id}>
                  <TableCell>
                    <div className="flex items-center gap-2.5 text-sm font-medium text-text-primary">
                      <BookOpen className="h-4 w-4 shrink-0 text-text-muted" strokeWidth={1.75} aria-hidden="true" />
                      <span>{subject.name}</span>
                    </div>
                  </TableCell>

                  <TableCell>
                    <Badge variant="success">Aktif Müfredat</Badge>
                  </TableCell>

                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedSubjectForTopics(subject)}
                        className="h-8 gap-1.5 px-2.5 text-xs hover:border-brand/40 hover:text-brand"
                        aria-label={`${subject.name} konularını yönet`}
                      >
                        <ListOrdered className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                        <span>Konuları Yönet</span>
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => setSelectedSubjectForEdit(subject)}
                        className="h-8 w-8 text-text-secondary hover:bg-surface-subtle hover:text-text-primary"
                        aria-label={`${subject.name} dersini düzenle`}
                        title="Düzenle"
                      >
                        <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                        <span className="sr-only">Düzenle</span>
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => setSelectedSubjectForDelete(subject)}
                        className="h-8 w-8 text-text-secondary hover:bg-danger-bg hover:text-danger-text"
                        aria-label={`${subject.name} dersini sil`}
                        title="Sil"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                        <span className="sr-only">Sil</span>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        {/* Bottom Layer: Footer Summary Band */}
        {!isLoading && !isError ? (
          <div className="border-t border-border-subtle bg-surface-subtle/40 px-4 py-2.5 font-mono text-xs tabular-nums text-text-secondary">
            {searchTerm.trim()
              ? `Filtrelenen: ${filteredSubjects.length} / Toplam ${subjects.length} ders`
              : `Toplam ${subjects.length} ders kayıtlı`}
          </div>
        ) : null}
      </div>

      {/* Modals */}
      <SubjectCreateDialog
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        onSubmit={handleCreateSubmit}
      />

      <SubjectEditDialog
        open={Boolean(selectedSubjectForEdit)}
        onOpenChange={(open) => {
          if (!open) setSelectedSubjectForEdit(null);
        }}
        subject={selectedSubjectForEdit}
        onSubmit={handleUpdateSubmit}
      />

      <SubjectDeleteDialog
        open={Boolean(selectedSubjectForDelete)}
        onOpenChange={(open) => {
          if (!open) setSelectedSubjectForDelete(null);
        }}
        subject={selectedSubjectForDelete}
        onConfirm={handleDeleteConfirm}
      />

      <TopicManageDialog
        open={Boolean(selectedSubjectForTopics)}
        onOpenChange={(open) => {
          if (!open) setSelectedSubjectForTopics(null);
        }}
        subject={selectedSubjectForTopics}
      />
    </div>
  );
}
