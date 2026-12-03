import * as React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Database,
  FileSearch,
  Loader2,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Label } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Alert } from '@/components/ui/alert';
import { ApiError } from '@/lib/api/error-parser';
import { useAdminChatMutation } from '../api/aiRagApi';
import { RagBackfillCard } from '../components/RagBackfillCard';
import {
  useAnalyticsClassroomsQuery,
  useAnalyticsExamsQuery,
  useAnalyticsSubjectsQuery,
} from '@/features/analytics/api/analyticsApi';
import { useAppSelector } from '@/store';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

const SAMPLE_PROMPTS = [
  '12-A sınıfının son denemedeki matematik net ortalaması ve zayıf konuları nelerdir?',
  'Tüm sınıflar genelinde katılım oranı en düşük olan sınav hangisidir?',
  'Türkçe dersinde başarı düşüşü yaşayan öğrenciler ve tespit edilen ortak konular nelerdir?',
];

const MARKDOWN_COMPONENTS: React.ComponentProps<typeof ReactMarkdown>['components'] = {
  h1: ({ children }) => (
    <h3 className="text-base font-semibold text-text-primary mt-3 mb-1.5 first:mt-0">{children}</h3>
  ),
  h2: ({ children }) => (
    <h4 className="text-sm font-semibold text-text-primary mt-3 mb-1.5 first:mt-0">{children}</h4>
  ),
  h3: ({ children }) => (
    <h5 className="text-sm font-semibold text-text-primary mt-2.5 mb-1 first:mt-0">{children}</h5>
  ),
  p: ({ children }) => (
    <p className="text-sm text-text-primary leading-relaxed my-1.5 first:mt-0 last:mb-0">
      {children}
    </p>
  ),
  ul: ({ children }) => (
    <ul className="list-disc pl-5 my-1.5 space-y-1 text-sm text-text-primary">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal pl-5 my-1.5 space-y-1 text-sm text-text-primary">{children}</ol>
  ),
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  table: ({ children }) => (
    <div className="my-2.5 w-full overflow-x-auto rounded-lg border border-border-subtle bg-surface">
      <table className="w-full border-collapse text-left text-xs">{children}</table>
    </div>
  ),
  thead: ({ children }) => (
    <thead className="bg-surface-subtle text-text-secondary">{children}</thead>
  ),
  tbody: ({ children }) => <tbody className="divide-y divide-border-subtle">{children}</tbody>,
  tr: ({ children }) => (
    <tr className="transition-colors hover:bg-surface-subtle/50">{children}</tr>
  ),
  th: ({ children }) => (
    <th className="border-b border-border-subtle px-3 py-2 text-[11px] font-medium uppercase tracking-[0.04em] text-text-secondary whitespace-nowrap">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="px-3 py-2 align-top text-xs text-text-primary tabular-nums whitespace-nowrap">
      {children}
    </td>
  ),
  blockquote: ({ children }) => (
    <blockquote className="border-l-2 border-brand/40 pl-3 my-2 text-sm text-text-secondary">
      {children}
    </blockquote>
  ),
};

export function AdminAiAssistantPage() {
  const role = useAppSelector((state) => state.auth.user?.role);
  const canAccess = role === 'ADMIN' || role === 'SUPER_ADMIN';

  const [messages, setMessages] = React.useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = React.useState('');
  const [selectedClassroomId, setSelectedClassroomId] = React.useState<string>('');
  const [selectedSubjectId, setSelectedSubjectId] = React.useState<string>('');
  const [selectedExamId, setSelectedExamId] = React.useState<string>('');
  const [showBackfillCard, setShowBackfillCard] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  const classroomsQuery = useAnalyticsClassroomsQuery();
  const subjectsQuery = useAnalyticsSubjectsQuery();
  const examsQuery = useAnalyticsExamsQuery();

  const chatMutation = useAdminChatMutation();

  const scrollToBottom = () => {
    if (typeof messagesEndRef.current?.scrollIntoView === 'function') {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  React.useEffect(() => {
    scrollToBottom();
  }, [messages, chatMutation.isPending]);

  if (!canAccess) {
    return (
      <div className="mx-auto max-w-2xl py-12" role="alert">
        <Alert variant="destructive" title="Yetkisiz Erişim">
          Bu sayfaya yalnızca kurum yöneticileri (ADMIN) ve platform yöneticileri (SUPER_ADMIN) erişebilir.
        </Alert>
      </div>
    );
  }

  const handleSendMessage = async (textToSend?: string) => {
    const rawText = textToSend !== undefined ? textToSend : inputMessage;
    const trimmed = rawText.trim();
    if (!trimmed || chatMutation.isPending) return;

    if (trimmed.length > 4000) {
      setErrorMessage('Soru metni 4000 karakterden uzun olamaz.');
      return;
    }

    setErrorMessage(null);

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage('');

    try {
      const response = await chatMutation.mutateAsync({
        message: trimmed,
        classroomId: selectedClassroomId || undefined,
        subjectId: selectedSubjectId || undefined,
        examId: selectedExamId || undefined,
      });

      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: response.answer,
        timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else if (
        err instanceof Error &&
        (err.name === 'TimeoutError' || err.name === 'AbortError')
      ) {
        setErrorMessage(
          'AI Asistanı yanıt süresi aşıldı. Çok adımlı sorgular zaman alabilir; lütfen tekrar deneyiniz.'
        );
      } else {
        setErrorMessage('AI Asistanı yanıt verirken bir hata oluştu. Lütfen tekrar deneyiniz.');
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleClearChat = () => {
    setMessages([]);
    setErrorMessage(null);
  };

  const handleClearFilters = () => {
    setSelectedClassroomId('');
    setSelectedSubjectId('');
    setSelectedExamId('');
  };

  const hasActiveFilters = Boolean(
    selectedClassroomId || selectedSubjectId || selectedExamId
  );

  return (
    <div className="mx-auto max-w-6xl space-y-5 pb-6">
      {/* Kutusuz Sayfa Başlığı */}
      <div className="flex flex-col gap-4 border-b border-border-subtle pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-brand">
            AKADEMİK VERİ ASİSTANI
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-[-0.02em] text-text-primary">
              AI Asistanı
            </h1>
            <Badge variant="default">Kurum Bilgi Bankası</Badge>
          </div>
          <p className="mt-1.5 max-w-2xl text-sm text-text-secondary">
            Kurum sınav sonuçları, konu eksikleri ve öğretmen gözlemleri hakkında doğal dilde
            sorular sorun.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowBackfillCard(!showBackfillCard)}
            className="gap-1.5"
            aria-expanded={showBackfillCard}
          >
            <Database className="h-4 w-4 text-brand" strokeWidth={1.75} aria-hidden="true" />
            <span>Veri Senkronizasyonu</span>
            {showBackfillCard ? (
              <ChevronUp className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            )}
          </Button>

          {messages.length > 0 ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleClearChat}
              className="gap-1.5 text-text-secondary hover:border-danger-border hover:text-danger-text"
              aria-label="Sohbet geçmişini temizle"
            >
              <Trash2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Temizle</span>
            </Button>
          ) : null}
        </div>
      </div>

      {/* Açılır Veri Güncelleme Paneli */}
      {showBackfillCard ? <RagBackfillCard /> : null}

      {/* Tek Parça Kurumsal Veri Çalışma Alanı */}
      <div className="flex min-h-[540px] max-h-[calc(100vh-210px)] flex-col overflow-hidden rounded-xl border border-border-subtle bg-surface">
        {/* Üst Katman: Kompakt Bağlam Filtre Şeridi */}
        <div className="flex flex-col gap-3 border-b border-border-subtle bg-surface-subtle/40 px-4 py-3 sm:flex-row sm:items-end">
          <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <Label htmlFor="ai-classroom-filter" className="text-xs">
                Hedef Sınıf
              </Label>
              <Select
                id="ai-classroom-filter"
                value={selectedClassroomId}
                onChange={(e) => setSelectedClassroomId(e.target.value)}
                disabled={chatMutation.isPending}
                className="h-8 text-xs"
              >
                <option value="">Tüm Kurum Sınıfları</option>
                {(classroomsQuery.data || []).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1">
              <Label htmlFor="ai-subject-filter" className="text-xs">
                Hedef Ders
              </Label>
              <Select
                id="ai-subject-filter"
                value={selectedSubjectId}
                onChange={(e) => setSelectedSubjectId(e.target.value)}
                disabled={chatMutation.isPending}
                className="h-8 text-xs"
              >
                <option value="">Tüm Dersler</option>
                {(subjectsQuery.data || []).map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1">
              <Label htmlFor="ai-exam-filter" className="text-xs">
                Hedef Sınav
              </Label>
              <Select
                id="ai-exam-filter"
                value={selectedExamId}
                onChange={(e) => setSelectedExamId(e.target.value)}
                disabled={chatMutation.isPending}
                className="h-8 text-xs"
              >
                <option value="">Tüm Sınavlar</option>
                {(examsQuery.data || []).map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    {ex.title} ({ex.examType})
                  </option>
                ))}
              </Select>
            </div>
          </div>

          {hasActiveFilters ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleClearFilters}
              className="h-8 shrink-0 gap-1 text-xs text-text-secondary hover:text-text-primary"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              Filtreleri Temizle
            </Button>
          ) : null}
        </div>

        {/* Orta Katman: Belge / Analiz Akışı */}
        <div
          role="log"
          aria-live="polite"
          aria-label="AI Sohbet Akışı"
          className="flex-1 overflow-y-auto"
        >
          <div className="mx-auto w-full max-w-3xl px-5 py-6 sm:px-6">
            {messages.length === 0 ? (
              <div className="space-y-5 py-4">
                <div className="space-y-2">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border-subtle bg-surface-subtle text-brand">
                    <FileSearch className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                  </div>
                  <h2 className="text-base font-semibold tracking-[-0.01em] text-text-primary">
                    LearnIQ Bilgi Bankasına Sorun
                  </h2>
                  <p className="text-xs text-text-secondary">
                    Sınav sonuçları, sınıf netleri, konu eksikleri ve öğretmen gözlemleri hakkında
                    hızlı analiz alın.
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-text-secondary">
                    Örnek Sorular
                  </p>
                  {SAMPLE_PROMPTS.map((prompt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSendMessage(prompt)}
                      className="group flex w-full items-center justify-between gap-3 rounded-lg border border-border-subtle bg-surface px-3.5 py-2.5 text-left text-xs text-text-primary transition-colors hover:border-border-strong hover:bg-surface-subtle"
                    >
                      <span>{prompt}</span>
                      <ArrowUpRight
                        className="h-3.5 w-3.5 shrink-0 text-text-muted transition-colors group-hover:text-brand"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((msg) => {
                  const isUser = msg.role === 'user';

                  if (isUser) {
                    return (
                      <article
                        key={msg.id}
                        className="space-y-1.5 rounded-r-lg border-l-2 border-brand bg-surface-subtle px-4 py-3"
                      >
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-xs font-semibold text-text-primary">Yönetici</span>
                          <span className="font-mono text-[11px] tabular-nums text-text-muted">
                            {msg.timestamp}
                          </span>
                        </div>
                        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-text-primary">
                          {msg.content}
                        </p>
                      </article>
                    );
                  }

                  return (
                    <article
                      key={msg.id}
                      className="space-y-2 border-b border-border-subtle py-4 last:border-b-0"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-xs font-semibold text-brand">LearnIQ Asistanı</span>
                        <span className="font-mono text-[11px] tabular-nums text-text-muted">
                          {msg.timestamp}
                        </span>
                      </div>
                      <div className="max-w-none break-words text-sm leading-relaxed space-y-2">
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          components={MARKDOWN_COMPONENTS}
                        >
                          {msg.content}
                        </ReactMarkdown>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Yüklenme Durumu */}
            {chatMutation.isPending ? (
              <div className="flex items-center gap-2.5 py-3 text-xs text-text-secondary">
                <Loader2
                  className="h-4 w-4 animate-spin text-brand"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>Kurum verileri taranıyor ve yanıt hazırlanıyor...</span>
              </div>
            ) : null}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Alt Katman: Sabit Sorgu Kutusu */}
        <div className="border-t border-border-subtle bg-surface px-4 py-3">
          <div className="mx-auto w-full max-w-3xl space-y-2.5">
            {errorMessage ? (
              <div role="alert" aria-live="polite">
                <Alert variant="destructive" title="İşlem Hatası">
                  {errorMessage}
                </Alert>
              </div>
            ) : null}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              method="post"
              noValidate
              className="space-y-2"
            >
              <div className="relative">
                <label htmlFor="ai-chat-input" className="sr-only">
                  Yapay zekaya soru sorun
                </label>
                <textarea
                  id="ai-chat-input"
                  rows={2}
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={chatMutation.isPending}
                  placeholder="Kurum sınavları, sınıf başarıları veya öğrenci gözlemleri hakkında sorunuzu yazın... (Enter ile gönderin, Shift+Enter yeni satır)"
                  maxLength={4000}
                  aria-label="Yapay zekaya soru sorun"
                  className="w-full resize-none rounded-lg border border-border-subtle bg-surface px-3.5 py-2.5 pr-28 text-sm text-text-primary transition-colors placeholder:text-text-muted hover:border-border-strong focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/20 disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:opacity-60"
                />
                <div className="absolute right-2.5 bottom-2.5 flex items-center gap-1.5">
                  <Button
                    type="submit"
                    size="sm"
                    disabled={!inputMessage.trim() || chatMutation.isPending}
                    className="h-8 px-3 gap-1.5"
                    aria-label="Soruyu Gönder"
                  >
                    {chatMutation.isPending ? (
                      <Loader2
                        className="h-3.5 w-3.5 animate-spin"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    ) : (
                      <Send className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    )}
                    <span className="hidden sm:inline">Gönder</span>
                  </Button>
                </div>
              </div>

              <div className="flex items-center justify-between px-0.5 text-[11px] text-text-secondary">
                <span>Enter tuşu ile gönderin, yeni satır için Shift+Enter kullanın.</span>
                <span
                  className={`font-mono tabular-nums ${
                    inputMessage.length > 3900 ? 'font-semibold text-danger-text' : ''
                  }`}
                >
                  {inputMessage.length} / 4000
                </span>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
