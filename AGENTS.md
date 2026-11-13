<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Course demo architecture
- Keep course-specific curricula in `src/data/course-curricula.ts` and derive lesson totals in the mock model; this prevents detail and learning views from diverging.
- Use the `curso` search parameter on the existing lesson route, defaulting to the legacy course when omitted; this preserves existing URLs without adding duplicate routes.
- Scope in-memory completion IDs to their course and use the shared progress calculation; this prevents completion leaking between courses.
- Public lists and recommendations use `cursosPublicados`; administration retains the full mock collection so drafts remain inspectable.

## Authentication and demo learning architecture
- Login and registration share `AuthAccessForm` and Zod validation; Supabase Auth owns credentials, sessions and email confirmation, while passwords never enter application stores or logs.
- `AuthProvider` owns the single auth-state listener and reads `profiles` outside auth callbacks; the persisted profile is the only authority for display name and role.
- Access routes carry only a validated course slug in search parameters; this preserves the originating course without arbitrary redirect destinations.
- Protected routes disable SSR and render through `RequireAuth`; `/admin` additionally requires the persisted `admin` role, while lessons require `RequireLessonAccess` against Supabase courses and enrollments before mounting mock learning content.
- Demo enrolments use published course IDs in a deduplicated in-memory store with a stable seeded SSR snapshot; the student dashboard derives its courses and metrics from these IDs and shared completion state, but they never grant lesson access.
