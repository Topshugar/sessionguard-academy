import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Unlock,
} from 'lucide-react';
import {
  CURRENT_MOCK_JWT,
  CURRENT_MOCK_USER_ID,
  MOCK_ORDERS,
} from '../../data/ethicalHacking';

interface BolaIdorLabProps {
  defenseTested: boolean;
  onMarkDefenseTested: () => void;
}

export function BolaIdorLab({ defenseTested, onMarkDefenseTested }: BolaIdorLabProps) {
  const [orderId, setOrderId] = useState<number>(1001);
  const [ownershipCheckEnabled, setOwnershipCheckEnabled] = useState<boolean>(false);

  const record = MOCK_ORDERS.find((o) => o.orderId === orderId);
  const isOwner = record ? record.ownerUserId === CURRENT_MOCK_USER_ID : false;

  const statusCode = !record
    ? 404
    : ownershipCheckEnabled && !isOwner
      ? 403
      : 200;

  const statusLabel =
    statusCode === 200
      ? '200 OK'
      : statusCode === 403
        ? '403 Forbidden'
        : '404 Not Found';

  const isLeakingOtherUser = Boolean(record && !isOwner && !ownershipCheckEnabled);

  function handleToggleOwnership() {
    const next = !ownershipCheckEnabled;
    setOwnershipCheckEnabled(next);
    if (next && !isOwner && record) {
      onMarkDefenseTested();
    }
  }

  function handleSelectOrder(id: number) {
    setOrderId(id);
    const nextRecord = MOCK_ORDERS.find((o) => o.orderId === id);
    if (ownershipCheckEnabled && nextRecord && nextRecord.ownerUserId !== CURRENT_MOCK_USER_ID) {
      onMarkDefenseTested();
    }
  }

  const responseBody = !record
    ? { error: 'Not Found', message: `No mock order matches ID ${orderId}. Try 1001–1004.` }
    : ownershipCheckEnabled && !isOwner
      ? {
          error: 'Forbidden',
          message: 'Server-side ownership check rejected this request.',
          authenticated_user: CURRENT_MOCK_USER_ID,
          requested_order_id: orderId,
        }
      : {
          order_id: record.orderId,
          owner_user_id: record.ownerUserId,
          account_label: record.ownerLabel,
          item: record.item,
          tier: record.tier,
          amount: record.amount,
          status: record.status,
          shipping_region: record.shippingRegion,
        };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold text-slate-50">
              Interactive BOLA / IDOR Lab
            </h2>
            {defenseTested && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Verified</span>
              </span>
            )}
          </div>
          <p className="text-sm text-slate-400 max-w-2xl">
            Signed in as <code className="font-mono text-xs text-cyan-300">{CURRENT_MOCK_USER_ID}</code> (Alex Parker). Change the numeric order ID to observe how missing object-level authorization exposes another mock account’s record.
          </p>
        </div>

        <button
          type="button"
          onClick={handleToggleOwnership}
          aria-pressed={ownershipCheckEnabled}
          className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg border text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
            ownershipCheckEnabled
              ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/20'
              : 'border-rose-500/40 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20'
          }`}
        >
          {ownershipCheckEnabled ? (
            <>
              <Lock className="w-4 h-4 shrink-0" />
              <span>Ownership Check: ON</span>
            </>
          ) : (
            <>
              <Unlock className="w-4 h-4 shrink-0" />
              <span>Enable Server-Side Ownership Check</span>
            </>
          )}
        </button>
      </div>

      {/* Order ID Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-xl border border-[#1e293b] bg-[#0f1522]">
        <div className="flex items-center gap-2 text-xs text-slate-400 shrink-0">
          <label htmlFor="bola-order-id" className="font-medium text-slate-200">
            Order ID
          </label>
          <input
            id="bola-order-id"
            type="number"
            min={1000}
            max={1010}
            value={orderId}
            onChange={(e) => {
              const parsed = parseInt(e.target.value, 10);
              if (!Number.isNaN(parsed)) {
                handleSelectOrder(parsed);
              }
            }}
            className="w-24 px-2.5 py-2 min-h-[40px] rounded-lg border border-[#1e293b] bg-[#0b0f17] font-mono text-sm text-cyan-300 tabular-nums"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {MOCK_ORDERS.map((o) => {
            const mine = o.ownerUserId === CURRENT_MOCK_USER_ID;
            const active = orderId === o.orderId;
            return (
              <button
                key={o.orderId}
                type="button"
                onClick={() => handleSelectOrder(o.orderId)}
                aria-pressed={active}
                className={`px-3 py-2 min-h-[40px] rounded-lg border text-xs font-mono transition-colors whitespace-nowrap tabular-nums ${
                  active
                    ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-200'
                    : 'border-[#1e293b] bg-[#0b0f17] text-slate-400 hover:text-slate-200 hover:border-slate-600'
                }`}
              >
                {o.orderId} · {mine ? 'yours' : 'other'}
              </button>
            );
          })}
        </div>
      </div>

      {/* Request & Response Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
        {/* Mock Request */}
        <div className="rounded-xl border border-[#1e293b] bg-[#080c12] p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Simulated HTTP Request</span>
              <span className="font-mono text-slate-500">Client-side mock</span>
            </div>

            <pre className="font-mono text-xs sm:text-[13px] leading-relaxed text-slate-200 whitespace-pre-wrap break-all">
              <span className="text-cyan-400">GET</span>{' '}
              <span>/api/orders/</span>
              <span className="text-amber-300 font-semibold">{orderId}</span>{' '}
              <span className="text-slate-500">HTTP/1.1</span>
              {'\n'}
              <span className="text-slate-400">Host:</span> sandbox.sessionguard.local
              {'\n'}
              <span className="text-slate-400">Authorization:</span>{' '}
              <span className="text-slate-300">Bearer {CURRENT_MOCK_JWT}</span>
            </pre>
          </div>

          <div className="rounded-lg border border-[#1e293b] bg-[#0f1522] p-3 text-xs text-slate-400 space-y-1">
            <p className="font-medium text-slate-200">Decoded JWT Subject (mock)</p>
            <p className="font-mono text-cyan-300">
              sub: &quot;{CURRENT_MOCK_USER_ID}&quot; · role: &quot;customer&quot;
            </p>
          </div>
        </div>

        {/* Mock Response */}
        <div
          className={`rounded-xl border p-4 sm:p-5 flex flex-col justify-between gap-4 ${
            statusCode === 403
              ? 'border-emerald-500/40 bg-emerald-500/[0.04]'
              : isLeakingOtherUser
                ? 'border-rose-500/45 bg-rose-500/[0.05]'
                : 'border-[#1e293b] bg-[#080c12]'
          }`}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Simulated API Response</span>
              <span
                className={`inline-flex items-center gap-1.5 font-mono font-semibold tabular-nums ${
                  statusCode === 403
                    ? 'text-emerald-400'
                    : isLeakingOtherUser
                      ? 'text-rose-400'
                      : statusCode === 404
                        ? 'text-amber-400'
                        : 'text-emerald-400'
                }`}
              >
                {statusCode === 403 && <ShieldCheck className="w-3.5 h-3.5" />}
                {isLeakingOtherUser && <ShieldAlert className="w-3.5 h-3.5" />}
                <span>{statusLabel}</span>
              </span>
            </div>

            <pre className="font-mono text-xs sm:text-[13px] leading-relaxed text-slate-200 overflow-x-auto whitespace-pre-wrap break-words">
              {JSON.stringify(responseBody, null, 2)}
            </pre>
          </div>

          <div
            className={`flex items-start gap-2 rounded-lg border p-3 text-xs leading-relaxed ${
              statusCode === 403
                ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'
                : isLeakingOtherUser
                  ? 'border-rose-500/35 bg-rose-500/10 text-rose-200'
                  : 'border-[#1e293b] bg-[#0f1522] text-slate-300'
            }`}
          >
            {statusCode === 403 ? (
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            ) : isLeakingOtherUser ? (
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            )}
            <span>
              {statusCode === 403
                ? 'Blocked as intended: the backend verified record.owner_user_id === jwt.sub before returning data.'
                : isLeakingOtherUser
                  ? `Authorization flaw exposed: the API returned ${record?.ownerLabel}'s order because it trusted the URL parameter without checking jwt.sub.`
                  : statusCode === 404
                    ? 'Select an order ID between 1001 and 1004 to inspect the simulated response.'
                    : 'Authorized access: this mock order belongs to the authenticated user (usr_1042).'}
            </span>
          </div>
        </div>
      </div>

      {/* Defensive Takeaway */}
      <div className="rounded-xl border border-[#1e293b] bg-[#0f1522] p-4 space-y-1.5">
        <p className="text-xs font-medium text-cyan-400">Defensive rule</p>
        <p className="text-sm text-slate-300 leading-relaxed">
          Always enforce object-level authorization on the server for every read and write—never assume a valid login token authorizes access to every ID. Scope database queries with the authenticated user’s ID or tenant ID, and prefer non-sequential UUIDs alongside strict access checks.
        </p>
      </div>
    </div>
  );
}
