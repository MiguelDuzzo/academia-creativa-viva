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
