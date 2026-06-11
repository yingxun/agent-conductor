import { useSSE } from './hooks/useSSE'
import Header from './components/Header'
import Pipeline from './components/Pipeline'
import Stats from './components/Stats'
import History from './components/History'
import Stories from './components/Stories'

export default function App() {
  const { state, connected } = useSSE('/events')

  const storiesPassed = state?.agents?.reviewer?.stories_passed ?? 0
  const storyCount    = state?.agents?.['business-analyst']?.stories ?? 0

  return (
    <>
      <Header
        brief={state?.brief}
        storiesPassed={storiesPassed}
        storyCount={storyCount}
      />
      <Pipeline agents={state?.agents} />
      <Stats agents={state?.agents} rawTests={state?._raw_tests} />
      <History history={state?.history} />
      <Stories stories={state?.stories} maxIterations={state?.max_iterations ?? 3} />
      <div className="mt-8 flex items-center gap-2 text-[11px] text-muted">
        <span className={`inline-block w-1.5 h-1.5 rounded-full ${connected ? 'bg-done' : 'bg-failed'}`} />
        {connected ? 'live' : state ? 'reconnecting…' : 'connecting…'}
      </div>
    </>
  )
}
