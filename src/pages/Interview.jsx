import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AppHeader } from "../component/AppHeader";
import { Card } from "../component/ui/card";
import { Button } from "../component/ui/button";
import { Progress } from "../component/ui/progress";
import { Textarea } from "../component/ui/textarea";
import {
  ArrowLeft,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  AlertTriangle,
  Loader2 } from
"lucide-react";
import { getTopic } from "../data/topics.ts";
import {
  pickNextQuestion,
  scoreAnswer,
  shouldContinue,
  summarize,
  saveSession } from


"../lib/interview";
import { useSpeechRecognition } from "../hooks/useSpeechRecognition";
import { toast } from "../hooks/use-toast";

const Interview = () => {
  const { topicId  } = useParams();
  console.log(topicId);
  const navigate = useNavigate();
  const topic = useMemo(() => getTopic(topicId), [topicId]);
  console.log(getTopic);

  const [asked, setAsked] = useState(new Set());
  const [current, setCurrent] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [questionStartedAt, setQuestionStartedAt] = useState(Date.now());
  const [submitting, setSubmitting] = useState(false);
  const [manualText, setManualText] = useState("");

  const sessionStartedAt = useRef(Date.now());

  const {
    supported,
    listening,
    transcript,
    interim,
    error,
    start,
    stop,
    reset
  } = useSpeechRecognition();

  // Bootstrap first question.
  useEffect(() => {
    if (!topic) return;
    const first = pickNextQuestion(topic, new Set(), null);
    if (first) {
      setCurrent(first);
      setAsked(new Set([first.id]));
      setQuestionStartedAt(Date.now());
    }
  }, [topic]);

  if (!topic) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F7F8F9]">
        <AppHeader />
        <main className="flex-1 py-8 md:py-12 flex justify-center">
           <div className="w-full max-w-3xl px-4">

          <Card className="p-8 max-w-md mx-auto text-center surface-card">
            <h1 className="text-xl font-semibold">Topic not found</h1>
            <p className="text-sm text-muted-foreground mt-2">
              That interview topic doesn't exist.
            </p>
            <Button asChild className="mt-4">
              <Link to="/">Back to topics</Link>
            </Button>
          </Card>
           </div>
        </main>
      </div>);

  }

  const liveAnswer = (transcript + (interim ? " " + interim : "")).trim();
  const finalAnswer = (transcript + " " + manualText).trim();
  const wordCount = finalAnswer ? finalAnswer.split(/\s+/).filter(Boolean).length : 0;

  const totalPlanned = 10;
  const progressPct = Math.min(100, answers.length / totalPlanned * 100);

  const handleSubmit = async () => {
    if (!current) return;
    if (listening) stop();
    if (wordCount < 1) {
      toast({
        title: "No answer captured",
        description: "Speak your answer or type it before submitting.",
        variant: "destructive"
      });
      return;
    }

    setSubmitting(true);
    const scored = scoreAnswer(current, finalAnswer);
    const record = {
      questionId: current.id,
      question: current.question,
      difficulty: current.difficulty,
      answer: finalAnswer,
      durationMs: Date.now() - questionStartedAt,
      idealHint: current.idealHint,
      ...scored
    };
    const nextAnswers = [...answers, record];
    setAnswers(nextAnswers);

    console.log("Recorded answer:", record);

    // Decide next step.
    const goOn = shouldContinue(nextAnswers);
    if (!goOn) {
      finishSession(nextAnswers);
      return;
    }
    const next = pickNextQuestion(topic, new Set([...asked, current.id]), record.score);
    if (!next) {
      finishSession(nextAnswers);
      return;
    }
    setAsked((prev) => new Set([...prev, next.id]));
    setCurrent(next);
    setQuestionStartedAt(Date.now());
    reset();
    setManualText("");
    setSubmitting(false);
  };

  const finishSession = (finalAnswers) => {
    const { overallScore, summary } = summarize(finalAnswers);
    const session = {
      id: `${Date.now()}`,
      topicId: topic.id,
      topicName: topic.name,
      startedAt: sessionStartedAt.current,
      endedAt: Date.now(),
      answers: finalAnswers,
      overallScore,
      summary
    };
    saveSession(session);
    navigate(`/results/${session.id}`);
  };

  const handleEndEarly = () => {
    if (answers.length === 0) {
      navigate("/");
      return;
    }
    finishSession(answers);
  };

  return (
    <div className="h-screen overflow-y-auto  flex flex-col bg-[#F9FAFB]">
      <AppHeader />
      <main className="flex-1 py-8 md:py-12 flex justify-center">
        <div className="w-full max-w-3xl px-4">


        {/* Top bar */}
        <div className="flex items-center justify-between gap-4 mb-6">
          <Button variant="ghost" size="sm" asChild className="gap-1.5 text-lg -ml-2">
            <Link to="/"><ArrowLeft className="h-4 w-4" /> Topics</Link>
          </Button>
          <Button variant="outline" size="lg" className="text-lg border-none shadow-2xl bg-white" onClick={handleEndEarly}>
            End interview
          </Button>
        </div>

        {/* Progress */}
        <div className="mb-6">
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
            <span className="font-medium text-foreground">{topic.emoji} {topic.name}</span>
            <span>Question {answers.length + 1} · target {answers.length < 5 ? 5 : Math.min(10, answers.length + 1)}–10</span>
          </div>
          <Progress value={progressPct} className="h-1.5" />
        </div>

        {/* Question card */}
        {current &&
        <Card className="surface-card  p-6 md:p-8 shadow-2xl animate-fade-in">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="rounded-full bg-secondary bg-gray-200 px-2 py-0.5 text-sm font-medium">
                {current.difficulty}
              </span>
              <span className="text-sm text-gray-500">· spoken or typed</span>
            </div>
            <h2 className="mt-3 text-xl  md:text-2xl font-semibold leading-10 text-balance">
              {current.question}
            </h2>

            {/* Voice control */}
            <div className="mt-7">
              {!supported ?
            <div className="flex items-start gap-3 rounded-lg border border-warning/40 bg-warning/5 p-4 text-sm">
                  <AlertTriangle className="h-4 w-4 mt-0.5 text-warning" />
                  <div>
                    <p className="font-medium text-foreground">Voice input not available in this browser</p>
                    <p className="text-muted-foreground mt-0.5">
                      Use Chrome, Edge, or Safari for speech recognition. You can still type your answer below.
                    </p>
                  </div>
                </div> :

<div className="flex items-center gap-4">
                  <button
                type="button"
                onClick={listening ? stop : start}
                className={[
                    "relative grid h-14 w-14 place-items-center rounded-full bg-gray-200 transition-all",
                    listening ?
                    "bg-foreground text-background pulse-ring" :
                    "bg-secondary text-foreground hover:bg-accent"].
                    join(" ")}
                    aria-label={listening ? "Stop recording" : "Start recording"}>
                
                    {listening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      {listening ?
                  <>
                          <span className="h-2 w-2 rounded-full bg-destructive recording-dot" />
                          Listening…
                        </> :

                  <div className="text-xl font-normal">Press the mic to speak</div>
                  }
                    </div>
                    <div className="text-sm text-gray-500 text-muted-foreground mt-0.5">
                      {wordCount} word{wordCount === 1 ? "" : "s"} captured
                    </div>
                  </div>
                  {(transcript || manualText) && !listening &&
              <Button variant="ghost" size="sm" onClick={() => {reset();setManualText("");}} className="gap-1.5">
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset
                    </Button>
              }
                </div>
            }

              {error &&
            <p className="mt-3 text-xs text-destructive">Mic error: {error}. Check microphone permissions.</p>
            }

              {/* Live transcript preview */}
              <div className="mt-5 rounded-lg shadow-2xl bg-surface px-4 py-3 min-h-[96px] text-sm leading-relaxed">
                {liveAnswer || manualText ?
              <p>
                    <span className="text-foreground">{transcript}</span>
                    {interim &&
                <span className="text-muted-foreground italic"> {interim}</span>
                }
                    {manualText &&
                <span className="text-foreground"> {manualText}</span>
                }
                  </p> :

              <p className="text-muted-foreground italic ">
                    Your answer will appear here as you speak…
                  </p>
              }
              </div>

              {/* Optional typed addition */}
              <details className="mt-3 group">
                <summary className="cursor-pointer text-xs text-muted-foreground hover:text-foreground transition-colors select-none">
                  Type to add or correct →
                </summary>
                <Textarea
                value={manualText}
                onChange={(e) => setManualText(e.target.value)}
                placeholder="Add or correct your answer here…"
                rows={3}
                className="mt-2 resize-none" />
              
              </details>
            </div>

            <div className="mt-7 flex items-center  justify-end">
              <Button onClick={handleSubmit} disabled={submitting} size="lg" className="gap-2 bg-black text-white">
                {submitting ? <Loader2 className="h-4 w-4 animate-spin " /> : <Send className="h-4 w-4" />}
                Submit & next
              </Button>
            </div>
          </Card>
        }

        {/* Sidebar of asked-so-far */}
        {answers.length > 0 &&
        <div className="mt-8">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
              Answered ({answers.length})
            </h3>
            <ul className="space-y-2">
              {answers.map((a, i) =>
            <li
            key={a.questionId}
            className="flex items-center justify-between rounded-lg border border-border/70 bg-secondary/40 px-3 py-2 text-sm">
              
                  <span className="truncate pr-3">
                    <span className="text-muted-foreground mr-2">Q{i + 1}.</span>
                    {a.question}
                  </span>
                  <span className="shrink-0 text-xs font-semibold rounded-full bg-background border border-border/70 px-2 py-0.5">
                    {a.score}
                  </span>
                </li>
            )}
            </ul>
          </div>
        }
        </div>
      </main>
    </div>);

};

export default Interview;