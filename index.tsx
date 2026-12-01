import { useMemo, useState } from "react";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Globe, Mic, Sparkles, Video, Volume2 } from "lucide-react";
import heroImage from "@/assets/bolbasha-hero.jpg";
import { getLiveAvatarCatalog } from "@/lib/liveavatar.functions";
import {
  CURATED_TEACHERS,
  MOTHER_TONGUES,
  PROFICIENCY_LEVELS,
  TARGET_LANGUAGES,
  getLanguageByCode,
  type ProficiencyLevel,
  type TeacherGender,
  type TeacherProfile,
} from "@/lib/teachers";

const catalogQueryOptions = queryOptions({
  queryKey: ["liveavatar-catalog"],
  queryFn: () => getLiveAvatarCatalog(),
  staleTime: 5 * 60 * 1000,
});

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQueryOptions),
  head: () => ({
    meta: [
      { title: "Bolbasha — Choose Your Live AI Human Teacher" },
      {
        name: "description",
        content: "Select a realistic human AI language teacher on Bolbasha and start a real-time video and voice lesson in your mother tongue.",
      },
      { property: "og:title", content: "Bolbasha — Choose Your Live AI Human Teacher" },
      {
        property: "og:description",
        content: "Select a realistic human AI language teacher on Bolbasha and start a real-time video and voice lesson in your mother tongue.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TeacherSelectionPage,
});

function TeacherSelectionPage() {
  const navigate = useNavigate();
  const { data: catalog } = useSuspenseQuery(catalogQueryOptions);

  const [motherTongueCode, setMotherTongueCode] = useState("kn");
  const [targetLanguageCode, setTargetLanguageCode] = useState("en");
  const [level, setLevel] = useState<ProficiencyLevel>("Beginner");
  const [genderFilter, setGenderFilter] = useState<"all" | TeacherGender>("all");

  const motherTongue = getLanguageByCode(MOTHER_TONGUES, motherTongueCode);
  const targetLanguage = getLanguageByCode(TARGET_LANGUAGES, targetLanguageCode);

  const teachers = useMemo<TeacherProfile[]>(() => {
    const liveItems: TeacherProfile[] = catalog.publicAvatars.slice(0, 8).map((avatar, idx) => ({
      id: `live-${avatar.id}`,
      name: avatar.name,
      gender: idx % 2 === 0 ? "female" : "male",
      avatarId: avatar.id,
      previewUrl: avatar.previewUrl,
      ...(avatar.defaultVoiceId ? { voiceId: avatar.defaultVoiceId } : {}),
      voiceLabel: avatar.defaultVoiceName ?? "HeyGen Neural Voice",
      languages: ["Kannada", "Hindi", "English", "Spanish", "French"],
      personality: "LiveAvatar Studio Instructor",
      teachingStyle: "Real-time human avatar with natural lip-sync, expressions, and conversational coaching.",
      isLiveCatalog: true,
    }));
    return [...CURATED_TEACHERS, ...liveItems];
  }, [catalog.publicAvatars]);

  const visibleTeachers = useMemo(
    () => (genderFilter === "all" ? teachers : teachers.filter((t) => t.gender === genderFilter)),
    [genderFilter, teachers],
  );

  const handleSelectTeacher = (teacher: TeacherProfile) => {
    void navigate({
      to: "/classroom",
      search: {
        teacherId: teacher.id,
        avatarId: teacher.avatarId,
        teacherName: teacher.name,
        motherTongue: motherTongueCode,
        targetLanguage: targetLanguageCode,
        level,
      },
    });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <section className="relative overflow-hidden bg-stage text-stage-foreground">
        <img
          src={heroImage}
          alt="Bolbasha live human AI language teacher in a sunlit studio"
          width={1600}
          height={912}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-stage/95 via-stage/75 to-stage/20" />

        <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Video className="h-4 w-4" />
            </div>
            <span className="font-display text-xl font-semibold tracking-tight">Bolbasha</span>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-stage-foreground/20 bg-stage/60 px-3.5 py-1.5 text-xs font-medium backdrop-blur-sm">
            <span className={`h-2 w-2 rounded-full ${catalog.configured ? "bg-live" : "bg-amber-accent"}`} />
            <span>{catalog.configured ? "HeyGen LiveAvatar Connected" : "Add LIVEAVATAR_API_KEY for Live Video"}</span>
          </div>
        </header>

        <div className="relative z-10 mx-auto max-w-6xl px-4 pt-12 pb-16 sm:px-6 sm:pt-16 sm:pb-24">
          <div className="max-w-xl">
            <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-amber-accent uppercase">
              Real-Time Video &amp; Voice Classroom
            </p>
            <h1 className="text-4xl leading-[1.06] font-semibold tracking-tight sm:text-6xl">
              Speak a new language with a live human teacher.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-stage-muted sm:text-lg">
              Speak naturally in <span className="font-medium text-stage-foreground">{motherTongue.name}</span> while
              your AI human teacher explains grammar, models{" "}
              <span className="font-medium text-stage-foreground">{targetLanguage.name}</span> pronunciation, and
              converses with you face-to-face.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => handleSelectTeacher(visibleTeachers[0] ?? CURATED_TEACHERS[0]!)}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-lg transition-colors hover:bg-primary/90"
              >
                <Video className="h-4 w-4" />
                Start Live Lesson
              </button>
              <a
                href="#teachers"
                className="inline-flex h-12 items-center gap-1.5 rounded-full border border-stage-foreground/25 bg-stage/40 px-5 text-sm font-medium text-stage-foreground backdrop-blur-sm transition-colors hover:bg-stage/65"
              >
                Browse Teachers
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Lesson language settings" className="border-b border-border bg-secondary/50">
        <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="flex flex-col gap-1.5 text-xs font-medium text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5 text-primary" /> Mother Tongue
              </span>
              <select
                value={motherTongueCode}
                onChange={(e) => setMotherTongueCode(e.target.value)}
                className="h-11 rounded-xl border border-input bg-card px-3 text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {MOTHER_TONGUES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.name} ({lang.nativeName})
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5 text-xs font-medium text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-primary" /> Target Language
              </span>
              <select
                value={targetLanguageCode}
                onChange={(e) => setTargetLanguageCode(e.target.value)}
                className="h-11 rounded-xl border border-input bg-card px-3 text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {TARGET_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.name} ({lang.nativeName})
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5 text-xs font-medium text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Mic className="h-3.5 w-3.5 text-primary" /> Proficiency Level
              </span>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as ProficiencyLevel)}
                className="h-11 rounded-xl border border-input bg-card px-3 text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {PROFICIENCY_LEVELS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex flex-col gap-1.5 text-xs font-medium text-muted-foreground">
              <span>Teacher Voice / Persona</span>
              <div className="grid h-11 grid-cols-3 gap-1 rounded-xl border border-input bg-card p-1">
                {(["all", "female", "male"] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setGenderFilter(option)}
                    className={`rounded-lg text-xs font-medium capitalize transition-colors ${
                      genderFilter === option
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border/80 pt-4 text-sm">
            <p className="text-muted-foreground">
              <span className="font-semibold text-foreground">Live bilingual sample:</span> You say{" "}
              <span className="font-medium text-foreground">&ldquo;{motherTongue.sampleStudentLine}&rdquo;</span> — your
              teacher replies in {motherTongue.name}, models {targetLanguage.name} pronunciation, and asks you to repeat.
            </p>
          </div>
        </div>
      </section>

      <main id="teachers" className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
        <section aria-label="Available AI human teachers">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Choose Your Human Teacher</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Natural facial expressions, blinking, lip-sync, and real-time voice coaching.
              </p>
            </div>
            <span className="text-xs font-medium text-muted-foreground">
              {visibleTeachers.length} human avatars ready
            </span>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {visibleTeachers.map((teacher, index) => (
              <article
                key={teacher.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-shadow hover:shadow-md"
              >
                <div className="relative aspect-[4/4] w-full overflow-hidden bg-muted">
                  <img
                    src={teacher.previewUrl}
                    alt={`${teacher.name} — AI human language teacher`}
                    width={1024}
                    height={1024}
                    loading={index < 2 ? "eager" : "lazy"}
                    className="h-full w-full object-cover object-top"
                  />
                  <span className="absolute top-3 left-3 rounded-full bg-stage/80 px-2.5 py-1 text-[11px] font-medium text-stage-foreground backdrop-blur-xs">
                    {teacher.isLiveCatalog ? "Public LiveAvatar" : teacher.gender === "female" ? "Female Teacher" : "Male Teacher"}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <h3 className="text-lg font-semibold leading-snug">{teacher.name}</h3>
                  <p className="mt-0.5 text-xs font-medium text-primary">{teacher.personality}</p>

                  <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Volume2 className="h-3.5 w-3.5 shrink-0 text-primary" />
                    <span className="truncate">{teacher.voiceLabel}</span>
                  </div>

                  <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">{teacher.teachingStyle}</p>

                  <div className="mt-3 mb-5 flex flex-wrap gap-1.5">
                    {teacher.languages.map((lang) => (
                      <span
                        key={lang}
                        className="rounded-md bg-secondary px-2 py-0.5 text-[11px] font-medium text-secondary-foreground"
                      >
                        {lang}
                      </span>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectTeacher(teacher)}
                    className="mt-auto inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                  >
                    <Video className="h-4 w-4" />
                    Select Teacher
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
