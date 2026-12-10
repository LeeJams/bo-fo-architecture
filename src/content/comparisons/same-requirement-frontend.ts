/**
 * "같은 화면을 다른 구조로 보기" — 프론트엔드판
 *
 * 네 구조가 모두 **같은 화면**을 구현합니다 — 주문 목록을 가져와 보여 주고,
 * 상태로 걸러 내고, 한 줄을 골라 확정하면 목록에도 반영됩니다.
 * 언어는 JSX 하나로 통일했습니다. 언어가 섞이면 "무엇이 구조의 차이이고
 * 무엇이 문법의 차이인지" 알 수 없기 때문입니다.
 *
 * 코드는 구조가 드러나는 최소한만 남긴 발췌입니다. 접근성 속성, 오류 처리,
 * 입력값 정제, 권한 확인이 빠져 있으므로 그대로 쓰면 안 됩니다.
 */

export const SAME_SCREEN = {
  title: "같은 화면을 다른 구조로 보기",
  requirement:
    "판매자용 주문 관리 화면을 만든다. ① 서버에서 주문 목록을 가져와 보여 준다. ② 상태 필터(전체·대기·확정)를 바꾸면 목록이 걸러진다. ③ 한 줄을 골라 상세에서 확정하면, 목록의 그 줄도 '확정'으로 바뀐다.",
  why:
    "이 요구사항 하나에 프론트엔드 설계의 거의 모든 질문이 들어 있습니다 — 서버에서 온 목록을 어디에 둘 것인가, 걸러진 목록을 저장할 것인가 계산할 것인가, 목록과 상세가 어떻게 같은 값을 보는가. 아래 네 가지는 전부 이 화면을 만족하며, 어느 것도 '틀린' 구현이 아닙니다. 보아야 할 것은 ① 세 가지 값이 각각 어디에 놓이는가 ② 그 값이 낡았을 때 무슨 일이 일어나는가입니다.",
  caveat:
    "서버 상태 도구와 스토어는 특정 라이브러리의 API 모양을 빌렸습니다. 이름은 라이브러리마다 다르지만 구조는 같습니다. 그리고 각 코드는 구조가 드러나는 부분만 남긴 발췌입니다 — 접근성 속성, 오류 화면, 권한 확인, 목록 가상화가 빠져 있어 그대로 운영에 쓸 수 없습니다.",

  entryLabel: "값이 흐르는 길",
  changeALabel: "같은 목록을 다른 화면에서도 쓰려면",
  changeBLabel: "다른 사람이 바꾼 내용을 반영하려면",
  closingHeading: "넷을 한 줄로 정리하면",
  lang: "tsx",
  langLabel: "jsx",

  variants: [
    // ─────────────────────────────────────────── 상태 끌어올리기
    {
      slug: "lifting-state",
      label: "상태 끌어올리기",
      framing:
        "세 값을 전부 공통 부모 하나에 둡니다. 자식들은 받은 값을 그리고, 바꿔야 할 때는 받은 함수를 부릅니다. 도구를 전혀 들이지 않는 출발점입니다.",
      placements: [
        {
          where: "OrderManager.jsx",
          what: "주문 목록·필터·선택을 모두 가집니다. 가져오기와 확정도 여기서 합니다.",
        },
        {
          where: "StatusFilter.jsx",
          what: "현재 필터를 받아 그리고, 바뀌면 받은 함수를 부릅니다.",
        },
        {
          where: "OrderList.jsx",
          what: "걸러진 목록을 받아 그립니다. 전체 목록은 모릅니다.",
        },
        {
          where: "OrderDetail.jsx",
          what: "고른 주문 하나를 받아 그리고, 확정 함수를 부릅니다.",
        },
      ],
      entry:
        "부모가 상태를 가지고 → props 로 내려보내고 → 자식이 부른 함수가 다시 부모의 상태를 바꿉니다. 값은 아래로, 변경은 위로 — 한 바퀴가 전부입니다.",
      code: `// OrderManager.jsx — 공통 부모가 세 값을 전부 가진다
export function OrderManager() {
  const [orders, setOrders] = useState([]);            // ① 서버에서 온 목록
  const [status, setStatus] = useState('ALL');         // ② 필터
  const [selectedId, setSelectedId] = useState(null);  // ③ 고른 줄

  useEffect(() => {
    fetch('/api/orders').then((r) => r.json()).then(setOrders);
  }, []);

  // 걸러진 목록은 "저장"하지 않고 그릴 때 계산한다.
  // 따로 들고 있으면 orders 와 어긋나는 순간이 반드시 생긴다.
  const visible =
    status === 'ALL' ? orders : orders.filter((o) => o.status === status);

  async function confirm(id) {
    await fetch(\`/api/orders/\${id}/confirm\`, { method: 'POST' });
    // 서버가 바뀌었으니 내가 가진 사본도 내 손으로 맞춘다.
    // 이 한 줄이 "사본을 직접 관리한다"는 뜻이고,
    // 뒤의 세 구조가 각자의 방식으로 없애려는 지점이다.
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status: 'CONFIRMED' } : o)),
    );
  }

  return (
    <>
      <StatusFilter value={status} onChange={setStatus} />
      <OrderList orders={visible} selectedId={selectedId} onSelect={setSelectedId} />
      {selectedId && (
        <OrderDetail
          // 목록과 상세가 같은 orders 를 본다 — 그래서 어긋날 수가 없다
          order={orders.find((o) => o.id === selectedId)}
          onConfirm={confirm}
        />
      )}
    </>
  );
}`,
      tell:
        "`orders` 하나를 목록과 상세가 함께 보고 있다는 점이 핵심입니다. 진실 공급원이 하나뿐이라 두 화면이 어긋날 수가 없고, 걸러진 목록을 저장하지 않고 계산하는 것도 같은 이유입니다. 대신 서버에서 온 `orders` 를 직접 들고 있어서, 그것을 최신으로 유지하는 일까지 전부 이 컴포넌트의 몫이 됩니다 — 확정 뒤에 배열을 손으로 고치는 그 한 줄이 그 증거입니다.",
      changeNotify:
        "두 화면의 공통 부모까지 상태를 한 번 더 올리거나, 각 화면이 따로 가져옵니다. 올리면 관계없는 부분까지 다시 그려지고, 따로 가져오면 두 화면이 서로 다른 값을 보게 됩니다. 끌어올리기의 한계가 가장 분명하게 드러나는 지점입니다.",
        changeAsync:
        "`useEffect` 안에 주기적 재조회나 창 포커스 감지를 직접 답니다. 그러면 중복 요청 제거, 떠난 화면의 응답 무시, 실패 재시도를 전부 손으로 만들게 되고, 그 코드가 컴포넌트의 대부분을 차지하게 됩니다.",
      strength:
        "읽기 쉽습니다. 한 파일에서 세 값과 그것을 바꾸는 모든 경로가 보이고, 설치할 것도 익힐 것도 없습니다.",
      cost:
        "서버 사본을 직접 관리하게 됩니다. 화면이 커지면 props 가 길어지고, 낡음 처리를 손으로 만들수록 컴포넌트가 상태 관리 코드로 채워집니다.",
    },

    // ─────────────────────────────────────────── 중앙 집중 스토어
    {
      slug: "central-store",
      label: "중앙 집중 스토어",
      framing:
        "세 값을 화면 밖의 스토어 하나로 옮깁니다. 컴포넌트는 깊이에 상관없이 필요한 값을 바로 꺼내 쓰고, 바꾸는 일도 스토어의 함수로 합니다.",
      placements: [
        {
          where: "stores/orderStore.js",
          what: "주문 목록·필터·선택과 그것을 바꾸는 함수들이 전부 여기 있습니다.",
        },
        {
          where: "stores/selectors.js",
          what: "걸러진 목록을 계산하는 선택 함수. 저장하지 않고 꺼낼 때 계산합니다.",
        },
        {
          where: "OrderList.jsx",
          what: "props 없이 스토어에서 직접 꺼내 그립니다.",
        },
        {
          where: "OrderDetail.jsx",
          what: "선택된 id 로 스토어에서 주문을 꺼내 그립니다.",
        },
      ],
      entry:
        "컴포넌트가 스토어를 구독하고 → 스토어의 함수를 불러 값을 바꾸면 → 그 값을 구독한 컴포넌트만 다시 그려집니다. 부모를 거치지 않습니다.",
      code: `// stores/orderStore.js
export const useOrderStore = create((set) => ({
  orders: [],            // ← 서버가 원본인 값
  status: 'ALL',         // ← 이 화면이 주인인 값
  selectedId: null,      // ← 이 화면이 주인인 값

  setStatus: (status) => set({ status }),
  select: (id) => set({ selectedId: id }),

  load: async () => {
    const orders = await fetch('/api/orders').then((r) => r.json());
    set({ orders });
  },

  confirm: async (id) => {
    await fetch(\`/api/orders/\${id}/confirm\`, { method: 'POST' });
    set((s) => ({
      orders: s.orders.map((o) =>
        o.id === id ? { ...o, status: 'CONFIRMED' } : o,
      ),
    }));
  },
}));

// 걸러진 목록은 여기서도 저장하지 않고 꺼낼 때 계산한다.
export const selectVisible = (s) =>
  s.status === 'ALL' ? s.orders : s.orders.filter((o) => o.status === s.status);

// components/OrderList.jsx — props 가 하나도 없다
export function OrderList() {
  const visible = useOrderStore(selectVisible);
  const select = useOrderStore((s) => s.select);

  return (
    <ul>
      {visible.map((o) => (
        <li key={o.id} onClick={() => select(o.id)}>
          {o.code} · {o.status}
        </li>
      ))}
    </ul>
  );
}`,
      tell:
        "props 가 사라진 것이 눈에 먼저 들어오지만, 더 중요한 것은 스토어 안에서 `orders` 와 `status`·`selectedId` 가 같은 자리에 나란히 놓였다는 점입니다. 앞의 것은 서버가 원본이고 뒤의 둘은 이 화면이 주인인데, 구조상 구분이 없습니다. 그래서 `load` 와 `confirm` 이 하는 일의 대부분이 '서버 사본을 손으로 맞추는 일'이 되고, 이것이 스토어가 비대해지는 전형적인 경로입니다.",
      changeNotify:
        "두 화면이 같은 스토어를 구독하면 끝입니다. 이 방식이 가장 잘하는 부분이고, 들인 비용이 가장 분명하게 돌아오는 지점이기도 합니다. 다만 두 화면이 같은 사본을 보므로, 한쪽에 오래 머무는 동안 그 사본이 얼마나 낡았는지는 아무도 모릅니다.",
      changeAsync:
        "`load()` 를 언제 다시 부를지 직접 정해야 합니다. 화면에 들어올 때마다 부르면 중복 요청이 나고, 안 부르면 낡은 채로 남습니다. 결국 서버 상태 도구가 해 주는 일 — 중복 제거, 낡음 판단, 재조회 — 을 스토어 안에 다시 만들게 됩니다.",
      strength:
        "어느 깊이에서든 값을 꺼낼 수 있고, 여러 화면이 같은 값을 보기 쉽습니다. 구독한 곳만 다시 그려지는 점도 큰 화면에서 유리합니다.",
      cost:
        "성격이 다른 두 종류의 값이 한곳에 섞입니다. 서버 사본을 직접 관리하는 코드가 계속 늘어나고, 그 코드가 스토어를 읽기 어렵게 만듭니다.",
    },

    // ─────────────────────────────────────────── 서버 상태 분리
    {
      slug: "server-state",
      label: "서버 상태 분리",
      framing:
        "값을 성격으로 가릅니다. 서버가 원본인 목록은 전용 도구에 맡기고, 이 화면이 주인인 필터와 선택은 그대로 지역 상태로 둡니다.",
      placements: [
        {
          where: "hooks/useOrders.js",
          what: "주문 목록 조회. 캐시 키와 '몇 초까지 낡아도 되는가'를 선언합니다.",
        },
        {
          where: "hooks/useConfirmOrder.js",
          what: "확정 요청. 성공하면 '낡았다'고 표시만 합니다.",
        },
        {
          where: "OrderManager.jsx",
          what: "필터와 선택만 useState 로 가집니다. 목록은 훅에서 받습니다.",
        },
        {
          where: "OrderDetail.jsx",
          what: "같은 캐시 키로 목록을 받아 고른 주문을 꺼냅니다.",
        },
      ],
      entry:
        "화면이 키로 데이터를 요청하면 → 도구가 캐시를 보고 필요할 때만 서버에 갑니다. 확정하면 그 키를 '낡음'으로 표시하고, 그 키를 쓰는 화면들이 알아서 다시 가져옵니다.",
      code: `// hooks/useOrders.js
export function useOrders(status) {
  return useQuery({
    // 키가 곧 식별자다. 같은 키를 쓰는 화면은 같은 캐시를 본다.
    queryKey: ['orders', status],
    queryFn: () =>
      fetch(\`/api/orders?status=\${status}\`).then((r) => r.json()),
    // "몇 초까지 낡아도 괜찮은가"라는 업무 질문이
    // 그대로 코드의 숫자가 되는 자리.
    staleTime: 30_000,
  });
}

// hooks/useConfirmOrder.js
export function useConfirmOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) =>
      fetch(\`/api/orders/\${id}/confirm\`, { method: 'POST' }),
    // 배열을 손으로 고치지 않는다. "낡았다"고 표시만 하면
    // 그 키를 쓰는 화면이 알아서 다시 가져온다.
    onSuccess: () => qc.invalidateQueries({ queryKey: ['orders'] }),
  });
}

// OrderManager.jsx
export function OrderManager() {
  const [status, setStatus] = useState('ALL');         // 화면이 주인 → 그대로 지역에
  const [selectedId, setSelectedId] = useState(null);  // 화면이 주인 → 그대로 지역에

  // 서버가 원본 → 전용 도구로. 로딩과 오류가 값으로 들어온다.
  const { data: orders = [], isPending, error } = useOrders(status);
  const confirm = useConfirmOrder();

  if (isPending) return <OrderListSkeleton />;
  if (error) return <LoadFailed onRetry={() => confirm.reset()} />;

  return (
    <>
      <StatusFilter value={status} onChange={setStatus} />
      <OrderList orders={orders} selectedId={selectedId} onSelect={setSelectedId} />
      {selectedId && (
        <OrderDetail
          order={orders.find((o) => o.id === selectedId)}
          onConfirm={() => confirm.mutate(selectedId)}
        />
      )}
    </>
  );
}`,
      tell:
        "상태가 두 갈래로 갈렸다는 것이 이 코드의 전부입니다. 필터와 선택은 첫 번째 구조와 똑같이 `useState` 이고, 주문 목록만 다른 도구로 갔습니다. 그 결과 확정 뒤에 배열을 고치는 코드가 사라졌습니다 — '낡았다'고 표시만 하면 되기 때문입니다. 로딩과 오류가 직접 만든 상태가 아니라 도구가 돌려주는 값으로 들어온 점도 함께 보아야 합니다.",
      changeNotify:
        "같은 `queryKey` 를 쓰면 끝입니다. 두 화면이 같은 캐시를 보고 요청도 한 번만 나갑니다. 키가 곧 식별자라서 '공유하기 위한 작업'이 따로 없다는 점이 스토어와 다릅니다.",
      changeAsync:
        "`staleTime` 을 줄이거나 창 포커스 시 재조회를 켜면 됩니다. 설정 한 줄이고, 바뀌는 것은 '얼마나 자주 물을 것인가'라는 숫자뿐입니다. 다만 그 숫자를 정하는 일은 여전히 업무의 몫입니다.",
      strength:
        "낡음 관리가 설정이 됩니다. 중복 요청 제거, 재시도, 캐시 공유가 기본으로 따라오고, 화면 코드에서 그 전부가 사라집니다.",
      cost:
        "도구 하나를 더 익혀야 하고, 키 설계를 잘못하면 엉뚱한 캐시가 공유되거나 무효화가 안 먹습니다. 그리고 클라이언트 상태는 여전히 따로 다뤄야 합니다.",
    },

    // ─────────────────────────────────────────── 서버 컴포넌트
    {
      slug: "server-components",
      label: "서버 컴포넌트",
      framing:
        "목록을 아예 상태로 두지 않습니다. 서버에서 읽어 그대로 그리고, 필터는 URL 에 둡니다. 브라우저로 내려가는 것은 확정 버튼 하나뿐입니다.",
      placements: [
        {
          where: "app/orders/page.jsx",
          what: "서버에서 목록을 읽어 그립니다. 이 파일의 코드는 브라우저로 가지 않습니다.",
        },
        {
          where: "app/orders/StatusLinks.jsx",
          what: "필터를 링크로 그립니다. 필터 값은 URL 의 질의 문자열에 있습니다.",
        },
        {
          where: "app/orders/actions.js",
          what: "확정을 처리하고 이 경로의 캐시를 버립니다.",
        },
        {
          where: "app/orders/ConfirmButton.jsx",
          what: "브라우저로 내려가는 유일한 조각. 누르면 서버 함수를 부릅니다.",
        },
      ],
      entry:
        "URL 이 들어오면 → 서버가 데이터를 읽어 HTML 을 만들고 → 확정 버튼만 브라우저에서 살아납니다. 확정하면 서버가 다시 읽어 화면을 갱신합니다.",
      code: `// app/orders/page.jsx — 이 파일의 코드는 브라우저로 가지 않는다
import { db } from '@/lib/db';
import { ConfirmButton } from './ConfirmButton';

export default async function OrdersPage({ searchParams }) {
  // ② 필터가 상태가 아니라 URL 에 있다.
  //    주소를 공유하면 같은 화면이 열리고, 뒤로 가기도 그냥 동작한다.
  const { status = 'ALL' } = await searchParams;

  // ① API 를 거치지 않고 데이터 계층을 바로 읽는다.
  //    여기 쓴 쿼리 코드도, db 라이브러리도 사용자에게 내려가지 않는다.
  const orders = await db.order.findMany(
    status === 'ALL' ? {} : { where: { status } },
  );

  return (
    <>
      <StatusLinks current={status} />
      <ul>
        {orders.map((o) => (
          <li key={o.id}>
            {o.code} · {o.status}
            {/* 상호작용이 필요한 조각만 선 아래로 내려간다 */}
            <ConfirmButton orderId={o.id} disabled={o.status !== 'PLACED'} />
          </li>
        ))}
      </ul>
    </>
  );
}

// app/orders/actions.js
'use server';
export async function confirmOrder(id) {
  await db.order.update({ where: { id }, data: { status: 'CONFIRMED' } });
  // ③ 사본을 고치는 것이 아니라 "이 경로는 다시 읽어라"라고 알린다.
  revalidatePath('/orders');
}

// app/orders/ConfirmButton.jsx
'use client';
export function ConfirmButton({ orderId, disabled }) {
  const [pending, start] = useTransition();
  return (
    <button
      disabled={disabled || pending}
      onClick={() => start(() => confirmOrder(orderId))}
    >
      {pending ? '확정 중…' : '확정'}
    </button>
  );
}`,
      tell:
        "주문 목록이 어디에도 상태로 존재하지 않습니다. `useState` 도 캐시 키도 없고, 서버에서 읽어 그대로 그립니다. 필터가 URL 로 간 것도 같은 방향입니다 — 상태로 들고 있지 않으니 공유되고 뒤로 가기도 그냥 됩니다. 앞의 세 구조가 '사본을 어떻게 관리할 것인가'를 푸는 동안, 이 구조는 사본을 만들지 않는 쪽을 택했습니다. 대신 확정할 때마다 서버 왕복이 한 번 더 생깁니다.",
      changeNotify:
        "두 페이지에서 각각 데이터를 읽습니다. 상태를 공유하는 것이 아니라 같은 원본을 각자 읽는 것이라 '어긋남'이라는 개념 자체가 없습니다. 대신 읽기가 두 번 일어납니다 — 한 요청 안에서는 겹치는 호출이 합쳐지지만, 다른 요청이면 다시 읽습니다.",
      changeAsync:
        "다음 요청에 자동으로 반영됩니다. 다만 '다음 요청'이 언제인지는 사용자가 정합니다 — 화면을 열어 둔 채 가만히 있으면 바뀌지 않습니다. 실시간에 가깝게 하려면 결국 브라우저 쪽에 재조회 수단을 따로 두게 되고, 그러면 앞의 세 구조 중 하나가 옆에 붙습니다.",
      strength:
        "사본 관리 문제가 통째로 사라집니다. 브라우저로 가는 코드가 가장 적고, 데이터 접근 코드와 비밀 키가 선 위쪽에 남는다는 점에서 보안 경계이기도 합니다.",
      cost:
        "상호작용마다 서버 왕복이 생기고, 즉각적인 반응이 필요한 화면에는 맞지 않습니다. 지원하는 프레임워크가 필요하고, 선의 위아래를 가르는 사고방식 자체를 팀이 익혀야 합니다.",
    },
  ],

  closing: [
    {
      question: "'목록이 낡는다'는 문제에 가장 강한 구조는?",
      answer:
        "서버 상태 분리(설정 한 줄로 다룸)와 서버 컴포넌트(사본을 만들지 않음)입니다. 다만 이유가 정반대입니다 — 앞은 사본을 잘 관리하는 쪽이고, 뒤는 사본을 두지 않는 쪽입니다. 그래서 서버 컴포넌트는 '화면을 열어 둔 채로 있을 때' 약하고, 바로 그 지점에서 서버 상태 도구가 옆에 붙습니다.",
    },
    {
      question: "상태를 전역 스토어로 올리면 정말 편해집니까?",
      answer:
        "값의 성격에 따라 다릅니다. 필터와 선택처럼 이 화면이 주인인 값은 분명히 편해집니다. 하지만 서버가 원본인 목록을 올리면, 그 순간부터 '언제 다시 가져올 것인가'를 직접 만들게 되고 그 코드가 스토어의 대부분을 차지합니다. props 가 길어진다는 이유만으로 고르면 자주 이쪽으로 갑니다.",
    },
    {
      question: "서버 컴포넌트를 쓰면 상태 관리가 필요 없어집니까?",
      answer:
        "서버가 원본인 데이터에 한해서는 그렇습니다. 그러나 열림·닫힘, 입력 중인 값, 낙관적 표시처럼 화면이 주인인 상태는 그대로 남고, 그것은 여전히 선 아래에서 다뤄야 합니다. 네 번째 코드에서도 `useTransition` 이 바로 그 자리입니다 — 줄어든 것이지 사라진 것이 아닙니다.",
    },
    {
      question: "그래서 어느 것을 써야 합니까?",
      answer:
        "먼저 값을 가르는 것이 순서입니다. 원본이 서버에 있으면 서버 상태 도구나 서버 컴포넌트, 이 화면에만 있으면 지역 상태, 화면 전체가 쓰는 클라이언트 값이면 스토어입니다. 그리고 이들은 섞입니다 — 실제 코드는 대개 서버 컴포넌트로 목록을 그리고, 선 아래의 섬에서 지역 상태를 쓰고, 로그인 정보만 스토어에 두는 모양이 됩니다. 하나를 고르고 나머지를 버리는 문제가 아닙니다.",
    },
  ],
};
