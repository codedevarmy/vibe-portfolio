import { useMemo, useState } from 'react';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  MessageSquarePlus,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/src/components/ui/alert';
import { Badge } from '@/src/components/ui/badge';
import { Bubble, BubbleContent } from '@/src/components/ui/bubble';
import { Button } from '@/src/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/src/components/ui/card';
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from '@/src/components/ui/code-block';
import { Field, FieldDescription, FieldLabel } from '@/src/components/ui/field';
import { Input } from '@/src/components/ui/input';
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageGroup,
  MessageHeader,
} from '@/src/components/ui/message';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/src/components/ui/select';
import { Spinner } from '@/src/components/ui/spinner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/src/components/ui/tabs';
import { Textarea } from '@/src/components/ui/textarea';
import { INTERVIEW_CONTENT_TYPES } from '@/src/lib/ghostwriter-prompts';
import {
  completeInterviewFn,
  createInterviewFn,
  deleteInterviewFn,
  getContentMakerMetaFn,
  listInterviewsFn,
  sendInterviewMessageFn,
  type SerializedInterview,
} from '@/src/server/content-maker';

import {
  ADMIN_PENDING_MIN_MS,
  ADMIN_PENDING_MS,
  AdminPending,
} from '@/src/components/admin/admin-pending';

export const Route = createFileRoute('/admin/get-interviewed')({
  loader: async () => {
    const [meta, interviews] = await Promise.all([
      getContentMakerMetaFn(),
      listInterviewsFn(),
    ]);
    return { meta, interviews };
  },
  head: () => ({
    meta: [
      { title: 'Get Interviewed — Content Maker' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  pendingComponent: AdminPending,
  pendingMs: ADMIN_PENDING_MS,
  pendingMinMs: ADMIN_PENDING_MIN_MS,
  component: GetInterviewedPage,
});

const UTC_MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

function formatUtcDate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${UTC_MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

function GetInterviewedPage() {
  const { meta, interviews: initialInterviews } = Route.useLoaderData();
  const navigate = useNavigate();

  const [interviews, setInterviews] = useState<SerializedInterview[]>(initialInterviews);
  const [activeId, setActiveId] = useState<string | null>(initialInterviews[0]?.id ?? null);
  const [isCreatingNew, setIsCreatingNew] = useState(initialInterviews.length === 0);

  const [topic, setTopic] = useState('');
  const [selectedModel, setSelectedModel] = useState<string>(meta.defaultModel);
  const [replyInput, setReplyInput] = useState('');

  const [isStarting, setIsStarting] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const activeInterview = useMemo(
    () => interviews.find((i) => i.id === activeId) ?? null,
    [interviews, activeId]
  );

  function upsertInterview(updated: SerializedInterview) {
    setInterviews((prev) => {
      const exists = prev.some((i) => i.id === updated.id);
      if (!exists) return [updated, ...prev];
      return [updated, ...prev.filter((i) => i.id !== updated.id)];
    });
  }

  async function handleStartInterview(event: React.FormEvent) {
    event.preventDefault();
    if (topic.trim().length < 3) {
      setErrorMessage('Enter an interview topic with at least 3 characters.');
      return;
    }
    setErrorMessage(null);
    setIsStarting(true);
    try {
      const created = await createInterviewFn({
        data: { topic: topic.trim(), model: selectedModel },
      });
      upsertInterview(created);
      setActiveId(created.id);
      setIsCreatingNew(false);
      setTopic('');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to start interview session.'
      );
    } finally {
      setIsStarting(false);
    }
  }

  async function sendAnswer(text: string) {
    if (!activeInterview || !text.trim()) return;
    setErrorMessage(null);
    setIsSending(true);
    try {
      const updated = await sendInterviewMessageFn({
        data: {
          interviewId: activeInterview.id,
          message: text.trim(),
          model: selectedModel,
        },
      });
      upsertInterview(updated);
      setReplyInput('');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Could not send answer. Please retry.'
      );
    } finally {
      setIsSending(false);
    }
  }

  async function handleComplete() {
    if (!activeInterview) return;
    setErrorMessage(null);
    setIsCompleting(true);
    try {
      const updated = await completeInterviewFn({ data: { id: activeInterview.id } });
      upsertInterview(updated);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Could not mark interview complete.'
      );
    } finally {
      setIsCompleting(false);
    }
  }

  async function handleDelete(id: string) {
    setErrorMessage(null);
    try {
      await deleteInterviewFn({ data: { id } });
      setInterviews((prev) => {
        const next = prev.filter((i) => i.id !== id);
        if (activeId === id) {
          setActiveId(next[0]?.id ?? null);
          if (next.length === 0) setIsCreatingNew(true);
        }
        return next;
      });
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to delete interview.');
    }
  }

  return (
    <main className="flex-1 px-4 py-6 lg:px-6 flex flex-col gap-6 max-w-7xl w-full mx-auto">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs uppercase tracking-[0.14em] text-chart-2">
              Content Maker · Step 1
            </span>
            <Badge
              variant={meta.providers.gemini ? 'outline' : 'destructive'}
              className="font-mono text-[10px] uppercase tracking-wider"
            >
              {meta.providers.gemini ? 'Gemini ready' : 'GEMINI_API_KEY unset'}
            </Badge>
          </div>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight">
            Get Interviewed
          </h2>
          <p className="text-sm text-muted-foreground max-w-2xl">
            Adaptive one-question-at-a-time interview powered by the Ghostwriter interviewer prompt.
            Every turn saves automatically to your database so you can resume anytime or write an
            article from the transcript.
          </p>
        </div>

        <Button
          type="button"
          size="sm"
          onClick={() => {
            setIsCreatingNew(true);
            setErrorMessage(null);
          }}
        >
          <MessageSquarePlus className="size-4" aria-hidden="true" />
          <span>New Interview</span>
        </Button>
      </div>

      {!meta.providers.gemini && (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertTitle>Gemini credential missing</AlertTitle>
          <AlertDescription>
            Configure <code className="font-mono text-xs">GEMINI_API_KEY</code> on the server to
            receive AI interviewer follow-up questions.
          </AlertDescription>
        </Alert>
      )}

      {errorMessage && (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertTitle>Interview error</AlertTitle>
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle className="text-base">Saved Interviews</CardTitle>
            <CardDescription>
              {interviews.length} session{interviews.length === 1 ? '' : 's'} stored in database
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {interviews.length === 0 ? (
              <p className="text-xs text-muted-foreground py-4 text-center">
                No saved interviews yet. Start your first interview to create a transcript.
              </p>
            ) : (
              interviews.map((item) => {
                const isSelected = !isCreatingNew && item.id === activeId;
                return (
                  <div
                    key={item.id}
                    className={`rounded-lg border p-3 flex flex-col gap-2 transition-colors ${
                      isSelected
                        ? 'border-primary bg-muted/60'
                        : 'border-border hover:bg-muted/30'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setActiveId(item.id);
                        setIsCreatingNew(false);
                        setErrorMessage(null);
                      }}
                      className="text-left flex flex-col gap-1"
                    >
                      <span className="text-sm font-medium leading-snug line-clamp-2">
                        {item.topic}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                        <Badge
                          variant={item.status === 'completed' ? 'default' : 'secondary'}
                          className="text-[10px]"
                        >
                          {item.status === 'completed' ? 'Completed' : 'In progress'}
                        </Badge>
                        <span>{item.messages.length} msgs</span>
                        <span>· {formatUtcDate(item.updatedAt)}</span>
                      </div>
                    </button>
                    <div className="flex items-center justify-between pt-1 border-t border-border/60">
                      <button
                        type="button"
                        onClick={() =>
                          void navigate({
                            to: '/admin/write-article',
                            search: { interviewId: item.id },
                          })
                        }
                        className="text-xs text-chart-2 hover:underline inline-flex items-center gap-1"
                      >
                        Write article
                        <ArrowRight className="size-3" />
                      </button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        aria-label={`Delete interview ${item.topic}`}
                        onClick={() => void handleDelete(item.id)}
                      >
                        <Trash2 className="size-3.5 text-muted-foreground" />
                      </Button>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        <div className="lg:col-span-8 flex flex-col gap-4">
          {isCreatingNew || !activeInterview ? (
            <Card>
              <CardHeader>
                <CardTitle>Start a new interview</CardTitle>
                <CardDescription>
                  Enter the topic you want to explore. The interviewer follows the
                  Open-Focused-Closed questioning model and saves every response in real time.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleStartInterview} className="flex flex-col gap-5">
                  <Field>
                    <FieldLabel htmlFor="interview-topic">Interview topic</FieldLabel>
                    <Input
                      id="interview-topic"
                      placeholder="e.g. How we cut API p99 latency by 65% with PostgreSQL partial indexes"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      required
                    />
                    <FieldDescription>
                      Your interview transcript will immediately be saved under this title in the
                      database.
                    </FieldDescription>
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="interview-model">Gemini model</FieldLabel>
                    <Select value={selectedModel} onValueChange={setSelectedModel}>
                      <SelectTrigger id="interview-model" className="w-full sm:w-80">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {meta.geminiModels.map((m) => (
                          <SelectItem key={m.id} value={m.id}>
                            {m.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>

                  <div className="flex items-center justify-end gap-2">
                    {activeInterview && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsCreatingNew(false)}
                      >
                        Cancel
                      </Button>
                    )}
                    <Button type="submit" disabled={isStarting || topic.trim().length < 3}>
                      {isStarting ? <Spinner /> : <Sparkles className="size-4" />}
                      <span>{isStarting ? 'Starting...' : 'Start Interview'}</span>
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          ) : (
            <Tabs defaultValue="chat" className="w-full">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <TabsList>
                  <TabsTrigger value="chat">Conversation</TabsTrigger>
                  <TabsTrigger value="transcript">Transcript Markdown</TabsTrigger>
                </TabsList>

                <div className="flex flex-wrap items-center gap-2">
                  {activeInterview.status !== 'completed' && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleComplete}
                      disabled={isCompleting}
                    >
                      {isCompleting ? <Spinner /> : <CheckCircle2 className="size-4" />}
                      <span>Finish & Save</span>
                    </Button>
                  )}
                  <Button
                    type="button"
                    size="sm"
                    onClick={() =>
                      void navigate({
                        to: '/admin/write-article',
                        search: { interviewId: activeInterview.id },
                      })
                    }
                  >
                    <span>Write Article</span>
                    <ArrowRight className="size-4" />
                  </Button>
                </div>
              </div>

              <TabsContent value="chat" className="mt-4">
                <Card>
                  <CardHeader>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <CardTitle className="text-lg">{activeInterview.topic}</CardTitle>
                        <CardDescription>
                          {activeInterview.contentType || 'Content type pending'} ·{' '}
                          {activeInterview.messages.length} turns saved
                        </CardDescription>
                      </div>
                      <Badge
                        variant={
                          activeInterview.status === 'completed' ? 'default' : 'secondary'
                        }
                      >
                        {activeInterview.status === 'completed' ? 'Completed' : 'In progress'}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-5">
                    <div className="max-h-[460px] overflow-y-auto pr-2 flex flex-col gap-4">
                      <MessageGroup>
                        {activeInterview.messages.map((msg, idx) => (
                          <Message
                            key={`${msg.timestamp}-${idx}`}
                            align={msg.role === 'user' ? 'end' : 'start'}
                          >
                            {msg.role === 'assistant' && (
                              <MessageAvatar>
                                <Sparkles className="size-4 text-chart-2" aria-hidden="true" />
                              </MessageAvatar>
                            )}
                            <MessageContent>
                              <MessageHeader>
                                {msg.role === 'assistant' ? 'Interviewer' : 'You'}
                              </MessageHeader>
                              <Bubble
                                align={msg.role === 'user' ? 'end' : 'start'}
                                variant={msg.role === 'user' ? 'secondary' : 'muted'}
                              >
                                <BubbleContent className="whitespace-pre-wrap">
                                  {msg.content}
                                </BubbleContent>
                              </Bubble>
                            </MessageContent>
                          </Message>
                        ))}

                        {isSending && (
                          <Message align="start">
                            <MessageAvatar>
                              <Spinner />
                            </MessageAvatar>
                            <MessageContent>
                              <MessageHeader>Interviewer</MessageHeader>
                              <Bubble variant="muted">
                                <BubbleContent className="text-muted-foreground">
                                  Thinking of the next question...
                                </BubbleContent>
                              </Bubble>
                            </MessageContent>
                          </Message>
                        )}
                      </MessageGroup>
                    </div>

                    {activeInterview.messages.length === 1 &&
                      activeInterview.status !== 'completed' && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-border">
                          {INTERVIEW_CONTENT_TYPES.map((ct) => (
                            <Button
                              key={ct.id}
                              type="button"
                              variant="outline"
                              disabled={isSending}
                              onClick={() => void sendAnswer(ct.id)}
                              className="h-auto py-2.5 px-3 justify-start text-left flex-col items-start gap-0.5"
                            >
                              <span className="text-xs font-semibold">{ct.label}</span>
                              <span className="text-[11px] font-normal text-muted-foreground">
                                {ct.description}
                              </span>
                            </Button>
                          ))}
                        </div>
                      )}

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        void sendAnswer(replyInput);
                      }}
                      className="flex flex-col gap-3 pt-3 border-t border-border"
                    >
                      <Textarea
                        rows={3}
                        placeholder='Share your answer (paste code, error logs, or real metrics — type "done" anytime to complete)...'
                        value={replyInput}
                        onChange={(e) => setReplyInput(e.target.value)}
                        disabled={isSending}
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Select value={selectedModel} onValueChange={setSelectedModel}>
                          <SelectTrigger className="w-52 h-8 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {meta.geminiModels.map((m) => (
                              <SelectItem key={m.id} value={m.id}>
                                {m.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>

                        <Button
                          type="submit"
                          disabled={isSending || !replyInput.trim()}
                        >
                          {isSending ? <Spinner /> : <Send className="size-4" />}
                          <span>{isSending ? 'Saving...' : 'Send Answer'}</span>
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="transcript" className="mt-4">
                <CodeBlock size="sm">
                  <CodeBlockHeader>
                    <CodeBlockTitle>Transcript · {activeInterview.topic}</CodeBlockTitle>
                    <CodeBlockActions>
                      <CodeBlockCopyButton value={activeInterview.transcriptMd} />
                    </CodeBlockActions>
                  </CodeBlockHeader>
                  <CodeBlockContent wrap className="max-h-[560px]">
                    {activeInterview.transcriptMd}
                  </CodeBlockContent>
                </CodeBlock>
              </TabsContent>
            </Tabs>
          )}
        </div>
      </div>
    </main>
  );
}
