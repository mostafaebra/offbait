import { useSearchParams } from 'react-router'
import PageHead from '../../../shared/components/PageHead/PageHead'
import PageState from '../../../shared/components/PageState/PageState'
import Pager from '../../../shared/components/Pager/Pager'
import { useAsync } from '../../../shared/hooks/useAsync'
import MessageCard from './components/MessageCard/MessageCard'
import { loadMessages } from './resources/api'

export default function AdminMessagesPage() {
  const [params, setParams] = useSearchParams()
  const page = Number(params.get('page')) || 1
  const { data, error, key, reload } = useAsync(() => loadMessages(page), page)

  return (
    <>
      <PageHead title="Messages" />
      {!data || key !== page ? <PageState error={error} onRetry={reload} /> : (
        <>
          {data.messages.map((message) => <MessageCard key={message.id} message={message} />)}
          {!data.messages.length && <p className="card">No messages yet. What people send from the Contact page shows up here.</p>}
          <Pager page={data.page} pageSize={data.page_size} total={data.total} onPage={(next) => setParams({ page: next })} />
        </>
      )}
    </>
  )
}
