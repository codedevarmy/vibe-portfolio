import { AlertTriangle, CheckCircle2, Download, Trash2, X } from 'lucide-react';
import {
  MODEL_GROUPS,
  SUPPORTED_MODELS,
  useBrowserAI,
} from '@/src/context/BrowserAIContext';
import { Alert, AlertAction, AlertDescription, AlertTitle } from '@/src/components/ui/alert';
import { Badge } from '@/src/components/ui/badge';
import { Button } from '@/src/components/ui/button';
import {
  Card,
  CardContent,
} from '@/src/components/ui/card';
import { Field, FieldDescription, FieldLabel } from '@/src/components/ui/field';
import { Progress } from '@/src/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@/src/components/ui/select';
import { Spinner } from '@/src/components/ui/spinner';

export function BrowserAIToolbar() {
  const {
    gpuStatus,
    selectedModelId,
    setSelectedModelId,
    selectedModel,
    loadedModelId,
    loadedWithWorker,
    useWorker,
    isLoading,
    isGenerating,
    progress,
    progressText,
    loadAttempt,
    maxAttempts,
    error,
    clearError,
    loadModelWithRetry,
    unloadModel,
  } = useBrowserAI();

  const isSelectedLoaded =
    loadedModelId === selectedModelId && loadedWithWorker === useWorker;
  const isDifferentModelLoaded = loadedModelId !== null && !isSelectedLoaded;

  const handleLoad = async () => {
    try {
      await loadModelWithRetry(selectedModelId, 3, { useWorker });
    } catch {
      // Mapped error is already displayed via context Alert
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardContent className="flex flex-col gap-4 pt-6">
          <div className="flex flex-col lg:flex-row lg:items-end gap-3">
            <Field className="flex-1 min-w-0">
              <FieldLabel htmlFor="browser-ai-global-model">
                Active Model
              </FieldLabel>
              <Select
                value={selectedModelId}
                onValueChange={setSelectedModelId}
                disabled={isLoading || isGenerating}
                position="popper"
              >
                <SelectTrigger
                  id="browser-ai-global-model"
                  className="w-full items-center"
                >
                  <SelectValue placeholder="Select a supported model">
                    {selectedModel.id}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="max-h-80">
                  {MODEL_GROUPS.map((group, groupIndex) => {
                    const items = SUPPORTED_MODELS.filter(
                      (m) => m.category === group.category
                    );
                    return (
                      <div key={group.category}>
                        {groupIndex > 0 && <SelectSeparator />}
                        <SelectGroup>
                          <SelectLabel>{group.label}</SelectLabel>
                          {items.map((model) => (
                            <SelectItem
                              key={model.id}
                              value={model.id}
                              disabled={model.comingSoon}
                              className="items-center"
                            >
                              <div className="flex flex-col items-start text-left">
                                <span className="font-mono text-xs leading-snug">
                                  {model.id}
                                  {model.comingSoon ? ' (Coming Soon)' : ''}
                                </span>
                                <span className="text-[11px] leading-snug text-muted-foreground">
                                  {model.description} · {model.bestFor} · {model.memory}
                                </span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </div>
                    );
                  })}
                </SelectContent>
              </Select>
              <FieldDescription>
                {selectedModel.category} · {selectedModel.description} ·{' '}
                {selectedModel.bestFor} ·{' '}
                <span className="font-mono text-chart-2">{selectedModel.memory}</span>
              </FieldDescription>
            </Field>

            <div className="flex flex-wrap items-center gap-2 shrink-0 lg:pb-[22px]">
              <Button
                type="button"
                onClick={handleLoad}
                disabled={isLoading || isGenerating || gpuStatus === 'unavailable'}
              >
                {isLoading ? (
                  <>
                    <Spinner className="size-4" />
                    <span>Loading ({progress}%)</span>
                  </>
                ) : (
                  <>
                    <Download className="size-4" aria-hidden="true" />
                    <span>
                      {isSelectedLoaded
                        ? 'Reload Model'
                        : isDifferentModelLoaded
                          ? 'Switch Model'
                          : 'Load Model'}
                    </span>
                  </>
                )}
              </Button>

              {loadedModelId && !isLoading && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={unloadModel}
                  disabled={isGenerating}
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                  <span>Unload</span>
                </Button>
              )}
            </div>
          </div>

          {/* Global Progress Tracker */}
          <div className="flex flex-col gap-2 rounded-lg border border-border bg-muted/40 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                {isLoading ? (
                  <Spinner className="size-3.5 text-chart-2 shrink-0" />
                ) : loadedModelId ? (
                  <CheckCircle2
                    className="size-3.5 text-chart-2 shrink-0"
                    aria-hidden="true"
                  />
                ) : null}
                <span className="font-medium text-foreground truncate">
                  {isLoading
                    ? `Loading ${selectedModel.id}…`
                    : loadedModelId
                      ? `Ready: ${loadedModelId}`
                      : 'No model loaded'}
                </span>
                {loadedModelId && !isLoading && (
                  <Badge
                    variant="outline"
                    className="font-mono text-[10px] uppercase tracking-wider"
                  >
                    {loadedWithWorker ? 'Worker' : 'Main thread'}
                  </Badge>
                )}
                {isLoading && loadAttempt > 0 && (
                  <Badge
                    variant="secondary"
                    className="font-mono text-[10px] uppercase tracking-wider"
                  >
                    Attempt {loadAttempt}/{maxAttempts}
                  </Badge>
                )}
              </div>

              <span className="font-mono text-[11px] text-muted-foreground shrink-0">
                {isLoading || loadedModelId ? `${progress}%` : '0%'}
              </span>
            </div>

            <Progress
              value={isLoading ? progress : loadedModelId ? 100 : 0}
              aria-label="Model loading progress"
            />

            <p className="text-[11px] text-muted-foreground truncate">
              {progressText ||
                (loadedModelId
                  ? 'Model stays active in memory across Browser AI pages and is cached locally in the browser.'
                  : 'Select a model and click Load Model (retries up to 3 times on transient failures).')}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* WebGPU Unavailable Warning */}
      {gpuStatus === 'unavailable' && !error && (
        <Alert variant="destructive">
          <AlertTriangle className="size-4" aria-hidden="true" />
          <AlertTitle>WebGPU not available</AlertTitle>
          <AlertDescription>
            <strong>Cause:</strong> Browser doesn&apos;t support WebGPU.{' '}
            <strong>Solution:</strong> Switch to Chrome/Edge Canary.
          </AlertDescription>
        </Alert>
      )}

      {/* Mapped Error Alert */}
      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="size-4" aria-hidden="true" />
          <AlertTitle>{error.error}</AlertTitle>
          <AlertDescription className="flex flex-col gap-1">
            <span>
              <strong>Cause:</strong> {error.cause}. <strong>Solution:</strong>{' '}
              {error.solution}.
            </span>
            {error.rawMessage && error.rawMessage !== error.cause && (
              <span className="font-mono text-[11px] opacity-80 break-all">
                Details: {error.rawMessage}
              </span>
            )}
          </AlertDescription>
          <AlertAction>
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={clearError}
              aria-label="Dismiss error"
            >
              <X className="size-3.5" />
            </Button>
          </AlertAction>
        </Alert>
      )}
    </div>
  );
}
