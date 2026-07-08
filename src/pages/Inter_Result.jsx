import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AppHeader } from "../component/AppHeader";
import { Card } from "../component/ui/card";
import { Button } from "../component/ui/button";
import { Progress } from "../component/ui/progress";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger } from
"../component/ui/accordion";
import { ArrowLeft, RotateCw, Trophy, Clock, Target } from "lucide-react";
import { loadHistory } from "../lib/interview";

const Inter_Result = () => {
  const { sessionId = "" } = useParams();
  const [session, setSession] = useState(null);

  useEffect(() => {
    const found = loadHistory().find((s) => s.id === sessionId) ?? null;
    setSession(found);
  }, [sessionId]);

  if (!session) {
    return (
      <div className="min-h-screen flex flex-col">
        <AppHeader />
        <main className="container flex-1 py-16">
          <Card className="p-8 max-w-md mx-auto text-center surface-card">
            <h1 className="text-xl font-semibold">Session not found</h1>
            <p className="text-sm text-muted-foreground mt-2">
              We couldn't find this interview session.
            </p>
            <Button asChild className="mt-4"><Link to="/">Back to topics</Link></Button>
          </Card>
        </main>
      </div>);

  }

  const durationMin = Math.max(1, Math.round((session.endedAt - session.startedAt) / 60000));
  const avgPerQ = Math.round(
    session.answers.reduce((s, a) => s + a.durationMs, 0) / Math.max(session.answers.length, 1) / 1000
  );

  return (
    <div className="min-h-screen bg-[#FEFEFE] flex flex-col">
      <AppHeader /> 
      <main className="flex-1 py-8 md:py-12 flex justify-center">
        <div className="w-full max-w-3xl px-4">

        <Button variant="ghost" size="sm" asChild className="gap-1.5 -ml-2 mb-6">
          <Link to="/"><ArrowLeft className="h-4 w-4" /> Topics</Link>
        </Button>

        {/* Score header */}
        <Card className="surface-card shadow-2xl p-6 md:p-8 animate-fade-in">
          <div className="flex items-start gap-5">
            <div className="grid h-16 w-16 place-items-center bg-black text-white rounded-2xl bg-foreground text-background text-2xl font-bold tabular-nums">
              {session.overallScore}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs text-gray-500 text-muted-foreground">Mock interview · {session.topicName}</div>
              <h1 className="mt-1 text-2xl md:text-3xl font-semibold tracking-tight">
                Your overall score: {session.overallScore}/100
              </h1>
              <p className="mt-2 text-sm text-muted-foreground text-gray-900 leading-relaxed">{session.summary}</p>
            </div>
          </div>

          <Progress value={session.overallScore} className="mt-6 h-1.5" />

          <div className="mt-6 grid grid-cols-3 gap-3 text-center">
            <Stat icon={<Target className="h-4 w-4" />} label="Questions" className="bg-gray-300" value={session.answers.length.toString()} />
            <Stat icon={<Clock className="h-4 w-4" />} label="Duration" value={`${durationMin} min`} />
            <Stat icon={<Trophy className="h-4 w-4" />} label="Avg / Q" value={`${avgPerQ}s`} />
          </div>

          <div className="mt-7 flex flex-wrap gap-2 justify-end">
            <Button asChild variant="outline" className="gap-2">
              <Link to="/"><ArrowLeft className="h-4 w-4" /> All topics</Link>
            </Button>
            <Button asChild className="gap-2 bg-black text-white">
              <Link to={`/interview/${session.topicId}`}>
                <RotateCw className="h-4 w-4" /> Retake interview
              </Link>
            </Button>
          </div>
        </Card>

        {/* Per-question breakdown */}
        <section className="mt-10">
          <h2 className="text-lg font-semibold tracking-tight mb-4">Question-by-question breakdown</h2>
          <Accordion type="multiple" className="space-y-3">
            {session.answers.map((a, i) =>
            <AccordionItem
              key={a.questionId}
              value={a.questionId}
              className="surface-card bg-white shadow-2xl rounded-xl overflow-hidden">
              
                <AccordionTrigger className="px-5 py-4 hover:no-underline">
                  <div className="flex items-center gap-3 w-full text-left">
                    <span className="grid h-7 w-7 place-items-center rounded-full bg-[#F3F4F6] text-xs font-semibold shrink-0">
                      {i + 1}
                    </span>
                    <span className="flex-1 text-sm font-medium pr-3 truncate">{a.question}</span>
                    <ScoreChip score={a.score} />
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-5 pb-5">
                  <div className="space-y-4">
                    <Block label="Your answer">
                      {a.answer ?
                    <p className="text-sm leading-relaxed">{a.answer}</p> :

                    <p className="text-sm italic text-muted-foreground">No answer captured.</p>
                    }
                    </Block>

                    <Block label="Feedback">
                      <p className="text-sm leading-relaxed">{a.feedback}</p>
                      {a.matchedKeywords.length > 0 &&
                    <div className="mt-3 flex flex-wrap gap-1.5">
                          {a.matchedKeywords.map((k) =>
                      <span key={k} className="text-xs rounded-full bg-success/10 text-success px-2 py-0.5 font-medium border border-success/20">
                              ✓ {k}
                            </span>
                      )}
                          {a.missedKeywords.slice(0, 6).map((k) =>
                      <span key={k} className="text-xs rounded-full bg-muted text-muted-foreground px-2 py-0.5 border border-border">
                              {k}
                            </span>
                      )}
                        </div>
                    }
                    </Block>

                    <Block label="Ideal answer hint">
                      <p className="text-sm leading-relaxed text-muted-foreground">{a.idealHint}</p>
                    </Block>

                    <div className="flex items-center gap-3 text-xs text-muted-foreground pt-1">
                      <span className="rounded-full bg-secondary px-2 py-0.5">{a.difficulty}</span>
                      <span>· {Math.round(a.durationMs / 1000)}s spent</span>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            )}
          </Accordion>
        </section>
        </div>
      </main>
    </div>);

};

function Stat({ icon, label, value }) {
  return (
    <div className="rounded-lg  bg-[#F7F9F9] py-3">
      <div className="flex items-center justify-center gap-1.5 text-muted-foreground text-xs">
        {icon}
        {label}
      </div>
      <div className="mt-1 text-base font-semibold tabular-nums">{value}</div>
    </div>);

}

function ScoreChip({ score }) {
  const tone =
  score >= 75 ?
  "bg-foreground text-background" :
  score >= 50 ?
  "bg-secondary text-foreground" :
  "bg-muted text-muted-foreground ";
  return (
    <span className={`shrink-0 text-xs bg-gray-200 font-semibold rounded-full px-2.5 py-1 ${tone}`}>
      {score}
    </span>);

}

function Block({ label, children }) {
  return (
    <div>
      <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
        {label}
      </div>
      {children}
    </div>);

}

export default Inter_Result;