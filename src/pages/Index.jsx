import { Link } from "react-router-dom";
import { TOPICS } from "../data/topics";
import { Card } from "../component/ui/card";
import { Button } from "../component/ui/button";
import { ArrowRight, ListChecks, Mic, Sparkles, Trophy } from "lucide-react";
import { AppHeader } from "../component/AppHeader";
import { useEffect, useState } from "react";
import { loadHistory } from "../lib/interview";

const Index = () => {
  const [history, setHistory] = useState([]);
  useEffect(() => {
    setHistory(loadHistory());
  }, []);

  return (
    <div className="min-h-screen w-full  flex flex-col">
      <AppHeader />

      <main className="container px-6 flex-1 py-10 md:py-14">
        {/* Hero */}
        <section className="max-w-3xl">
          {/* <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-muted-foreground">
            <Sparkles className="h-3 w-3" />
            Free · Runs in your browser
          </span> */}
          <h1 className="mt-4  text-balance text-4xl md:text-5xl font-semibold tracking-tight text-foreground">
            Practice technical interviews <span className="text-muted-foreground text-[#6B7280]">with your voice.</span>
          </h1>
          <p className="mt-4 text-balance text-base md:text-lg text-muted-foreground leading-relaxed text-[#798088]">
            Pick a topic, speak your answers, and get an instant breakdown of every question, what
            you said, and where to improve. Adaptive — between 5 and 10 questions per session.
          </p>
        </section>

        {/* Stats */}
        <section className="mt-10 grid grid-cols-1  sm:grid-cols-3 gap-3">
          <StatCard icon={<ListChecks className="h-4 w-4 " />} label="Topics" value={TOPICS.length.toString()}  className="bg-white" />
          <StatCard
            icon={<Mic className="h-4 w-4  " />}
            label="Total questions"
            value={TOPICS.reduce((s, t) => s + t.questions.length, 0).toString()} className="bg-white" />
          
          <StatCard
            icon={<Trophy className="h-4 w-4" />}
            label="Sessions completed"
            value={history.length.toString()} className="bg-white" />
          
        </section>

        {/* Topic grid */}
        <section className="mt-12">
          <div className="flex items-end  justify-between mb-5">
            <div>
              <h2 className="text-xl font-semibold tracking-tight">Choose a topic</h2>
              <p className="text-sm text-muted-foreground">Each interview adapts to your answers.</p>
            </div>
            <span className="text-xs text-muted-foreground hidden sm:inline">
              {TOPICS.length} topics available
            </span>
          </div>

          <div className="grid  grid-cols-1 md:grid-cols-2 gap-4">
            {TOPICS.map((topic) =>
            <Card
              key={topic.id}
              className="surface-card group p-5 md:p-6  hover:border-foreground/30 transition-all hover:-translate-y-0.5 hover:shadow-lifted bg-white ">
              
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="grid  h-12 w-12 py-1.5 justify-center rounded-xl  text-2xl bg-gray-100">
                      {topic.emoji}
                    </div>
                    <div>
                      <h3 className="text-base md:text-lg font-semibold tracking-tight">{topic.name}</h3>
                      <p className="text-sm text-muted-foreground mt-0.5">{topic.tagline}</p>
                      <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground">
                        <span className="rounded-full bg-gray-100 bg-secondary px-2 py-0.5">{topic.questions.length} questions</span>
                        <span className="rounded-full bg-secondary bg-gray-100 px-2 py-0.5">Adaptive · 5–10</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-5  flex justify-end">
                  <Button asChild size="sm" className="gap-2 bg-black text-white">
                    <Link to={`/interview/${topic.id}`}>
                      Start interview <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </Card>
            )}
          </div>
        </section>

        {/* Recent sessions */}
        {history.length > 0 &&
        <section className="mt-14">
            <h2 className="text-xl font-semibold tracking-tight mb-4">Recent sessions</h2>
            <div className="rounded-xl border border-border/70 surface-card divide-y divide-border/70 overflow-hidden">
              {history.slice(0, 5).map((s) =>
            <Link
              key={s.id}
              to={`/results/${s.id}`}
              className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-secondary/60 transition-colors">
              
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{s.topicName}</div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(s.startedAt).toLocaleString()} · {s.answers.length} questions
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <ScoreBadge score={s.overallScore} />
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </Link>
            )}
            </div>
          </section>
        }
      </main>

      <footer className="border-t border-border/70 bg-background/60 px-3 bg-white">
        <div className="container py-5 text-xs text-muted-foreground">
          Built for self-practice. Voice transcription runs locally via your browser's Web Speech API.
        </div>
      </footer>
    </div>);

};

function StatCard({ icon, label, value }) {
  return (
    <div className="surface-card rounded-xl bg-white  px-4 py-4 flex items-center gap-3">
      <div className="grid h-9 w-9 place-items-center rounded-lg bg-secondary text-foreground/80 bg-gray-100">
        {icon}
      </div>
      <div>
        <div className="text-xs text-muted-foreground">{label}</div>
        <div className="text-lg font-semibold tracking-tight">{value}</div>
      </div>
    </div>);

}

function ScoreBadge({ score }) {
  const tone =
  score >= 75 ?
  "bg-foreground text-background" :
  score >= 50 ?
  "bg-secondary text-foreground" :
  "bg-muted text-muted-foreground";
  return (
    <span className={`text-xs font-semibold rounded-full px-2.5 py-1 ${tone}`}>{score}</span>);
}

export default Index;