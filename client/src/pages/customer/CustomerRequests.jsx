import { Link } from 'react-router-dom';
import { FilePlus2 } from 'lucide-react';
import { useFetch } from '../../lib/useFetch';
import { PageHeader, PageLoader, Empty } from '../../components/ui';
import { RequestCard } from './shared';

export default function CustomerRequests() {
  const { data, loading } = useFetch('/customer/requests', null, []);
  return (
    <>
      <PageHeader title="My Requests" subtitle="Every service you have asked us for, with its latest status." actions={<Link to="/account/new" className="btn-primary"><FilePlus2 className="h-4 w-4" /> New request</Link>} />
      {loading ? <PageLoader /> : data.length ? (
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">{data.map((r) => <RequestCard key={r.id} r={r} />)}</div>
      ) : <Empty title="No requests yet" text="Tell us what you need and an expert will call you." action={<Link to="/account/new" className="btn-primary"><FilePlus2 className="h-4 w-4" /> Request a service</Link>} />}
    </>
  );
}
