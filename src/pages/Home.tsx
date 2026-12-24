import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Check, CircleHelp, Hammer, Lightbulb, Sparkles, TerminalSquare, Waypoints } from "lucide-react";
import { LESSONS, PARTS, readMinutes } from "../course";
import { COURSE_FLOW } from "../extras";
import { useDone } from "../progress";
import { useChat, useChatSource } from "../chat/store";
import { FAMILY, PATH } from "../brand";
import { Flow } from "../components/Scene";
import { Ring } from "../components/Sidebar";
import type { Place } from "../design/world.js";

const readingHours = Math.round(LESSONS.reduce((s, l) => s + readMinutes(l), 0) / 60);

const BLURBS: Record<string, string> = {
  Orientation: "What a backend is, why it exists, and how to study this path.",
  "The request": "Everything between a byte arriving and your code running.",
  Data: "Storing, caching, searching and processing data in the background.",
  Production: "Keeping a service correct, debuggable and safe once real people use it.",
  Scale: "What changes with more traffic, more data and bigger files.",
  "Engineering practice": "How teams test, document, connect and ship a backend.",
  Finish: "Put Linkbox together and check it against a production checklist.",
};

const METHOD = [
  { icon: Lightbulb, title: "Relate", text: "An everyday comparison, so the idea has somewhere to land." },
  { icon: Waypoints, title: "See it move", text: "Animations beside each idea. Play them, or step through at your own pace." },
  { icon: BookOpen, title: "Understand", text: "The problem first, then the idea, then the tools that package it." },
  { icon: TerminalSquare, title: "Try it", text: "Commands to run and things to break on purpose." },
  { icon: Hammer, title: "Build", text: "One more step of Linkbox, a bookmarks API you grow across the path." },
  { icon: CircleHelp, title: "Check", text: "Questions with hidden answers. Ask AI can quiz you further." },
];

export function Home() {
  const [done] = useDone();
  const count = LESSONS.filter((l) => done[l.slug]).length;
  const next = LESSONS.find((l) => !done[l.slug]) ?? LESSONS[0];
  const todo = count < LESSONS.length ? next : undefined;
  // the world map: one stop per part, lit as its lessons are finished
  const places: Place[] = PARTS.map((p, i) => ({
    id: p.title,
    num: i, // parts count from 0 everywhere else in this app
    title: p.title,
    href: `#/${(p.lessons.find((l) => !done[l.slug]) ?? p.lessons[0]).slug}`,
    done: p.lessons.filter((l) => done[l.slug]).length,
    total: p.lessons.length,
  }));

  useEffect(() => {
    document.title = `${FAMILY.name} · ${PATH}`;
    window.scrollTo(0, 0);
  }, []);

  useChatSource("course", {
    label: "Path overview",
    suggestions: ["What will I be able to build after this path?", "I already know HTTP and SQL. Where should I start?", "Plan my first two weeks at 6 hours a week"],
    build: () => ({
      outline: PARTS.map((p) => ({ part: p.title, lessons: p.lessons.map((l) => `${l.num} ${l.title}: ${l.summary}`) })),
      finished: LESSONS.filter((l) => done[l.slug]).map((l) => l.num),
      hoursOfReading: readingHours,
    }),
  });

  return (
    <main className="home">
      <section className="hero">
        <div className="hero-text">
          <p className="eyebrow">
            {FAMILY.name} · {PATH}
          </p>
          <h1>
            Backend, from <em>first principles</em>
          </h1>
          <p className="lede">
            Learn how servers actually work, starting from the problem each idea solves. You begin with one HTTP request and finish with a service you could
            run in production. {LESSONS.length} lessons, about {readingHours} hours of reading.
          </p>
          <div className="hero-actions">
            <Link className="btn primary is-primary is-large" to={`/${next.slug}`}>
              {count ? `Continue: ${next.title}` : "Start the path"}
              <ArrowRight size={17} />
            </Link>
            <button type="button" className="btn is-large" onClick={() => useChat.getState().setOpen(true)}>
              <Sparkles size={16} />
              Ask AI
            </button>
          </div>
          <div className="hero-progress">
            <Ring value={count} total={LESSONS.length} size={52} />
            <p>
              <b>
                {count} of {LESSONS.length} lessons finished
              </b>
              <span>{count ? `Next up: lesson ${next.num}, ${next.title}.` : "Tick a lesson when you finish it and your progress shows here."}</span>
            </p>
          </div>
        </div>
        <Flow data={COURSE_FLOW} heading="The whole path in one request" />
      </section>

      <kr-world
        current="backend"
        ref={(el: (HTMLElement & { places: Place[] }) | null) => void (el && (el.places = places))}
        here={todo?.part}
        resume-href={todo ? `#/${todo.slug}` : undefined}
        resume-label={todo ? `Lesson ${todo.num}: ${todo.title}` : undefined}
      />

      <section className="method" aria-labelledby="method-title">
        <p className="eyebrow">How every lesson works</p>
        <h2 id="method-title">Six steps, the same every time</h2>
        <ol>
          {METHOD.map(({ icon: Icon, title, text }, i) => (
            <li key={title}>
              <span className="method-icon">
                <Icon size={18} />
              </span>
              <b>
                <i>{i + 1}</i>
                {title}
              </b>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="path" aria-labelledby="path-title">
        <p className="eyebrow">The path</p>
        <h2 id="path-title">Part by part, in order</h2>
        <div className="parts">
          {PARTS.map((part, n) => {
            const finished = part.lessons.filter((l) => done[l.slug]).length;
            return (
              <article className="part" key={part.title}>
                <header>
                  <span className="part-n">{n}</span>
                  <div>
                    <h3>{part.title}</h3>
                    <p>{BLURBS[part.title]}</p>
                  </div>
                  <span className="part-count">
                    {finished}/{part.lessons.length}
                  </span>
                </header>
                <span className="meter" aria-hidden="true">
                  <span style={{ width: `${(finished / part.lessons.length) * 100}%` }} />
                </span>
                <ol>
                  {part.lessons.map((l) => {
                    return (
                      <li key={l.slug}>
                        <Link to={`/${l.slug}`} className={done[l.slug] ? "is-done" : undefined}>
                          <span className="tick">{done[l.slug] ? <Check size={12} strokeWidth={3} /> : l.num}</span>
                          <span className="t">
                            {l.title}
                            <small>{l.summary}</small>
                          </span>
                          <span className="len">{readMinutes(l)} min</span>
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
